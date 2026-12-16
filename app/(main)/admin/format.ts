// Date helpers for the admin pages, which render on every request, so "now"
// is the time of the request.

// SQLite's CURRENT_TIMESTAMP text ("2025-08-28 23:47:45") is UTC, but
// new Date() would read it as local time.
export function parseDbTime(text: string): Date {
  return new Date(text.replace(" ", "T") + "Z");
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// "just now", "3 hours ago", "yesterday", "12 days ago", then a date.
export function timeAgo(date: Date, now: number = Date.now()): string {
  const elapsed = now - date.getTime();
  if (elapsed < MINUTE) return "just now";
  if (elapsed < HOUR)
    return relative.format(-Math.floor(elapsed / MINUTE), "minute");
  if (elapsed < DAY)
    return relative.format(-Math.floor(elapsed / HOUR), "hour");
  if (elapsed < 30 * DAY)
    return relative.format(-Math.floor(elapsed / DAY), "day");
  return shortDate(date, now);
}

// "Mar 3" this year, "Mar 3, 2023" before.
export function shortDate(date: Date, now: number = Date.now()): string {
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
  });
}

// For a title attribute: the full date and time.
export function fullTime(date: Date): string {
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
