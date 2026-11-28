import { afterEach, describe, expect, it, vi } from "vitest";
import {
  APPLICATION_STATUSES,
  effectiveTailorsUsed,
  parseApplicationUpdate,
  parseMatchScore,
} from "@/lib/validation";

describe("parseApplicationUpdate", () => {
  it("keeps allowed fields and drops everything else", () => {
    const result = parseApplicationUpdate({
      company_name: "  Acme  ",
      user_id: "someone-else",
      match_score: 100,
      board_position: 3,
      plan: "pro",
    });
    expect(result).toEqual({ ok: true, data: { company_name: "Acme" } });
  });

  it("rejects bodies that aren't objects", () => {
    expect(parseApplicationUpdate(null).ok).toBe(false);
    expect(parseApplicationUpdate("hello").ok).toBe(false);
  });

  it("requires company and title when they are sent", () => {
    expect(parseApplicationUpdate({ company_name: "" })).toEqual({ ok: false, error: "company_name is required" });
    expect(parseApplicationUpdate({ job_title: null })).toEqual({ ok: false, error: "job_title is required" });
  });

  it("turns empty optional fields into null", () => {
    expect(parseApplicationUpdate({ notes: "", location: null })).toEqual({
      ok: true,
      data: { notes: null, location: null },
    });
  });

  it("rejects non-string text and over-long values", () => {
    expect(parseApplicationUpdate({ notes: 42 }).ok).toBe(false);
    expect(parseApplicationUpdate({ notes: "x".repeat(10_001) }).ok).toBe(false);
    expect(parseApplicationUpdate({ notes: "x".repeat(10_000) }).ok).toBe(true);
  });

  it("only accepts http(s) job links", () => {
    expect(parseApplicationUpdate({ job_url: "javascript:alert(1)" }).ok).toBe(false);
    expect(parseApplicationUpdate({ job_url: "ftp://example.com" }).ok).toBe(false);
    expect(parseApplicationUpdate({ job_url: "https://example.com/jobs/1" }).ok).toBe(true);
  });

  it("accepts every known status and nothing else", () => {
    for (const status of APPLICATION_STATUSES) {
      expect(parseApplicationUpdate({ status })).toEqual({ ok: true, data: { status } });
    }
    expect(parseApplicationUpdate({ status: "hired" }).ok).toBe(false);
  });

  it("accepts YYYY-MM-DD dates and clears empty ones", () => {
    expect(parseApplicationUpdate({ follow_up_date: "2026-12-01", applied_date: "" })).toEqual({
      ok: true,
      data: { follow_up_date: "2026-12-01", applied_date: null },
    });
    expect(parseApplicationUpdate({ follow_up_date: "tomorrow" }).ok).toBe(false);
    expect(parseApplicationUpdate({ follow_up_date: "2026-13-45" }).ok).toBe(false);
  });
});

describe("parseMatchScore", () => {
  it("keeps 0-100 and rounds", () => {
    expect(parseMatchScore(87.4)).toBe(87);
    expect(parseMatchScore("71")).toBe(71);
    expect(parseMatchScore(0)).toBe(0);
  });

  it("drops anything out of range or not a number", () => {
    expect(parseMatchScore(150)).toBeNull();
    expect(parseMatchScore(-1)).toBeNull();
    expect(parseMatchScore("abc")).toBeNull();
    expect(parseMatchScore(undefined)).toBeNull();
  });
});

describe("effectiveTailorsUsed", () => {
  afterEach(() => vi.useRealTimers());

  it("counts usage in the current month", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T10:00:00Z"));
    expect(effectiveTailorsUsed({ cv_tailors_used: 3, cv_tailors_period: "2026-11-01" })).toBe(3);
  });

  it("resets when the stored period is an earlier month", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T00:30:00Z"));
    expect(effectiveTailorsUsed({ cv_tailors_used: 3, cv_tailors_period: "2026-11-01" })).toBe(0);
  });

  it("falls back to the stored count when there is no period yet", () => {
    expect(effectiveTailorsUsed({ cv_tailors_used: 2, cv_tailors_period: null })).toBe(2);
    expect(effectiveTailorsUsed({ cv_tailors_used: null })).toBe(0);
  });
});
