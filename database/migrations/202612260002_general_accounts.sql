-- General project accounts migration (202612260002_general_accounts.sql)
-- This file is intended for the General Supabase project only.
-- It must be run after the shared schema (202612260001).

-- Trigger that creates a profile row when a new auth.user is inserted.
CREATE OR REPLACE FUNCTION public.general_on_auth_user_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_full_name TEXT;
  v_marketing_opt_in BOOLEAN;
BEGIN
  -- Normalise full name: fall back to email local part if metadata has no name.
  v_full_name := COALESCE(NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data->>'full_name'), ''), pg_catalog.split_part(NEW.email, '@', 1));

  v_marketing_opt_in := CASE
    WHEN COALESCE(NEW.raw_user_meta_data->>'marketing_opt_in', '') = 'true' THEN true
    ELSE false
  END;

  -- Insert profile with trimmed lowercase email.
  INSERT INTO public.profiles (id, full_name, email, marketing_opt_in, marketing_opt_in_at, welcome_email_sent_at, created_at, updated_at)
  VALUES (
    NEW.id,
    v_full_name,
    pg_catalog.lower(pg_catalog.btrim(NEW.email)),
    v_marketing_opt_in,
    CASE WHEN v_marketing_opt_in THEN pg_catalog.now() ELSE NULL END,
    NULL,
    pg_catalog.now(),
    pg_catalog.now()
  )
  ON CONFLICT (id) DO NOTHING;

  -- Insert a default entitlement row for general_free (source = 'general_signup').
  INSERT INTO public.entitlements (user_id, product, source, granted_at)
  VALUES (NEW.id, 'general_free', 'general_signup', pg_catalog.now())
  ON CONFLICT (user_id, product) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

REVOKE ALL ON FUNCTION public.general_on_auth_user_insert() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS general_auth_user_insert ON auth.users;
CREATE TRIGGER general_auth_user_insert
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.general_on_auth_user_insert();

-- RLS on profiles.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can read own profile" ON public.profiles;
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update own full_name" ON public.profiles;
CREATE POLICY "Users can update own full_name" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- RLS on entitlements (read-only for authenticated users).
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated can read own entitlements" ON public.entitlements;
CREATE POLICY "Authenticated can read own entitlements" ON public.entitlements FOR SELECT TO authenticated USING (auth.uid() = user_id);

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

-- Authenticated RPC: mark_welcome_email_sent returns whether a row was changed.
CREATE OR REPLACE FUNCTION public.mark_welcome_email_sent()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_count integer;
BEGIN
  UPDATE public.profiles
  SET welcome_email_sent_at = pg_catalog.now()
  WHERE id = auth.uid()
    AND welcome_email_sent_at IS NULL;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count > 0;
END;
$$;

REVOKE ALL ON FUNCTION public.mark_welcome_email_sent() FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mark_welcome_email_sent() TO authenticated;

-- set_own_marketing_preference helper.
CREATE OR REPLACE FUNCTION public.set_own_marketing_preference(p_opt_in boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.profiles
  SET
    marketing_opt_in = COALESCE(p_opt_in, false),
    marketing_opt_in_at = CASE
      WHEN COALESCE(p_opt_in, false) THEN COALESCE(marketing_opt_in_at, pg_catalog.now())
      ELSE NULL
    END
  WHERE id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.set_own_marketing_preference(boolean) FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.set_own_marketing_preference(boolean) TO authenticated;
