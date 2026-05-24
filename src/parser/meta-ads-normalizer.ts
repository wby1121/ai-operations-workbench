import type { AdMetricsRow } from "~src/types";
import { COLUMN_LOOKUP, TARGET_FIELDS } from "./column-map";

export interface NormalizeResult {
  data: AdMetricsRow[];
  warnings: string[];
  stats: {
    totalRows: number;
    normalizedRows: number;
    skippedRows: number;
    unmappedColumns: string[];
  };
}

/**
 * Normalize raw CSV rows into typed AdMetricsRow[].
 *
 * Pipeline:
 * 1. Map CSV column names → target field names (via COLUMN_LOOKUP)
 * 2. Clean and standardize each value (currency, percentage, date)
 * 3. Skip rows that lack essential fields (adSetName, spend)
 * 4. Return normalized data + warnings for transparency
 */
export function normalizeRows(
  rawRows: Record<string, unknown>[],
): NormalizeResult {
  const warnings: string[] = [];
  const normalized: AdMetricsRow[] = [];
  let skippedRows = 0;

  // Step 1: Build column index (source col name → target field)
  const firstRow = rawRows[0];
  if (!firstRow) {
    return {
      data: [],
      warnings: ["未找到数据行"],
      stats: { totalRows: 0, normalizedRows: 0, skippedRows: 0, unmappedColumns: [] },
    };
  }

  const sourceColumns = Object.keys(firstRow);
  const colIndex = new Map<string, string>(); // source col → target field
  const unmappedColumns: string[] = [];

  for (const sourceCol of sourceColumns) {
    const target = COLUMN_LOOKUP.get(sourceCol.toLowerCase().trim());
    if (target) {
      colIndex.set(sourceCol, target);
    } else {
      unmappedColumns.push(sourceCol);
    }
  }

  if (colIndex.size === 0) {
    warnings.push(
      "无法识别 CSV 列名。请确认这是 Meta Ads 默认导出的 CSV 文件。支持的列名包括: Campaign Name, Impressions, CTR, CPM, ROAS 等。",
    );
    return {
      data: [],
      warnings,
      stats: {
        totalRows: rawRows.length,
        normalizedRows: 0,
        skippedRows: rawRows.length,
        unmappedColumns,
      },
    };
  }

  if (unmappedColumns.length > 0) {
    warnings.push(
      `${unmappedColumns.length} 个列未被识别: ${unmappedColumns.slice(0, 5).join(", ")}${unmappedColumns.length > 5 ? " ..." : ""}`,
    );
  }

  // Check for essential fields
  const hasAdSetName = [...colIndex.values()].includes("adSetName");
  const hasSpend = [...colIndex.values()].includes("spend");
  if (!hasAdSetName) {
    warnings.push("缺少广告组名称列 (Ad Set Name)，可能导致分析结果不精确。");
  }
  if (!hasSpend) {
    warnings.push("缺少花费列 (Amount Spent)，可能影响花费相关分析。");
  }

  // Step 2: Normalize each row
  for (let i = 0; i < rawRows.length; i++) {
    const rawRow = rawRows[i];
    const row: Record<string, unknown> = {};

    // Map columns
    for (const [sourceCol, value] of Object.entries(rawRow)) {
      const target = colIndex.get(sourceCol);
      if (target) {
        row[target] = value;
      }
    }

    // Skip rows without ad set name or spend (essential for grouping)
    if (!row.adSetName && !row.campaignName) {
      skippedRows++;
      continue;
    }

    try {
      const metrics: AdMetricsRow = {
        campaignName: String(row.campaignName ?? ""),
        adSetName: String(row.adSetName ?? row.campaignName ?? ""),
        adName: String(row.adName ?? ""),
        impressions: cleanNumber(row.impressions),
        clicks: cleanNumber(row.clicks),
        ctr: cleanPercentage(row.ctr),
        cpm: cleanCurrency(row.cpm),
        spend: cleanCurrency(row.spend),
        conversions: cleanNumber(row.conversions),
        cpa: cleanCurrency(row.cpa),
        roas: cleanNumber(row.roas),
        frequency: cleanNumber(row.frequency),
        reach: cleanNumber(row.reach),
        date: cleanDate(row.date),
      };

      normalized.push(metrics);
    } catch {
      skippedRows++;
    }
  }

  return {
    data: normalized,
    warnings,
    stats: {
      totalRows: rawRows.length,
      normalizedRows: normalized.length,
      skippedRows,
      unmappedColumns,
    },
  };
}

// ─── Value Cleaners ───

/**
 * Clean a numeric value. Handles:
 * - String numbers: "1,234.56" → 1234.56
 * - Already numbers: 1234.56 → 1234.56
 * - null/undefined/empty → 0
 * - Non-numeric strings → 0
 */
function cleanNumber(value: unknown): number {
  if (value === null || value === undefined || value === "") return 0;
  if (typeof value === "number") return isFinite(value) ? value : 0;
  if (typeof value === "string") {
    // Remove commas, spaces, quotes
    const cleaned = value.replace(/[, "'\s]/g, "");
    const num = parseFloat(cleaned);
    return isFinite(num) ? num : 0;
  }
  return 0;
}

/**
 * Clean a currency value (removes $, ¥, € prefixes and suffixes).
 * " $1,234.56 " → 1234.56
 * "¥1,234" → 1234
 */
function cleanCurrency(value: unknown): number {
  if (value === null || value === undefined || value === "") return 0;
  if (typeof value === "number") return isFinite(value) ? value : 0;
  if (typeof value === "string") {
    // Remove currency symbols, commas, spaces
    const cleaned = value.replace(/[$¥€£,\s]/g, "");
    const num = parseFloat(cleaned);
    return isFinite(num) ? num : 0;
  }
  return 0;
}

/**
 * Clean a percentage value.
 * "2.5%" → 2.5
 * "0.025" → 2.5 (auto-detect: if < 1, multiply by 100)
 * 2.5 → 2.5
 */
function cleanPercentage(value: unknown): number {
  if (value === null || value === undefined || value === "") return 0;
  if (typeof value === "number") {
    // Meta Ads sometimes exports CTR as decimal (0.025) instead of percentage (2.5)
    if (value > 0 && value < 1) return value * 100;
    return isFinite(value) ? value : 0;
  }
  if (typeof value === "string") {
    const cleaned = value.replace(/%/g, "").replace(/[, "'\s]/g, "");
    const num = parseFloat(cleaned);
    if (!isFinite(num)) return 0;
    if (num > 0 && num < 1 && !value.includes("%")) return num * 100;
    return num;
  }
  return 0;
}

/**
 * Clean a date string to ISO 8601 format.
 * "2024-01-15" → "2024-01-15"
 * "Jan 15, 2024" → "2024-01-15"
 * "01/15/2024" → "2024-01-15"
 * "2024年1月15日" → "2024-01-15"
 */
function cleanDate(value: unknown): string {
  if (!value) return "";
  const str = String(value).trim();

  // Already ISO
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

  // Try parsing as date
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }

  // Chinese format: 2024年1月15日
  const cnMatch = str.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
  if (cnMatch) {
    return `${cnMatch[1]}-${cnMatch[2].padStart(2, "0")}-${cnMatch[3].padStart(2, "0")}`;
  }

  return str;
}
