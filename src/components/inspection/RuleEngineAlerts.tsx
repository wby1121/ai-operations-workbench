import type { FC } from "react";
import type { Anomaly } from "~src/types";

interface Props { anomalies: Anomaly[]; allClear: boolean; summary: string; onRequestAI: () => void; }

const SEV: Record<Anomaly["severity"], { bg: string; border: string; dot: string; label: string }> = {
  critical: { bg: "bg-danger-50", border: "border-danger-200", dot: "bg-danger-500", label: "严重" },
  high: { bg: "bg-orange-50", border: "border-orange-200", dot: "bg-orange-500", label: "高危" },
  medium: { bg: "bg-warning-50", border: "border-warning-200", dot: "bg-warning-500", label: "注意" },
  low: { bg: "bg-blue-50", border: "border-blue-200", dot: "bg-blue-400", label: "轻" },
};

export const RuleEngineAlerts: FC<Props> = ({ anomalies, allClear, summary, onRequestAI }) => (
  <div className="px-4 pb-3 space-y-3">
    <div className={`rounded-2xl px-4 py-3 text-sm font-bold ${
      allClear ? "bg-success-50 text-success-700 border border-success-200"
        : anomalies.some((a) => a.severity === "critical") ? "bg-danger-50 text-danger-700 border border-danger-200"
        : "bg-warning-50 text-warning-700 border border-warning-200"}`}>
      {summary}
    </div>

    {allClear && (
      <div className="flex flex-col items-center py-8 text-center bg-white rounded-3xl shadow-sm">
        <div className="text-5xl mb-3">🏝️</div>
        <p className="text-sm font-bold text-ink-700">所有广告组指标正常</p>
        <p className="text-xs text-ink-400 mt-1">规则引擎未检测到异常</p>
      </div>
    )}

    {anomalies.map((a, i) => {
      const s = SEV[a.severity];
      return (
        <div key={i} className={`rounded-2xl border-2 p-4 ${s.bg} ${s.border} shadow-sm transition-all hover:shadow-soft`}>
          <div className="flex items-start gap-3">
            <span className={`mt-0.5 h-3 w-3 rounded-full ${s.dot} flex-shrink-0`} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-extrabold uppercase text-ink-500 bg-white/60 rounded-full px-2 py-0.5">{s.label}</span>
                <span className="text-sm font-bold text-ink-800 truncate">{a.adSetName}</span>
              </div>
              <p className="text-xs text-ink-600 leading-relaxed">{a.description}</p>
            </div>
          </div>
        </div>
      );
    })}

    {!allClear && (
      <button onClick={onRequestAI}
        className="w-full rounded-2xl py-3 text-sm font-extrabold bg-brand-500 text-white hover:bg-brand-600 shadow-soft hover:shadow-card transition-all duration-200 active:scale-[0.98]">
        🔍 AI 深度分析
      </button>
    )}
  </div>
);

export default RuleEngineAlerts;
