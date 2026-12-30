-- Mentee project accounts migration (202612260003_mentee_accounts.sql)
-- Intended for the Mentee Supabase project only.
-- Must run after the shared schema (202612260001).

-- Allowlist of approved mentee emails, normalized on insert.
CREATE TABLE IF NOT EXISTS public.mentee_allowlist (
  email TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  claimed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now()
);
ALTER TABLE public.mentee_allowlist ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now();
ALTER TABLE public.mentee_allowlist ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.mentee_allowlist FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.mentee_allowlist TO service_role;
COMMENT ON TABLE public.mentee_allowlist IS 'Mentee allowlist - service-role only.';

CREATE OR REPLACE FUNCTION public.normalize_mentee_allowlist()
RETURNS TRIGGER AS $$
BEGIN
  NEW.email := pg_catalog.lower(pg_catalog.btrim(NEW.email));
  NEW.full_name := pg_catalog.btrim(pg_catalog.regexp_replace(NEW.full_name, '[[:space:]]+', ' ', 'g'));
  NEW.created_at := COALESCE(NEW.created_at, pg_catalog.now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

REVOKE ALL ON FUNCTION public.normalize_mentee_allowlist() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS normalize_mentee_allowlist_trigger ON public.mentee_allowlist;
CREATE TRIGGER normalize_mentee_allowlist_trigger
BEFORE INSERT OR UPDATE ON public.mentee_allowlist
FOR EACH ROW
EXECUTE FUNCTION public.normalize_mentee_allowlist();

-- Before-insert guard on auth.users: normalize email and full name,
-- then raise MENTEE_SIGNUP_NOT_ELIGIBLE unless both match an allowlist row.
CREATE OR REPLACE FUNCTION public.mentee_on_auth_user_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_normalised_email TEXT;
  v_normalised_name TEXT;
BEGIN
  v_normalised_email := pg_catalog.lower(pg_catalog.btrim(NEW.email));
  v_normalised_name := pg_catalog.btrim(pg_catalog.regexp_replace(COALESCE(NEW.raw_user_meta_data->>'full_name', ''), '[[:space:]]+', ' ', 'g'));
  IF v_normalised_name = '' THEN
    RAISE EXCEPTION 'MENTEE_SIGNUP_NOT_ELIGIBLE'
      USING HINT = 'The provided email or full name does not match the mentee allowlist.';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.mentee_allowlist
    WHERE email = v_normalised_email
      AND full_name = v_normalised_name
  ) THEN
    RAISE EXCEPTION 'MENTEE_SIGNUP_NOT_ELIGIBLE'
      USING HINT = 'The provided email or full name does not match the mentee allowlist.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

REVOKE ALL ON FUNCTION public.mentee_on_auth_user_insert() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS mentee_auth_user_insert ON auth.users;
CREATE TRIGGER mentee_auth_user_insert
BEFORE INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.mentee_on_auth_user_insert();

-- After-insert provisioning: create profile, grant academy_lifetime,
-- and set claimed_at from allowlist row (never overwrite existing claim).
CREATE OR REPLACE FUNCTION public.mentee_after_auth_user_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_allowlist_row public.mentee_allowlist%ROWTYPE;
  v_normalised_email TEXT;
BEGIN
  v_normalised_email := pg_catalog.lower(pg_catalog.btrim(NEW.email));

  SELECT * INTO v_allowlist_row FROM public.mentee_allowlist WHERE email = v_normalised_email;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'MENTEE_SIGNUP_NOT_ELIGIBLE'
      USING HINT = 'The provided email or full name does not match the mentee allowlist.';
  END IF;

  INSERT INTO public.profiles (id, full_name, email, marketing_opt_in, marketing_opt_in_at, welcome_email_sent_at, created_at, updated_at)
  VALUES (NEW.id, v_allowlist_row.full_name, v_normalised_email, false, NULL, NULL, pg_catalog.now(), pg_catalog.now())
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.entitlements (user_id, product, source, granted_at)
  VALUES (NEW.id, 'academy_lifetime', 'mentee_allowlist', pg_catalog.now())
  ON CONFLICT (user_id, product) DO NOTHING;

  UPDATE public.mentee_allowlist
  SET claimed_at = COALESCE(claimed_at, pg_catalog.now())
  WHERE email = v_normalised_email
    AND claimed_at IS NULL;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

REVOKE ALL ON FUNCTION public.mentee_after_auth_user_insert() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS mentee_after_auth_user_insert_trigger ON auth.users;
CREATE TRIGGER mentee_after_auth_user_insert_trigger
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.mentee_after_auth_user_insert();

-- RLS on profiles: users may read own profile only.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);

-- RLS on entitlements: read own entitlement.
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can read own entitlement" ON public.entitlements;
CREATE POLICY "Users can read own entitlement" ON public.entitlements FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- RLS on course_progress, bookmarks, quiz_attempts (user-scoped).
ALTER TABLE public.course_progress ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can CRUD own course_progress" ON public.course_progress;
CREATE POLICY "Users can CRUD own course_progress" ON public.course_progress FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can CRUD own bookmarks" ON public.bookmarks;
CREATE POLICY "Users can CRUD own bookmarks" ON public.bookmarks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can CRUD own quiz_attempts" ON public.quiz_attempts;
CREATE POLICY "Users can CRUD own quiz_attempts" ON public.quiz_attempts FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Announcements public read when published.
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read published announcements" ON public.announcements;
CREATE POLICY "Public can read published announcements" ON public.announcements FOR SELECT TO anon, authenticated USING (published_at IS NOT NULL AND published_at <= pg_catalog.now());
