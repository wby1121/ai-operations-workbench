import "~assets/global.css";

import { useEffect } from "react";
import SidePanelShell from "~src/components/layout/SidePanelShell";

/**
 * OpsPilot Side Panel entry point.
 */
function SidePanel() {
  // Enable icon-click → open side panel (runs once on first open)
  useEffect(() => {
    try {
      chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
    } catch {}
  }, []);

  return <SidePanelShell />;
}

export default SidePanel;
