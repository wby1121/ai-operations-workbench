import type { AdMetricsRow, Anomaly } from "~src/types";

/**
 * Rule definition for the local rule engine.
 *
 * Each rule checks one metric against a threshold.
 * Rules are run synchronously on parsed CSV data — no AI required.
 * AI is only invoked for complex cross-metric attribution.
 */
export interface Rule {
  name: string;
  metric: keyof AdMetricsRow;
  /** Returns anomaly if threshold exceeded, null otherwise */
  check(row: AdMetricsRow, prevRow?: AdMetricsRow): Anomaly | null;
}

/**
 * All local inspection rules.
 * Order determines display priority (first = highest).
 */
export function createRules(breakeven: number): Rule[] {
  return [
  // ── Rule 1: ROAS below breakeven ──
  {
    name: "ROAS 亏损风险",
    metric: "roas",
    check(row, prev) {
      if (row.roas <= 0) return null;
      if (row.roas < breakeven) {
        const pct = Math.round((1 - row.roas / breakeven) * 100);
        return {
          adSetName: row.adSetName,
          metric: "roas",
          severity: "critical",
          change: pct,
          direction: "down",
          description: `ROAS ${row.roas.toFixed(1)}，低于盈亏线 ${breakeven}，亏损约 ${pct}%`,
        };
      }
      return null;
    },
  },

  // ── Rule 2: CTR drop > 20% ──
  {
    name: "CTR 严重下降",
    metric: "ctr",
    check(row, prev) {
      if (!prev || prev.ctr <= 0 || row.ctr <= 0) return null;
      const change = ((row.ctr - prev.ctr) / prev.ctr) * 100;
      if (change <= -20) {
        return {
          adSetName: row.adSetName,
          metric: "ctr",
          severity: "high",
          change: Math.abs(change),
          direction: "down",
          description: `CTR ${prev.ctr.toFixed(1)}% → ${row.ctr.toFixed(1)}%（↓${Math.abs(change).toFixed(0)}%）`,
        };
      }
      return null;
    },
  },

  // ── Rule 3: CPA increase > 25% ──
  {
    name: "CPA 显著上升",
    metric: "cpa",
    check(row, prev) {
      if (!prev || prev.cpa <= 0 || row.cpa <= 0) return null;
      const change = ((row.cpa - prev.cpa) / prev.cpa) * 100;
      if (change >= 25) {
        return {
          adSetName: row.adSetName,
          metric: "cpa",
          severity: "high",
          change,
          direction: "up",
          description: `CPA $${prev.cpa.toFixed(2)} → $${row.cpa.toFixed(2)}（↑${change.toFixed(0)}%）`,
        };
      }
      return null;
    },
  },

  // ── Rule 4: CPM increase > 15% ──
  {
    name: "CPM 竞争加剧",
    metric: "cpm",
    check(row, prev) {
      if (!prev || prev.cpm <= 0 || row.cpm <= 0) return null;
      const change = ((row.cpm - prev.cpm) / prev.cpm) * 100;
      if (change >= 15) {
        return {
          adSetName: row.adSetName,
          metric: "cpm",
          severity: "medium",
          change,
          direction: "up",
          description: `CPM $${prev.cpm.toFixed(2)} → $${row.cpm.toFixed(2)}（↑${change.toFixed(0)}%），竞争可能加剧`,
        };
      }
      return null;
    },
  },

  // ── Rule 5: Frequency > 4.0 (ad fatigue) ──
  {
    name: "素材疲劳",
    metric: "frequency",
    check(row) {
      if (row.frequency > 4.0) {
        return {
          adSetName: row.adSetName,
          metric: "frequency",
          severity: "medium",
          change: row.frequency,
          direction: "up",
          description: `频次 ${row.frequency.toFixed(1)}，超过疲劳阈值 4.0，受众可能已审美疲劳`,
        };
      }
      return null;
    },
  },

  // ── Rule 6: Spend concentration > 60% ──
  {
    name: "花费集中风险",
    metric: "spend",
    check(row) {
      // This rule is handled specially in the evaluator
      // because it requires comparing against total spend
      return null;
    },
  },
  ];
}