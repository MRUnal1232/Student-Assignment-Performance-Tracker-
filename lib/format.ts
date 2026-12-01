export const formatDate = (value: string | Date) =>
  new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

/** Converts a date to the "YYYY-MM-DDTHH:mm" format used by <input type="datetime-local">. */
export function toDateTimeInput(value: string | Date) {
  const d = new Date(value);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

export const isPastDue = (value: string | Date) => new Date(value).getTime() < Date.now();

/** "in 3 days", "2 hours ago", ... */
export function timeLeft(value: string | Date) {
  const diff = new Date(value).getTime() - Date.now();
  const abs = Math.abs(diff);
  const units: [number, string][] = [[86400000, "day"], [3600000, "hour"], [60000, "minute"]];
  for (const [ms, unit] of units) {
    if (abs >= ms) {
      const n = Math.round(abs / ms);
      const text = `${n} ${unit}${n === 1 ? "" : "s"}`;
      return diff > 0 ? `in ${text}` : `${text} ago`;
    }
  }
  return diff > 0 ? "in less than a minute" : "just now";
}
