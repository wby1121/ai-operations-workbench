import { useCallback, useEffect, useRef, useState } from "react";
import type { FC } from "react";
import type { AdMetricsRow, Anomaly, ChatResult } from "~src/types";
import { createProvider } from "~src/ai/provider-registry";
import {
  buildInspectionSystemPrompt, buildInspectionUserMessage,
  buildHookSystemPrompt, buildHookUserMessage, estimateTokens,
} from "~src/ai/prompts/ad-inspection";
import { getCachedAnalysis, setCachedAnalysis, getCachedHooks, setCachedHooks } from "~src/lib/cache";
import { addHistoryItem, generateId, getApiKey } from "~src/lib/storage";
import CopyButton from "~src/components/shared/CopyButton";
import LoadingSkeleton from "~src/components/shared/LoadingSkeleton";

interface Props { data: AdMetricsRow[]; anomalies: Anomaly[]; summary: string; }
type Status = "idle" | "loading" | "success" | "error" | "timeout";

export const AIAnalysisCard: FC<Props> = ({ data, anomalies, summary }) => {
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState("");
  const [usage, setUsage] = useState<ChatResult["usage"] | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [elapsedMs, setElapsedMs] = useState(0);
  const [cached, setCached] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  // Hook states
  const [hookStatus, setHookStatus] = useState<Status>("idle");
  const [hooks, setHooks] = useState("");
  const [hooksCached, setHooksCached] = useState(false);

  useEffect(() => {
    if (status === "loading" || hookStatus === "loading") {
      timerRef.current = setInterval(() => setElapsedMs((p) => p + 1000), 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [status, hookStatus]);

  // Build cache key from data + anomalies
  const buildCacheKeys = useCallback(() => {
    const dataSummary = data.slice(0, 10).map((r) =>
      `${r.adSetName}:ROAS${r.roas}:CTR${r.ctr}:CPA${r.cpa}`
    ).join("|");
    const anomalySummary = anomalies.map((a) => `${a.adSetName}:${a.metric}:${a.severity}`).join("|");
    return { dataSummary, anomalySummary };
  }, [data, anomalies]);

  // ── Main AI Analysis (with cache) ──
  const analyze = useCallback(async (forceRefresh = false) => {
    setStatus("loading"); setElapsedMs(0); setErrorMessage(""); setCached(false);

    const { dataSummary, anomalySummary } = buildCacheKeys();

    // Check cache (unless force refresh)
    if (!forceRefresh) {
      const cached = await getCachedAnalysis(dataSummary, anomalySummary);
      if (cached) {
        console.log("[OpsPilot] Cache hit — skipping API call");
        setResult(cached.result);
        setUsage(cached.usage);
        setCached(true);
        setStatus("success");
        return;
      }
    }

    // Cache miss — call API
    try {
      const apiKey = await getApiKey();
      if (!apiKey) { setStatus("error"); setErrorMessage("未配置 API Key"); return; }
      const provider = createProvider("deepseek", apiKey);
      const chatResult = await provider.chat({
        systemPrompt: buildInspectionSystemPrompt(),
        userMessage: buildInspectionUserMessage(summary, anomalies, data),
        temperature: 0.7, maxTokens: 4096,
      });

      setResult(chatResult.content);
      setUsage(chatResult.usage);

      // Save to cache + history
      await setCachedAnalysis(dataSummary, anomalySummary, chatResult.content, chatResult.usage);
      await addHistoryItem({
        id: generateId(), type: "inspection", timestamp: Date.now(),
        summary: `分析 ${data.length} 行，${anomalies.length} 个异常`,
        input: { rowCount: data.length, anomalyCount: anomalies.length },
        result: { analysis: chatResult.content, usage: chatResult.usage },
      });

      setStatus("success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "AI 分析失败";
      setErrorMessage(msg);
      setStatus(msg.includes("timeout") || msg.includes("TIMEOUT") ? "timeout" : "error");
    }
  }, [data, anomalies, summary, buildCacheKeys]);

  // ── Hook Generation (with cache) ──
  const generateHooks = useCallback(async (forceRefresh = false) => {
    setHookStatus("loading"); setElapsedMs(0); setHooksCached(false);
    const worst = anomalies[0]?.adSetName ?? data[0]?.adSetName ?? "";

    if (!forceRefresh) {
      const cached = await getCachedHooks(result, worst);
      if (cached) {
        setHooks(cached.result);
        setHooksCached(true);
        setHookStatus("success");
        return;
      }
    }

    try {
      const apiKey = await getApiKey();
      if (!apiKey) return;
      const provider = createProvider("deepseek", apiKey);
      const chatResult = await provider.chat({
        systemPrompt: buildHookSystemPrompt(),
        userMessage: buildHookUserMessage(result, worst),
        temperature: 0.9, maxTokens: 2048,
      });
      setHooks(chatResult.content);
      await setCachedHooks(result, worst, chatResult.content, chatResult.usage);
      setHookStatus("success");
    } catch {
      setHookStatus("error");
    }
  }, [result, anomalies, data]);

  useEffect(() => { analyze(); }, []);

  if (status === "idle") return null;

  if (status === "loading") {
    const s = Math.floor(elapsedMs / 1000);
    return <div className="px-4 pb-4"><LoadingSkeleton lines={6} statusText={s > 30 ? `AI 分析中... (${s}s)` : `AI 分析中... (${s}s)`} /></div>;
  }

  if (status === "error" || status === "timeout") {
    return (
      <div className="px-4 pb-4">
        <div className="rounded-2xl border-2 border-danger-200 bg-danger-50 p-6 text-center">
          <div className="text-3xl mb-2">🍃</div>
          <p className="text-sm font-bold text-danger-700">{status === "timeout" ? "AI 分析超时" : "AI 分析失败"}</p>
          <p className="text-xs text-danger-600 mt-1">{errorMessage}</p>
          <button onClick={() => analyze(true)}
            className="mt-4 rounded-full bg-brand-500 px-6 py-2 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-soft">重试</button>
        </div>
      </div>
    );
  }

  const estCost = cached ? "0 (缓存命中)" :
    ((usage?.promptTokens ?? estimateTokens(result)) * 0.00000027 + (usage?.completionTokens ?? 0) * 0.0000011).toFixed(4);

  return (
    <div className="px-4 pb-4 space-y-3">
      <div className="rounded-2xl border border-cream-200 bg-white p-5 shadow-sm">
        {cached && <div className="text-[10px] text-success-600 font-bold mb-2 bg-success-50 inline-block rounded-full px-2 py-0.5">⚡ 缓存命中</div>}
        <div className="text-sm leading-relaxed text-ink-700 whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(result) }} />
      </div>

      <div className="flex items-center justify-between text-xs text-ink-400 px-1">
        <span>
          {cached ? "缓存" : usage ? `${usage.totalTokens.toLocaleString()} tokens` : "—"} · ~${estCost}
        </span>
        <div className="flex gap-2">
          {cached && (
            <button onClick={() => analyze(true)}
              className="text-brand-600 font-bold hover:underline">重新分析</button>
          )}
          <CopyButton text={result} label="复制结果" />
        </div>
      </div>

      {/* Hook generation */}
      {anomalies.length > 0 && hookStatus === "idle" && (
        <button onClick={() => generateHooks()}
          className="w-full rounded-2xl py-3 text-sm font-extrabold bg-brand-500 text-white hover:bg-brand-600 active:scale-[0.98] transition-all shadow-soft">
          ✨ 为异常广告组生成新文案
        </button>
      )}

      {hookStatus === "loading" && (
        <div className="rounded-2xl border border-brand-200 bg-brand-50/50 p-4">
          <LoadingSkeleton lines={4} statusText={`生成文案中... (${Math.floor(elapsedMs / 1000)}s)`} />
        </div>
      )}

      {hookStatus === "error" && (
        <div className="text-center py-3">
          <p className="text-xs text-danger-600 mb-2">文案生成失败</p>
          <button onClick={() => generateHooks(true)}
            className="rounded-full bg-brand-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-brand-600 transition-all">重试</button>
        </div>
      )}

      {hookStatus === "success" && hooks && (
        <div className="rounded-2xl border-2 border-brand-200 bg-brand-50/50 p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-brand-700 flex items-center gap-2">
              ✨ 新文案方向
              {hooksCached && <span className="text-[10px] text-success-600 bg-success-50 rounded-full px-2 py-0.5">缓存</span>}
            </h3>
            {hooksCached && (
              <button onClick={() => generateHooks(true)}
                className="text-[10px] text-brand-600 font-bold hover:underline">重新生成</button>
            )}
          </div>
          <div className="text-sm leading-relaxed text-ink-700 whitespace-pre-wrap"
            dangerouslySetInnerHTML={{ __html: renderSimpleMarkdown(hooks) }} />
          <div className="flex justify-end">
            <CopyButton text={hooks} label="复制全部文案" />
          </div>
        </div>
      )}
    </div>
  );
};

function renderSimpleMarkdown(md: string): string {
  return md
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-extrabold text-ink-800 mt-5 mb-2">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-lg font-extrabold text-ink-900 mt-5 mb-2">$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-extrabold text-ink-800">$1</strong>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 text-ink-600">• $1</li>')
    .replace(/\n\n/g, '<br/><br/>').replace(/\n/g, '<br/>');
}

export default AIAnalysisCard;
