import Papa from "papaparse";
import type { ParseResult } from "papaparse";

export interface ParseStats {
  rowCount: number;
  columnCount: number;
  timeMs: number;
  fileName: string;
}

export interface CsvParseResult {
  rows: Record<string, unknown>[];
  stats: ParseStats;
}

/**
 * Parse a CSV file into raw rows using Papa Parse.
 *
 * Supports:
 * - Drag & drop File objects
 * - Auto-detection of delimiter, encoding
 * - Dynamic typing (numbers stay numbers)
 * - Header row (first row = column names)
 *
 * Throws on parse errors with descriptive messages.
 */
export function parseCsvFile(file: File): Promise<CsvParseResult> {
  return new Promise((resolve, reject) => {
    // Validate file type
    if (!file.name.endsWith(".csv") && file.type !== "text/csv") {
      reject(
        new CsvParseError(
          "文件格式不支持。请上传 CSV 文件（.csv 扩展名）。目前仅支持 Meta Ads 默认导出格式。",
        ),
      );
      return;
    }

    const startTime = performance.now();

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true, // auto-convert numbers
      encoding: "UTF-8",
      complete: (result: ParseResult<Record<string, unknown>>) => {
        const timeMs = Math.round(performance.now() - startTime);

        // Check for parse errors
        if (result.errors.length > 0) {
          const firstError = result.errors[0];
          reject(
            new CsvParseError(
              `CSV 解析错误 (第 ${firstError.row ?? "?"} 行): ${firstError.message}`,
            ),
          );
          return;
        }

        // Check for empty data
        if (result.data.length === 0) {
          reject(new CsvParseError("CSV 文件为空，没有数据行。"));
          return;
        }

        // Check for reasonable size
        if (result.data.length > 10_000) {
          reject(
            new CsvParseError(
              `CSV 文件过大（${result.data.length} 行）。目前最多支持 10,000 行。请缩小导出范围后重试。`,
            ),
          );
          return;
        }

        const fields = result.meta.fields ?? [];

        resolve({
          rows: result.data as Record<string, unknown>[],
          stats: {
            rowCount: result.data.length,
            columnCount: fields.length,
            timeMs,
            fileName: file.name,
          },
        });
      },
      error: (err: Error) => {
        reject(
          new CsvParseError(`文件读取失败: ${err.message}`),
        );
      },
    });
  });
}

export class CsvParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CsvParseError";
  }
}
