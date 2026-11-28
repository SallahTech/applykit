-- ============================================
-- ApplyKit Migration 004: lock plan/usage columns, monthly tailor reset,
-- application limit enforced in the database.
-- Run this in Supabase Dashboard -> SQL Editor (after 001-003).
-- ============================================

-- 1. Users could UPDATE any column of their own profile through the public
--    anon key (e.g. set plan = 'pro' from the browser console). Only allow
--    the columns a user may legitimately change.
REVOKE UPDATE ON public.profiles FROM anon, authenticated;
GRANT UPDATE (full_name, updated_at) ON public.profiles TO authenticated;

REVOKE INSERT ON public.profiles FROM anon, authenticated;
GRANT INSERT (id, full_name) ON public.profiles TO authenticated;

-- 2. Monthly CV tailor allowance: track which month the counter belongs to.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS cv_tailors_period DATE DEFAULT date_trunc('month', now())::date;

-- Atomically consume one tailor for the calling user. Resets the counter when
-- a new month starts; raises TAILOR_LIMIT when a free user is out.
CREATE OR REPLACE FUNCTION public.consume_cv_tailor()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  p public.profiles;
  this_month date := date_trunc('month', now())::date;
  used integer;
BEGIN
  SELECT * INTO p FROM public.profiles WHERE id = auth.uid() FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'NO_PROFILE';
  END IF;

  used := CASE WHEN p.cv_tailors_period IS DISTINCT FROM this_month THEN 0 ELSE p.cv_tailors_used END;

  IF p.plan = 'free' AND used >= p.cv_tailors_limit THEN
    RAISE EXCEPTION 'TAILOR_LIMIT';
  END IF;

  UPDATE public.profiles
     SET cv_tailors_used = used + 1,
         cv_tailors_period = this_month,
         updated_at = now()
   WHERE id = p.id;

  RETURN used + 1;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_cv_tailor() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.consume_cv_tailor() TO authenticated;

-- 3. The free-plan application limit was only checked in the API, so inserting
--    through the Supabase client directly skipped it. Enforce it in the database.
CREATE OR REPLACE FUNCTION public.enforce_application_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  p public.profiles;
  active_count integer;
BEGIN
  -- Closed applications don't count toward the limit.
  IF NEW.status IN ('rejected', 'accepted') THEN
    RETURN NEW;
  END IF;
  -- Moving between active stages doesn't change the active count.
  IF TG_OP = 'UPDATE' AND OLD.status NOT IN ('rejected', 'accepted') THEN
    RETURN NEW;
  END IF;

  SELECT * INTO p FROM public.profiles WHERE id = NEW.user_id;
  IF NOT FOUND OR p.plan <> 'free' THEN
    RETURN NEW;
  END IF;

  SELECT count(*) INTO active_count
    FROM public.applications
   WHERE user_id = NEW.user_id
     AND status NOT IN ('rejected', 'accepted')
     AND id <> NEW.id;

  IF active_count >= p.applications_limit THEN
    RAISE EXCEPTION 'APPLICATION_LIMIT';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_application_limit ON public.applications;
CREATE TRIGGER enforce_application_limit
  BEFORE INSERT OR UPDATE OF status ON public.applications
  FOR EACH ROW EXECUTE FUNCTION public.enforce_application_limit();
