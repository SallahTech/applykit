-- ============================================
-- ApplyKit Migration 006: opt-out for daily follow-up emails.
-- Run in Supabase Dashboard -> SQL Editor (after 001-005).
-- ============================================

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email_reminders BOOLEAN NOT NULL DEFAULT true;

-- Users may turn reminders on or off for themselves (migration 004 restricted
-- profile updates to an explicit column list).
GRANT UPDATE (email_reminders) ON public.profiles TO authenticated;

-- The daily job looks up due follow-ups by date.
CREATE INDEX IF NOT EXISTS idx_applications_follow_up_date
  ON public.applications (follow_up_date)
  WHERE follow_up_date IS NOT NULL;
