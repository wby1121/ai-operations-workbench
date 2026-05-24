/**
 * Data formatting utilities — currency, percentage, duration, etc.
 */

/** Format a number as currency (e.g., $1,234.56) */
export function formatCurrency(value: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
    }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
}

/** Format a percentage change (e.g., +12.3%, -5.1%) */
export function formatPercentChange(value: number): string {
  const sign = value > 0 ? "↑" : value < 0 ? "↓" : "";
  return `${sign}${Math.abs(value).toFixed(1)}%`;
}

/** Format a ratio as percentage (e.g., 0.025 → "2.5%") */
export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`;
}

/** Format a large number with commas (e.g., 1,234,567) */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

/** Format duration in ms to human-readable */
export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60_000)}m ${Math.floor((ms % 60_000) / 1000)}s`;
}

/** Format a timestamp to relative time (e.g., "2 hours ago") */
export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} 天前`;
  return new Date(timestamp).toLocaleDateString("zh-CN");
}

/** Truncate text to a maximum length with ellipsis */
export function truncate(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen - 3) + "...";
}
