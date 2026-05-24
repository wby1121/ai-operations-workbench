import { useCallback, useEffect, useState } from "react";
import type { FC } from "react";
import { createProvider } from "~src/ai/provider-registry";
import { deleteApiKey, getApiKey, getPreferences, setApiKey, updatePreferences } from "~src/lib/storage";

interface Props { onClose: () => void; onKeyRemoved: () => void; }

export const SettingsPanel: FC<Props> = ({ onClose, onKeyRemoved }) => {
  const [key, setKey] = useState("");
  const [keyMasked, setKeyMasked] = useState("");
  const [roasBreakeven, setRoasBreakeven] = useState("1.0");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      const k = await getApiKey();
      if (k) setKeyMasked(k.slice(0, 5) + "..." + k.slice(-4));
      const pref = await getPreferences();
      setRoasBreakeven(String(pref.roasBreakeven));
    })();
  }, []);

  const handleSaveKey = useCallback(async () => {
    const trimmed = key.trim();
    if (!trimmed) return;
    setSaving(true); setMessage("");
    try {
      const provider = createProvider("deepseek", trimmed);
      const valid = await provider.validate();
      if (valid) {
        await setApiKey(trimmed);
        setKeyMasked(trimmed.slice(0, 5) + "..." + trimmed.slice(-4));
        setKey("");
        setMessage("Key 已更新");
      } else {
        setMessage("验证失败");
      }
    } catch {
      setMessage("验证失败，请检查网络");
    }
    setSaving(false);
  }, [key]);

  const handleRemoveKey = useCallback(async () => {
    if (!confirm("确定要移除 API Key 吗？移除后需要重新输入。")) return;
    await deleteApiKey();
    setKeyMasked("");
    onKeyRemoved();
  }, [onKeyRemoved]);

  const handleSaveRoas = useCallback(async () => {
    const val = parseFloat(roasBreakeven);
    if (isNaN(val) || val <= 0) { setMessage("请输入有效的正数"); return; }
    await updatePreferences({ roasBreakeven: val });
    setMessage("盈亏线已更新");
  }, [roasBreakeven]);

  return (
    <div className="flex flex-col min-h-screen bg-cream-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-cream-200 px-4 py-3 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={onClose}
          className="text-lg text-ink-500 hover:text-ink-700 transition-colors">←</button>
        <h1 className="text-sm font-extrabold text-ink-800">设置</h1>
      </header>

      <div className="p-4 space-y-6">
        {/* API Key */}
        <section className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-ink-800">DeepSeek API Key</h2>
          {keyMasked ? (
            <div className="space-y-2">
              <p className="text-xs text-ink-500 bg-cream-100 rounded-xl px-3 py-2 font-mono">{keyMasked}</p>
              <button onClick={handleRemoveKey}
                className="text-xs text-danger-600 font-bold hover:underline">移除 Key</button>
            </div>
          ) : null}
          <input type="password" value={key} onChange={(e) => setKey(e.target.value)}
            placeholder="sk-... (粘贴新 Key)"
            className="w-full rounded-xl border border-cream-200 bg-cream-50 px-3 py-2 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100" />
          <button onClick={handleSaveKey} disabled={saving || !key.trim()}
            className={`w-full rounded-xl py-2 text-xs font-bold text-white transition-all active:scale-[0.98] ${
              saving || !key.trim() ? "bg-brand-300 cursor-not-allowed" : "bg-brand-500 hover:bg-brand-600 shadow-soft"}`}>
            {saving ? "验证中..." : "更新 Key"}
          </button>
        </section>

        {/* ROAS Breakeven */}
        <section className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <h2 className="text-sm font-bold text-ink-800">ROAS 盈亏线</h2>
          <p className="text-xs text-ink-500">低于此值的广告组将被标记为严重异常。</p>
          <div className="flex gap-2">
            <input type="number" value={roasBreakeven} onChange={(e) => setRoasBreakeven(e.target.value)}
              step="0.1" min="0"
              className="flex-1 rounded-xl border border-cream-200 bg-cream-50 px-3 py-2 text-sm outline-none focus:border-brand-400" />
            <button onClick={handleSaveRoas}
              className="rounded-xl bg-brand-500 px-4 py-2 text-xs font-bold text-white hover:bg-brand-600 active:scale-95 transition-all shadow-soft">
              保存
            </button>
          </div>
        </section>

        {/* Message */}
        {message && (
          <div className="rounded-xl bg-brand-50 border border-brand-200 px-4 py-2 text-xs text-brand-700 text-center font-medium">
            {message}
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPanel;
