/**
 * Format minutes into a friendly human-readable string.
 * Example: 45 -> "45m", 60 -> "1h", 75 -> "1h 15m", 0 -> "0m"
 */
export function formatMinutesFriendly(mins: number): string {
  if (!mins || mins <= 0) return '0m';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}
