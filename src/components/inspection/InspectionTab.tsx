import { useCallback, useEffect, useState } from "react";
import type { FC } from "react";
import type { AdMetricsRow, Anomaly } from "~src/types";
import type { CsvParseResult } from "~src/parser/csv-parser";
import { normalizeRows } from "~src/parser/meta-ads-normalizer";
import { evaluate } from "~src/engine/evaluator";
import { getPreferences } from "~src/lib/storage";
import CsvDropZone from "./CsvDropZone";
import DataPreview from "./DataPreview";
import RuleEngineAlerts from "./RuleEngineAlerts";
import AIAnalysisCard from "./AIAnalysisCard";

type PipelineState =
  | { stage: "upload" }
  | {
      stage: "parsed";
      data: AdMetricsRow[];
      anomalies: Anomaly[];
      summary: string;
      allClear: boolean;
      stats: CsvParseResult["stats"];
      warnings: string[];
    };

/**
 * Ad Inspection Tab — full pipeline:
 *
 * CSV Upload → Parse → Normalize → Rule Engine → Display → AI Analysis
 */
export const InspectionTab: FC = () => {
  const [state, setState] = useState<PipelineState>({ stage: "upload" });
  const [showAI, setShowAI] = useState(false);
  const [breakeven, setBreakeven] = useState(1.0);

  // Load user preferences on mount
  useEffect(() => {
    getPreferences().then((pref) => setBreakeven(pref.roasBreakeven));
  }, []);

  const handleParsed = useCallback((result: CsvParseResult) => {
    const { data, warnings } = normalizeRows(result.rows);

    if (data.length === 0) return;

    const evalResult = evaluate(data, breakeven);

    setState({
      stage: "parsed",
      data,
      anomalies: evalResult.anomalies,
      summary: evalResult.summary,
      allClear: evalResult.allClear,
      stats: result.stats,
      warnings,
    });
    setShowAI(false);
  }, [breakeven]);

  const handleError = useCallback((_message: string) => {
    // Error is handled by CsvDropZone internally
  }, []);

  const handleRequestAI = useCallback(() => {
    setShowAI(true);
  }, []);

  return (
    <div>
      {/* CSV Upload (always visible at top) */}
      <CsvDropZone onParsed={handleParsed} onError={handleError} />

      {/* Welcome tips (upload stage) */}
      {state.stage === "upload" && (
        <div className="px-4 pb-6 space-y-3 animate-fadeIn">
          <div className="bg-white rounded-2xl p-5 shadow-sm text-center">
            <div className="text-4xl mb-3">🏝️</div>
            <h2 className="text-sm font-extrabold text-ink-800">三步开始</h2>
            <div className="mt-4 space-y-3 text-left">
              <div className="flex gap-3 items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-extrabold flex items-center justify-center">1</span>
                <div><p className="text-xs font-bold text-ink-700">导出 CSV</p><p className="text-[11px] text-ink-500">Meta Ads 管理器 → 导出 → CSV 格式</p></div>
              </div>
              <div className="flex gap-3 items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-extrabold flex items-center justify-center">2</span>
                <div><p className="text-xs font-bold text-ink-700">拖入文件</p><p className="text-[11px] text-ink-500">拖到上方虚线框，或点击选择文件</p></div>
              </div>
              <div className="flex gap-3 items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-100 text-brand-700 text-xs font-extrabold flex items-center justify-center">3</span>
                <div><p className="text-xs font-bold text-ink-700">AI 分析</p><p className="text-[11px] text-ink-500">查看规则引擎即时结果 → 点 AI 深度分析</p></div>
              </div>
            </div>
          </div>
          <div className="bg-cream-200/50 rounded-2xl p-4 text-[11px] text-ink-500 text-center">
            💡 支持中英文列名 · 数据不上传服务器 · 每次分析约 ¥0.01
          </div>
        </div>
      )}

      {/* Pipeline results */}
      {state.stage === "parsed" && (
        <>
          <DataPreview
            data={state.data}
            anomalies={state.anomalies}
            stats={state.stats}
            warnings={state.warnings}
          />

          <RuleEngineAlerts
            anomalies={state.anomalies}
            allClear={state.allClear}
            summary={state.summary}
            onRequestAI={handleRequestAI}
          />

          {showAI && (
            <AIAnalysisCard
              key={state.stats.fileName + state.stats.rowCount}
              data={state.data}
              anomalies={state.anomalies}
              summary={state.summary}
            />
          )}
        </>
      )}
    </div>
  );
};

export default InspectionTab;
