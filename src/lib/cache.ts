/**
 * Simple AI response cache.
 *
 * Strategy: content-hash based. Same CSV data + same anomaly pattern
 * → return cached result (within TTL). Saves DeepSeek API costs.
 *
 * Stored in chrome.storage.local. TTL: 10 minutes for analysis, 30 min for hooks.
 */

const CACHE_KEY = "ai_cache";
const ANALYSIS_TTL = 10 * 60 * 1000;  // 10 min
const HOOK_TTL = 30 * 60 * 1000;      // 30 min (hooks change less frequently)

interface CacheEntry {
  hash: string;
  result: string;
  usage: { promptTokens: number; completionTokens: number; totalTokens: number };
  timestamp: number;
  type: "analysis" | "hooks";
}

/** Simple hash function for cache keys */
function hashContent(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return String(Math.abs(hash));
}

export async function getCachedAnalysis(
  dataSummary: string,
  anomaliesSummary: string,
): Promise<CacheEntry | null> {
  const hash = hashContent(dataSummary + anomaliesSummary);
  const result = await chrome.storage.local.get(CACHE_KEY);
  const entries: CacheEntry[] = result[CACHE_KEY] ?? [];

  const entry = entries.find(
    (e) => e.hash === hash && e.type === "analysis",
  );

  if (!entry) return null;

  // Check TTL
  if (Date.now() - entry.timestamp > ANALYSIS_TTL) {
    // Expired — remove it
    const filtered = entries.filter((e) => e.hash !== hash);
    await chrome.storage.local.set({ [CACHE_KEY]: filtered });
    return null;
  }

  return entry;
}

export async function setCachedAnalysis(
  dataSummary: string,
  anomaliesSummary: string,
  result: string,
  usage: CacheEntry["usage"],
): Promise<void> {
  const hash = hashContent(dataSummary + anomaliesSummary);
  const stored = await chrome.storage.local.get(CACHE_KEY);
  const entries: CacheEntry[] = stored[CACHE_KEY] ?? [];

  // Remove existing entry with same hash
  const filtered = entries.filter((e) => e.hash !== hash);

  filtered.push({
    hash,
    result,
    usage,
    timestamp: Date.now(),
    type: "analysis",
  });

  // Keep max 50 entries to stay within storage limits
  if (filtered.length > 50) filtered.splice(0, filtered.length - 50);

  await chrome.storage.local.set({ [CACHE_KEY]: filtered });
}

export async function getCachedHooks(
  analysisResult: string,
  worstAdSet: string,
): Promise<CacheEntry | null> {
  const hash = hashContent(analysisResult + worstAdSet);
  const result = await chrome.storage.local.get(CACHE_KEY);
  const entries: CacheEntry[] = result[CACHE_KEY] ?? [];

  const entry = entries.find((e) => e.hash === hash && e.type === "hooks");
  if (!entry) return null;
  if (Date.now() - entry.timestamp > HOOK_TTL) return null;
  return entry;
}

export async function setCachedHooks(
  analysisResult: string,
  worstAdSet: string,
  result: string,
  usage: CacheEntry["usage"],
): Promise<void> {
  const hash = hashContent(analysisResult + worstAdSet);
  const stored = await chrome.storage.local.get(CACHE_KEY);
  const entries: CacheEntry[] = stored[CACHE_KEY] ?? [];
  const filtered = entries.filter((e) => e.hash !== hash);
  filtered.push({ hash, result, usage, timestamp: Date.now(), type: "hooks" });
  if (filtered.length > 50) filtered.splice(0, filtered.length - 50);
  await chrome.storage.local.set({ [CACHE_KEY]: filtered });
}

/** Clear all cached AI results */
export async function clearCache(): Promise<void> {
  await chrome.storage.local.remove(CACHE_KEY);
}
