import { useCallback, useEffect, useState } from "react";
import type { FC } from "react";
import { getApiKey } from "~src/lib/storage";
import ErrorBoundary from "~src/components/shared/ErrorBoundary";
import ApiKeyGate from "./ApiKeyGate";
import SettingsPanel from "./SettingsPanel";
import InspectionView from "~src/components/inspection/InspectionTab";

type BootState = "loading" | "no_key" | "ready";
type View = "main" | "settings";

export const SidePanelShell: FC = () => {
  const [bootState, setBootState] = useState<BootState>("loading");
  const [view, setView] = useState<View>("main");

  useEffect(() => { getApiKey().then((key) => setBootState(key ? "ready" : "no_key")); }, []);
  const handleKeySet = useCallback(() => setBootState("ready"), []);
  const handleKeyRemoved = useCallback(() => setBootState("no_key"), []);

  if (bootState === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-cream-100">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-cream-200 border-t-brand-500" />
      </div>
    );
  }

  if (bootState === "no_key") return <ApiKeyGate onKeySet={handleKeySet} />;

  return (
    <div className="flex flex-col min-h-screen bg-cream-100">
      <header className="bg-white/80 backdrop-blur-sm border-b border-cream-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <h1 className="text-sm font-extrabold text-ink-800 flex items-center gap-2">
          <span>🏝️</span> OpsPilot
        </h1>
        <button onClick={() => setView(view === "settings" ? "main" : "settings")}
          className="text-lg text-ink-400 hover:text-ink-600 transition-colors w-8 h-8 flex items-center justify-center rounded-xl hover:bg-cream-200"
          title="设置">
          ⚙️
        </button>
      </header>

      {/* Main view — always mounted, hidden when settings open */}
      <div style={{ display: view === "main" ? undefined : "none" }} className="flex-1 flex flex-col">
        <main className="flex-1 overflow-y-auto">
          <ErrorBoundary>
            <InspectionView />
          </ErrorBoundary>
        </main>
        <footer className="border-t border-cream-200 bg-cream-100/80 backdrop-blur-sm px-4 py-1.5 text-[10px] text-ink-400 text-center font-medium">
          拖入 Meta Ads CSV · 即时异常检测 · AI 深度分析
        </footer>
      </div>

      {/* Settings — mounted when opened, unmounted when closed */}
      {view === "settings" && (
        <SettingsPanel onClose={() => setView("main")} onKeyRemoved={handleKeyRemoved} />
      )}
    </div>
  );
};

export default SidePanelShell;
