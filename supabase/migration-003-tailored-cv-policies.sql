-- Tailored CVs are created before an application exists (application_id is
-- NULL at that point), so policies keyed on applications.user_id rejected every
-- insert. Key ownership on the base CV instead, which always exists.

DROP POLICY IF EXISTS "Users can view own tailored CVs" ON tailored_cvs;
DROP POLICY IF EXISTS "Users can insert own tailored CVs" ON tailored_cvs;
DROP POLICY IF EXISTS "Users can delete own tailored CVs" ON tailored_cvs;

CREATE POLICY "Users can view own tailored CVs"
  ON tailored_cvs FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM base_cvs WHERE base_cvs.id = tailored_cvs.base_cv_id AND base_cvs.user_id = auth.uid()
  ));

CREATE POLICY "Users can insert own tailored CVs"
  ON tailored_cvs FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM base_cvs WHERE base_cvs.id = base_cv_id AND base_cvs.user_id = auth.uid()
  ));

CREATE POLICY "Users can update own tailored CVs"
  ON tailored_cvs FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM base_cvs WHERE base_cvs.id = tailored_cvs.base_cv_id AND base_cvs.user_id = auth.uid()
  ));

CREATE POLICY "Users can delete own tailored CVs"
  ON tailored_cvs FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM base_cvs WHERE base_cvs.id = tailored_cvs.base_cv_id AND base_cvs.user_id = auth.uid()
  ));
