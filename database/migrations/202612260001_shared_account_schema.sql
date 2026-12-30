-- Shared account schema (project‑wide, used by both General and Mentee projects)
-- Run once per project; idempotent.

-- Profiles table – one row per authenticated user.
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  marketing_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  marketing_opt_in_at TIMESTAMPTZ,
  welcome_email_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Entitlements – one row per (user_id, product) grant.
CREATE TABLE IF NOT EXISTS entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'default',
  granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ
);
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'entitlements_user_product_unique'
      AND conrelid = 'entitlements'::regclass
  ) THEN
    ALTER TABLE entitlements ADD CONSTRAINT entitlements_user_product_unique UNIQUE (user_id, product);
  END IF;
END $$;

-- Row‑level uniqueness for item‑level progress.
CREATE TABLE IF NOT EXISTS course_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (user_id, course_id, lesson_id)
);

CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  UNIQUE (user_id, slug)
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  quiz_id TEXT NOT NULL,
  score INTEGER,
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, quiz_id)
);

-- Announcements – publicly readable when published.
CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Trigger that keeps updated_at in sync for profiles.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = pg_catalog.now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS profiles_updated_at ON profiles;
CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- RLS policies (applied after the schema is loaded).
-- These statements are commented out here because they require the
-- project‑specific RLS setup; they are reproduced in the group‑specific
-- migration files.
-- Example:
-- ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
-- CREATE POLICy "Users can read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
-- CREATE POLICy "Users can update own full_name" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id AND full_name = NEW.full_name);

-- Authenticated RPC: marks caller welcome email as sent once. Returns whether row changed.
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

-- General-only preference RPC (safe if present in other projects; no client grant to sensitive fields).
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

-- Service role needs table access for admin/import flows (RLS bypassed separately by role).
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entitlements TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.course_progress TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookmarks TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.quiz_attempts TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.announcements TO service_role;
