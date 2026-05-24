import type { AdMetricsRow, Anomaly } from "~src/types";
import { createRules } from "./rules";

export interface EvaluationResult {
  anomalies: Anomaly[];
  allClear: boolean;
  summary: string;
}

/**
 * Run all rules against normalized ad data.
 * @param breakeven ROAS breakeven threshold (from user preferences, default 1.0)
 */
export function evaluate(data: AdMetricsRow[], breakeven = 1.0): EvaluationResult {
  const rules = createRules(breakeven);
  if (data.length === 0) {
    return { anomalies: [], allClear: true, summary: "无数据可供分析" };
  }


  const anomalies: Anomaly[] = [];

  // Build lookup: adSetName → rows (for period comparison)
  const adSetRows = new Map<string, AdMetricsRow[]>();
  for (const row of data) {
    const key = row.adSetName || row.campaignName;
    if (!adSetRows.has(key)) adSetRows.set(key, []);
    adSetRows.get(key)!.push(row);
  }

  // Evaluate each row
  for (const row of data) {
    const rows = adSetRows.get(row.adSetName || row.campaignName);
    // Find previous period row for comparison
    // (simple heuristic: different date rows sorted chronologically)
    const sorted = (rows ?? [])
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date));
    const rowIdx = sorted.findIndex((r) => r === row);
    const prevRow = rowIdx > 0 ? sorted[rowIdx - 1] : undefined;

    for (const rule of rules) {
      // Skip Rule 6 (spend concentration) — handled below
      if (rule.name === "花费集中风险") continue;

      const anomaly = rule.check(row, prevRow);
      if (anomaly) anomalies.push(anomaly);
    }
  }

  // ── Rule 6: Spend concentration (cross-row) ──
  const totalSpend = data.reduce((sum, r) => sum + (r.spend || 0), 0);
  if (totalSpend > 0 && data.length > 1) {
    for (const row of data) {
      const share = row.spend / totalSpend;
      if (share > 0.6) {
        anomalies.push({
          adSetName: row.adSetName,
          metric: "spend",
          severity: "medium",
          change: Math.round(share * 100),
          direction: "up",
          description: `花费占比 ${(share * 100).toFixed(0)}%，超过 60% 集中在单一广告组，风险分散不足`,
        });
      }
    }
  }

  // Sort by severity: critical → high → medium → low
  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  anomalies.sort(
    (a, b) => severityOrder[a.severity] - severityOrder[b.severity],
  );

  // Deduplicate: same adSetName + same metric → keep most severe
  const seen = new Set<string>();
  const deduped = anomalies.filter((a) => {
    const key = `${a.adSetName}:${a.metric}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const allClear = deduped.length === 0;
  const summary = allClear
    ? "✅ 未发现异常"
    : `⚠ ${deduped.length} 个异常 | ${deduped.filter((a) => a.severity === "critical").length} 严重 ${deduped.filter((a) => a.severity === "high").length} 高危`;

  return { anomalies: deduped, allClear, summary };
}
