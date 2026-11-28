// Whole calendar days between two dates in local time (positive = b is later).
export function calendarDaysBetween(a: Date, b: Date): number {
  const start = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const end = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((end.getTime() - start.getTime()) / 86_400_000);
}

// "2026-12-01" is a calendar date, not a UTC instant: parse it in local time
// so it doesn't shift a day for users behind UTC.
export function parseDate(dateStr: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(dateStr);
}

export function relativeAgo(dateStr: string): string {
  const days = calendarDaysBetween(parseDate(dateStr), new Date());
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  if (days < 60) return `${Math.round(days / 7)} weeks ago`;
  const months = Math.round(days / 30);
  return months === 1 ? "a month ago" : `${months} months ago`;
}

export type FollowUpState = { label: string; tone: "overdue" | "today" | "upcoming" };

export function followUpState(dateStr: string | null): FollowUpState | null {
  if (!dateStr) return null;
  const days = calendarDaysBetween(new Date(), parseDate(dateStr));
  if (days < 0) return { label: `Follow up ${-days === 1 ? "1 day" : `${-days} days`} overdue`, tone: "overdue" };
  if (days === 0) return { label: "Follow up today", tone: "today" };
  if (days === 1) return { label: "Follow up tomorrow", tone: "upcoming" };
  return { label: `Follow up in ${days} days`, tone: "upcoming" };
}

export function activityLabel(app: { status: string; applied_date: string | null; created_at: string }): string {
  if (app.status !== "saved" && app.applied_date) return `Applied ${relativeAgo(app.applied_date)}`;
  return `${app.status === "saved" ? "Saved" : "Added"} ${relativeAgo(app.created_at)}`;
}
