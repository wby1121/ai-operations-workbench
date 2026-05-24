/**
 * Chrome Storage wrapper — type-safe, single source of truth.
 *
 * Uses chrome.storage.sync for small data (API key, preferences, flags).
 * Uses chrome.storage.local for larger data (analysis history).
 *
 * chrome.storage.sync limit: ~100KB total
 * chrome.storage.local limit: ~10MB (unlimitedStorage not needed)
 */

import type { AnalysisHistoryItem, UserPreferences } from "~src/types";

// ─── Keys ───

const SYNC_KEYS = {
  apiKey: "api_key",
  preferences: "preferences",
} as const;

const LOCAL_KEYS = {
  history: "history",
} as const;

const MAX_HISTORY_ITEMS = 200;

// ─── API Key ───

export async function getApiKey(): Promise<string | null> {
  const result = await chrome.storage.sync.get(SYNC_KEYS.apiKey);
  return result[SYNC_KEYS.apiKey] ?? null;
}

export async function setApiKey(key: string): Promise<void> {
  await chrome.storage.sync.set({ [SYNC_KEYS.apiKey]: key });
}

export async function deleteApiKey(): Promise<void> {
  await chrome.storage.sync.remove(SYNC_KEYS.apiKey);
}

// ─── Preferences ───

const DEFAULT_PREFERENCES: UserPreferences = {
  roasBreakeven: 1.0,
  currency: "USD",
  language: "zh",
  provider: "deepseek",
};

export async function getPreferences(): Promise<UserPreferences> {
  const result = await chrome.storage.sync.get(SYNC_KEYS.preferences);
  const stored = result[SYNC_KEYS.preferences] as Partial<UserPreferences> | undefined;
  return { ...DEFAULT_PREFERENCES, ...stored };
}

export async function updatePreferences(
  partial: Partial<UserPreferences>,
): Promise<void> {
  const current = await getPreferences();
  const updated = { ...current, ...partial };
  await chrome.storage.sync.set({ [SYNC_KEYS.preferences]: updated });
}

// ─── Analysis History ───

export async function getHistory(
  limit = 50,
): Promise<AnalysisHistoryItem[]> {
  const result = await chrome.storage.local.get(LOCAL_KEYS.history);
  const history = (result[LOCAL_KEYS.history] as AnalysisHistoryItem[]) ?? [];
  // Return most recent first, limited
  return history
    .slice()
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
}

export async function addHistoryItem(
  item: AnalysisHistoryItem,
): Promise<void> {
  const result = await chrome.storage.local.get(LOCAL_KEYS.history);
  const history = (result[LOCAL_KEYS.history] as AnalysisHistoryItem[]) ?? [];

  // LRU eviction: keep MAX_HISTORY_ITEMS most recent
  history.push(item);
  if (history.length > MAX_HISTORY_ITEMS) {
    history.sort((a, b) => b.timestamp - a.timestamp);
    history.length = MAX_HISTORY_ITEMS;
  }

  await chrome.storage.local.set({ [LOCAL_KEYS.history]: history });
}

export async function clearHistory(): Promise<void> {
  await chrome.storage.local.remove(LOCAL_KEYS.history);
}

// ─── Utility ───

/** Generate a simple unique ID (no crypto dependency needed) */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
