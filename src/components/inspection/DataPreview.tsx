import { useMemo, useState } from "react";
import type { FC } from "react";
import type { AdMetricsRow, Anomaly } from "~src/types";
import { formatCurrency, formatNumber, formatPercent } from "~src/lib/format";
import type { ParseStats } from "~src/parser/csv-parser";

interface Props { data: AdMetricsRow[]; anomalies: Anomaly[]; stats: ParseStats; warnings: string[]; }
type SortKey = keyof AdMetricsRow | "";

const COLUMNS: Array<{ key: string; label: string; sortable: boolean }> = [
  { key: "adSetName", label: "广告组", sortable: false },
  { key: "spend", label: "花费", sortable: true },
  { key: "impressions", label: "展示", sortable: true },
  { key: "ctr", label: "CTR", sortable: true },
  { key: "cpm", label: "CPM", sortable: true },
  { key: "cpa", label: "CPA", sortable: true },
  { key: "roas", label: "ROAS", sortable: true },
  { key: "frequency", label: "频次", sortable: true },
];

export const DataPreview: FC<Props> = ({ data, anomalies, stats, warnings }) => {
  const [sortKey, setSortKey] = useState<SortKey>("spend");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const anomalyMap = useMemo(() => {
    const m = new Map<string, Set<string>>();
    for (const a of anomalies) { if (!m.has(a.adSetName)) m.set(a.adSetName, new Set()); m.get(a.adSetName)!.add(a.metric); }
    return m;
  }, [anomalies]);

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => { const va = a[sortKey] as number; const vb = b[sortKey] as number; return sortDir === "desc" ? vb - va : va - vb; });
  }, [data, sortKey, sortDir]);

  const displayRows = sorted.slice(0, 15);

  return (
    <div className="px-4 pb-3 space-y-3">
      <div className="flex items-center gap-3 text-xs text-ink-500 bg-white rounded-2xl px-4 py-2 shadow-sm flex-wrap">
        <span className="font-bold text-ink-700 truncate max-w-[180px]" title={stats.fileName}>{stats.fileName}</span>
        <span>{stats.rowCount} 行 × {stats.columnCount} 列</span>
        <span className="text-ink-400">{stats.timeMs}ms</span>
        {data.length > 15 && <span className="text-ink-400">显示前 15 行</span>}
      </div>

      {warnings.length > 0 && (
        <div className="bg-warning-50 border border-warning-200 rounded-2xl px-4 py-2.5 text-xs text-warning-700 space-y-0.5">
          {warnings.map((w, i) => <p key={i}>⚠ {w}</p>)}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-cream-200 bg-white shadow-sm">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-cream-50 border-b border-cream-200">
              {COLUMNS.map((col) => (
                <th key={col.key}
                  onClick={() => col.sortable && (setSortKey((k) => k === col.key ? k : col.key as SortKey), setSortDir((d) => k === col.key && sortKey === col.key ? (d === "desc" ? "asc" : "desc") : "desc"))}
                  className={`px-2.5 py-2.5 text-left font-bold text-ink-500 whitespace-nowrap ${col.sortable ? "cursor-pointer hover:text-ink-700 select-none" : ""} ${sortKey === col.key ? "text-brand-600" : ""}`}>
                  {col.label}{sortKey === col.key && <span className="ml-1">{sortDir === "desc" ? "↓" : "↑"}</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayRows.map((row, i) => {
              const hasAnomaly = anomalyMap.has(row.adSetName);
              return (
                <tr key={i} className={`border-b border-cream-100 transition-colors ${hasAnomaly ? "bg-danger-50/40" : i % 2 === 0 ? "bg-white" : "bg-cream-50/30"}`}>
                  <td className="px-2.5 py-2 max-w-[120px] truncate">
                    <span className="flex items-center gap-1.5 font-bold">
                      {hasAnomaly && <span className="text-danger-500">⚠</span>}
                      {row.adSetName || row.campaignName}
                    </span>
                  </td>
                  <td className="px-2.5 py-2 text-right tabular-nums">{formatCurrency(row.spend)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums">{formatNumber(row.impressions)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums">{formatPercent(row.ctr)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums">{formatCurrency(row.cpm)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums">{formatCurrency(row.cpa)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums font-bold">{row.roas.toFixed(2)}</td>
                  <td className="px-2.5 py-2 text-right tabular-nums">{row.frequency.toFixed(1)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataPreview;
