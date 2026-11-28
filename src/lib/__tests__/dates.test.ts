import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { activityLabel, calendarDaysBetween, followUpState, parseDate, relativeAgo } from "@/lib/dates";

// Local-time noon so day maths isn't affected by the test machine's timezone.
const NOW = new Date(2026, 10, 28, 12, 0, 0); // 28 Nov 2026

function daysFromNow(n: number, hour = 9) {
  const d = new Date(NOW);
  d.setDate(d.getDate() + n);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe("calendarDaysBetween", () => {
  it("counts calendar days, not 24-hour blocks", () => {
    const lateTonight = new Date(2026, 10, 28, 23, 59);
    const earlyTomorrow = new Date(2026, 10, 29, 0, 1);
    expect(calendarDaysBetween(lateTonight, earlyTomorrow)).toBe(1);
    expect(calendarDaysBetween(earlyTomorrow, lateTonight)).toBe(-1);
  });
});

describe("parseDate", () => {
  it("reads a date-only string as a local calendar date", () => {
    const d = parseDate("2026-12-01");
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 1]);
  });
});

describe("followUpState", () => {
  it("is null without a date", () => {
    expect(followUpState(null)).toBeNull();
  });

  it("treats any time today as today, even earlier in the day", () => {
    expect(followUpState(daysFromNow(0, 0))).toEqual({ label: "Follow up today", tone: "today" });
    expect(followUpState("2026-11-28")).toEqual({ label: "Follow up today", tone: "today" });
  });

  it("marks past dates as overdue with a count", () => {
    expect(followUpState(daysFromNow(-1))).toEqual({ label: "Follow up 1 day overdue", tone: "overdue" });
    expect(followUpState("2026-11-25")).toEqual({ label: "Follow up 3 days overdue", tone: "overdue" });
  });

  it("shows upcoming dates", () => {
    expect(followUpState(daysFromNow(1))?.label).toBe("Follow up tomorrow");
    expect(followUpState("2026-12-03")).toEqual({ label: "Follow up in 5 days", tone: "upcoming" });
  });
});

describe("relativeAgo", () => {
  it.each([
    [0, "today"],
    [-1, "yesterday"],
    [-10, "10 days ago"],
    [-28, "4 weeks ago"],
    [-31 * 8, "8 months ago"],
  ])("%i days -> %s", (offset, expected) => {
    expect(relativeAgo(daysFromNow(offset))).toBe(expected);
  });
});

describe("activityLabel", () => {
  it("uses the applied date once an application has moved past Saved", () => {
    expect(activityLabel({ status: "applied", applied_date: daysFromNow(-6), created_at: daysFromNow(-9) })).toBe(
      "Applied 6 days ago"
    );
  });

  it("uses the created date for saved applications", () => {
    expect(activityLabel({ status: "saved", applied_date: null, created_at: daysFromNow(-2) })).toBe("Saved 2 days ago");
  });

  it("falls back to Added when an active application has no applied date", () => {
    expect(activityLabel({ status: "interview", applied_date: null, created_at: daysFromNow(-1) })).toBe("Added yesterday");
  });
});
