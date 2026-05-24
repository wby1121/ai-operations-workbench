import { useCallback, useState } from "react";
import type { FC } from "react";
import { createProvider } from "~src/ai/provider-registry";
import { setApiKey } from "~src/lib/storage";

interface Props { onKeySet: () => void; }

export const ApiKeyGate: FC<Props> = ({ onKeySet }) => {
  const [key, setKey] = useState("");
  const [status, setStatus] = useState<"idle" | "validating" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = useCallback(async () => {
    const trimmed = key.trim();
    if (!trimmed) { setStatus("error"); setErrorMessage("请输入 API Key"); return; }
    if (!trimmed.startsWith("sk-")) { setStatus("error"); setErrorMessage("API Key 格式不正确。DeepSeek Key 通常以 sk- 开头。"); return; }

    setStatus("validating"); setErrorMessage("");
    try {
      const provider = createProvider("deepseek", trimmed);
      const valid = await provider.validate();
      if (valid) { await setApiKey(trimmed); onKeySet(); }
      else { setStatus("error"); setErrorMessage("Key 验证失败，请检查是否正确。"); }
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "验证失败，请检查网络连接。");
    }
  }, [key, onKeySet]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-8 p-8 bg-cream-100">
      {/* Logo card */}
      <div className="bg-white rounded-3xl shadow-card p-8 text-center w-full max-w-sm">
        <div className="text-5xl mb-4">🏝️</div>
        <h1 className="text-xl font-extrabold text-ink-800">OpsPilot</h1>
        <p className="text-sm text-ink-500 mt-1">AI 运营助手</p>
        <p className="text-xs text-ink-400 mt-3 leading-relaxed">
          连接 DeepSeek AI，让广告巡检、素材分析、商品生成变得简单
        </p>
      </div>

      {/* Key form card */}
      <div className="bg-white rounded-3xl shadow-card p-6 w-full max-w-sm space-y-4">
        <label className="block text-sm font-bold text-ink-700">DeepSeek API Key</label>
        <input type="password" value={key}
          onChange={(e) => { setKey(e.target.value); if (status === "error") setStatus("idle"); }}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="sk-..."
          autoFocus
          className={`w-full rounded-2xl border-2 px-4 py-3 text-sm bg-cream-50 transition-all outline-none ${
            status === "error"
              ? "border-danger-500 focus:border-danger-500 focus:ring-4 focus:ring-danger-100"
              : "border-cream-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-100"
          }`} />

        {status === "error" && <p className="text-xs text-danger-600 font-medium">{errorMessage}</p>}

        <button onClick={handleSubmit} disabled={status === "validating"}
          className={`w-full rounded-2xl py-3 text-sm font-extrabold text-white transition-all duration-200 active:scale-[0.98] ${
            status === "validating"
              ? "bg-brand-300 cursor-not-allowed"
              : "bg-brand-500 hover:bg-brand-600 shadow-soft hover:shadow-card"
          }`}>
          {status === "validating" ? "验证中..." : "🚀 开始使用"}
        </button>

        <div className="text-xs text-ink-400 space-y-1.5 pt-2 border-t border-cream-200">
          <p>还没有 Key？{" "}
            <a href="https://platform.deepseek.com/api_keys" target="_blank" rel="noopener noreferrer"
              className="text-brand-600 font-bold hover:underline">获取 DeepSeek API Key →</a>
          </p>
          <p>Key 仅存储在本地浏览器中。每次分析约消耗 ¥0.01-0.05。</p>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyGate;
