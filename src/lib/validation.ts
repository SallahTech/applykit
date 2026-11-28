export const APPLICATION_STATUSES = [
  "saved",
  "applied",
  "phone-screen",
  "interview",
  "offer",
  "rejected",
  "accepted",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

const TEXT_LIMITS = {
  company_name: 200,
  job_title: 200,
  job_url: 2000,
  job_description: 50_000,
  salary_range: 100,
  location: 200,
  notes: 10_000,
  contact_name: 200,
  contact_email: 320,
} as const;
type TextField = keyof typeof TEXT_LIMITS;

const DATE_FIELDS = ["applied_date", "follow_up_date"] as const;
type DateField = (typeof DATE_FIELDS)[number];

export type ApplicationUpdate = Partial<Record<TextField, string | null>> &
  Partial<Record<DateField, string | null>> & { status?: ApplicationStatus };

/**
 * Builds an update from an untrusted request body using an allow-list.
 * Fields not listed here (user_id, match_score, board_position, ids, timestamps)
 * can't be set this way. Returns an error message for the first invalid field.
 */
export function parseApplicationUpdate(
  body: unknown
): { ok: true; data: ApplicationUpdate } | { ok: false; error: string } {
  if (!body || typeof body !== "object") return { ok: false, error: "Invalid body" };
  const input = body as Record<string, unknown>;
  const data: ApplicationUpdate = {};

  for (const field of Object.keys(TEXT_LIMITS) as TextField[]) {
    if (!(field in input)) continue;
    const value = input[field];
    if (value === null || value === "") {
      if (field === "company_name" || field === "job_title") {
        return { ok: false, error: `${field} is required` };
      }
      data[field] = null;
      continue;
    }
    if (typeof value !== "string") return { ok: false, error: `${field} must be a string` };
    const trimmed = value.trim();
    if (trimmed.length > TEXT_LIMITS[field]) return { ok: false, error: `${field} is too long` };
    if (field === "job_url" && trimmed && !/^https?:\/\//i.test(trimmed)) {
      return { ok: false, error: "job_url must start with http:// or https://" };
    }
    data[field] = trimmed;
  }

  for (const field of DATE_FIELDS) {
    if (!(field in input)) continue;
    const value = input[field];
    if (value === null || value === "") {
      data[field] = null;
      continue;
    }
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || isNaN(Date.parse(value))) {
      return { ok: false, error: `${field} must be a date (YYYY-MM-DD)` };
    }
    data[field] = value;
  }

  if ("status" in input) {
    if (!APPLICATION_STATUSES.includes(input.status as ApplicationStatus)) {
      return { ok: false, error: "Invalid status" };
    }
    data.status = input.status as ApplicationStatus;
  }

  return { ok: true, data };
}

export function parseMatchScore(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? Math.round(n) : null;
}

/** cv_tailors_used belongs to the month in cv_tailors_period; a new month starts at 0. */
export function effectiveTailorsUsed(profile: {
  cv_tailors_used: number | null;
  cv_tailors_period?: string | null;
}): number {
  // UTC, to match date_trunc('month', now()) in the database.
  const now = new Date();
  const thisMonth = `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  if (profile.cv_tailors_period && !profile.cv_tailors_period.startsWith(thisMonth)) return 0;
  return profile.cv_tailors_used ?? 0;
}
