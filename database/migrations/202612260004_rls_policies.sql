-- Enable RLS on the lessons table and add policies that work with the
-- `menteeCanAccessLesson` guard function used by the Node.js backend.
--
-- This migration assumes you have a `lessons` table with at least an `id`
-- column (UUID or text) and that the Supabase auth UID is available via
-- `auth.uid()`. Adjust column names to match your actual schema.
--
-- If you use a service-role key (never add `NEXT_PUBLIC_` prefix) you can
-- run this migration with:
--   supabase db execute --file database/migrations/202612260004_rls_policies.sql
-- or via the Supabase SQL editor while connected as the service_role user.
--
-- Idempotent: safe to run multiple times. If `public.lessons` does not exist,
-- the migration raises a notice and skips the lessons policies.

DO $$
BEGIN
    IF to_regclass('public.lessons') IS NULL THEN
        RAISE NOTICE 'Skipping lessons RLS: public.lessons table does not exist.';
        RETURN;
    END IF;

    EXECUTE 'ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY';

    -- Service role bypasses RLS, but keep an explicit policy restricted to it.
    EXECUTE 'DROP POLICY IF EXISTS "service_role_full_access" ON public.lessons';
    EXECUTE 'CREATE POLICY "service_role_full_access" ON public.lessons FOR ALL TO service_role USING (true) WITH CHECK (true)';
    EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON public.lessons TO service_role';

    -- Authenticated users may read lessons; the backend additionally enforces
    -- per-lesson access with `menteeCanAccessLesson`.
    EXECUTE 'DROP POLICY IF EXISTS "authenticated_read_only" ON public.lessons';
    EXECUTE 'CREATE POLICY "authenticated_read_only" ON public.lessons FOR SELECT TO authenticated USING (auth.role() = ''authenticated'')';
    EXECUTE 'GRANT SELECT ON public.lessons TO authenticated';
END$$;

-- After running this migration, verify that the policies are active:
--   SELECT polname, polcmd, polroles, polqual FROM pg_policy WHERE polrelid = 'lessons'::regclass;
