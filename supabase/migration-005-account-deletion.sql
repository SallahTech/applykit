-- ============================================
-- ApplyKit Migration 005: let account deletion cascade cleanly.
-- Deleting a user cascades to profiles -> base_cvs/applications, but
-- tailored_cvs.base_cv_id and applications.tailored_cv_id had no ON DELETE
-- rule, so the delete failed once tailored CVs existed.
-- Run in Supabase Dashboard -> SQL Editor (after 001-004).
-- ============================================

ALTER TABLE public.tailored_cvs
  DROP CONSTRAINT IF EXISTS tailored_cvs_base_cv_id_fkey,
  ADD CONSTRAINT tailored_cvs_base_cv_id_fkey
    FOREIGN KEY (base_cv_id) REFERENCES public.base_cvs(id) ON DELETE CASCADE;

ALTER TABLE public.applications
  DROP CONSTRAINT IF EXISTS applications_tailored_cv_id_fkey,
  ADD CONSTRAINT applications_tailored_cv_id_fkey
    FOREIGN KEY (tailored_cv_id) REFERENCES public.tailored_cvs(id) ON DELETE SET NULL;
