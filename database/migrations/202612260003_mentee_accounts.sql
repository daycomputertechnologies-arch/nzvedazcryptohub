-- Mentee project accounts migration (202612260003_mentee_accounts.sql)
-- Intended for the Mentee Supabase project only.
-- Must run after the shared schema (202612260001).

-- Allowlist of approved mentee emails, normalized on insert.
CREATE TABLE IF NOT EXISTS mentee_allowlist (
  email TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  claimed_at TIMESTAMPTZ
);
-- RLS is deliberately omitted here; only the service‑role key may maintain this table.
COMMENT ON TABLE mentee_allowlist IS 'Mentee allowlist – service‑role only.';

-- Before‑insert guard on auth.users: normalise email and full name,
-- then raise MENTEE_SIGNUP_NOT_ELIGIBLE unless both match a allowlist row.
CREATE OR REPLACE FUNCTION mentee_on_auth_user_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_normalised_email TEXT;
  v_normalised_name TEXT;
BEGIN
  -- Normalise email: lower‑case, trim, remove credentials etc.
  v_normalised_email := LOWER(TRIM(NEW.email));

  -- Normalise full name: same logic as profiles, fallback to email local part.
  v_normalised_name := COALESCE(NEW.metadata->>'full_name', NULL);
  IF v_normalised_name IS NULL OR v_normalised_name = '' THEN
    v_normalised_name := split_part(NEW.email, '@', 1);
  END IF;
  v_normalised_name := LOWER(TRIM(v_normalised_name));

  -- Look up allowlist.
  IF NOT EXISTS (SELECT 1 FROM mentee_allowlist WHERE email = v_normalised_email AND full_name = v_normalised_name) THEN
    -- Raise a custom error that the UI can catch as MENTEE_SIGNUP_NOT_ELIGIBLE.
    RAISE EXCEPTION 'MENTEE_SIGNUP_NOT_ELIGIBLE'
      USING HINT = 'The provided email or full name does not match the mentee allowlist.';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER mentee_auth_user_insert
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION mentee_on_auth_user_insert();

-- After‑insert provisioning: create the verified profile, grant academy_lifetime,
-- and set claimed_at from the allowlist row (never overwrite an existing claim).
CREATE OR REPLACE FUNCTION mentee_after_auth_user_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_allowlist_row mentee_allowlist%ROWTYPE;
BEGIN
  -- Fetch the matching allowlist row.
  SELECT * INTO v_allowlist_row FROM mentee_allowlist WHERE email = LOWER(TRIM(NEW.email));

  -- Create (or retain) the profile row – use the allowlist full name.
  INSERT INTO profiles (id, full_name, email, marketing_opt_in, marketing_opt_in_at, welcome_email_sent_at, created_at, updated_at)
  VALUES (NEW.id, v_allowlist_row.full_name, v_normalised_email, FALSE, NULL, NULL, now(), now())
  ON CONFLICT (id) DO UPDATE SET
    full_name = COALESCE(v_allowlist_row.full_name, profiles.full_name),
    email = COALESCE(v_normalised_email, profiles.email),
    marketing_opt_in = FALSE,
    marketing_opt_in_at = NULL,
    welcome_email_sent_at = NULL,
    updated_at = now();

  -- Grant academy_lifetime entitlement sourced from the allowlist, but only once.
  INSERT INTO entitlements (user_id, product, source, granted_at)
  VALUES (NEW.id, 'academy_lifetime', 'mentee_allowlist', now())
  ON CONFLICT (user_id, product) DO NOTHING; -- keep existing claim timestamp

  -- Set claimed_at from the allowlist row, but never overwrite an existing non‑null value.
  UPDATE profiles
  SET claimed_at = COALESCE(v_allowlist_row.claimed_at, profiles.claimed_at)
  WHERE id = NEW.id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER mentee_after_auth_user_insert_trigger
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION mentee_after_auth_user_insert();

-- RLS on profiles: users may read their own profile only.
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own profile" ON profiles FOR SELECT USING (auth.uid() = id);

-- RLS on entitlements: read own entitlement.
ALTER TABLE entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own entitlement" ON entitlements FOR SELECT USING (auth.uid() = user_id);

-- RLS on course_progress, bookmarks, quiz_attempts (user‑scoped).
ALTER TABLE course_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own course_progress" ON course_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own bookmarks" ON bookmarks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own quiz_attempts" ON quiz_attempts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Announcements public read when published.
CREATE POLICY "Public can read published announcements" ON announcements FOR SELECT USING (published_at IS NOT NULL);

-- Marker function: mark_welcome_email_sent (shared, but defined here for completeness).
CREATE OR REPLACE FUNCTION mentee_mark_welcome_email_sent()
RETURNS TRIGGER AS BEGIN
  IF NEW.welcome_email_sent_at IS NULL THEN NEW.welcome_email_sent_at := now(); END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
CREATE TRIGGER mentee_welcome_email_sent_trigger
AFTER UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION mentee_mark_welcome_email_sent();
