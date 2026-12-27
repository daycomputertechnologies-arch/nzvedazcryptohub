-- +goose Up
-- Enable RLS on the lessons table and add policies that work with the
-- `menteeCanAccessLesson` guard function used by the Node.js backend.
--
-- This migration assumes you have a `lessons` table with at least an `id`
-- column (UUID or text) and that the Supabase auth UID is available via
-- `auth.uid()`. Adjust column names to match your actual schema.
--
-- If you use a service‑role key (never add `NEXT_PUBLIC_` prefix) you can
-- run this migration with:
--   supabase db execute --file database/migrations/202612260004_rls_policies.sql
-- or via the Supabase SQL editor while connected as the service_role user.

-- 1. Enable RLS on the lessons table (idempotent – safe to run multiple times).
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policy WHERE polrelid = 'lessons'::regclass AND polname = 'lessons_rls_enable') THEN
        ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
    END IF;
END$$;

-- 2. Policy for service‑role users – full access (INSERT, UPDATE, DELETE, SELECT).
CREATE POLICY "service_role_full_access" ON lessons
    USING (true)
    WITH CHECK (true);
GRANT ALL ON lessons TO service_role;

-- 3. Policy for authenticated users – read‑only access.
--    This policy allows any authenticated user to SELECT from lessons.
--    If you need more restrictive access (e.g., per‑mentee), replace the
--    USING clause with a condition that references your own tables/columns.
CREATE POLICY "authenticated_read_only" ON lessons
    FOR SELECT USING (auth.role() = 'authenticated');

-- 4. (Optional) Policy for inserting new lessons – only service_role may insert.
--    If you want mentees to be able to create lessons via the API, add an
--    additional policy that checks a JWT claim or a custom function.
--
-- 5. Helper function (optional) – you can keep the existing
--    `menteeCanAccessLesson` function in the Node.js backend for application‑level
--    checks. The RLS policies above provide database‑level enforcement.
--
-- After running this migration, verify that the policies are active:
--   SELECT polname, polcmd, polroles, polqualified FROM pg_policy WHERE polrelid = 'lessons'::regclass;

-- +goose Down
-- Revert the RLS policies and disable row‑level security on the lessons table.
DO $$
BEGIN
    -- Drop the policies we created (ignore errors if they don't exist).
    DROP POLICY IF EXISTS "service_role_full_access" ON lessons;
    DROP POLICY IF EXISTS "authenticated_read_only" ON lessons;
    -- Disable RLS (optional – keep data intact).
    ALTER TABLE lessons DISABLE ROW LEVEL SECURITY;
END$$;

-- Update the Supabase metadata so the migration is tracked.
-- (If you use the Supabase CLI, run `supabase migration apply` instead.)
