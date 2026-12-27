-- General project accounts migration (202612260002_general_accounts.sql)
-- This file is intended for the General Supabase project only.
-- It must be run after the shared schema (202612260001).

-- Trigger that creates a profile row when a new auth.user is inserted.
CREATE OR REPLACE FUNCTION general_on_auth_user_insert()
RETURNS TRIGGER AS $$
DECLARE
  v_full_name TEXT;
  v_email_local TEXT;
BEGIN
  -- Normalise full name: fall back to email local part if metadata has no name.
  v_full_name := COALESCE(NEW.metadata->>'full_name', NULL);
  IF v_full_name IS NULL OR v_full_name = '' THEN
    v_full_name := split_part(NEW.email, '@', 1);
  END IF;

  -- Insert profile with trimmed lowercase email.
  INSERT INTO profiles (id, full_name, email, marketing_opt_in, marketing_opt_in_at, welcome_email_sent_at, created_at, updated_at)
  VALUES (NEW.id, v_full_name, LOWER(TRIM(NEW.email)), FALSE, NULL, NULL, now(), now())
  ON CONFLICT (id) DO NOTHING;

  -- Insert a default entitlement row for general_free (source = 'general_signup').
  INSERT INTO entitlements (user_id, product, source, granted_at)
  VALUES (NEW.id, 'general_free', 'general_signup', now())
  ON CONFLICT (user_id, product) DO NOTHING;

  -- Ensure the new profile is visible to the user via RLS (no-op here; policies applied separately).
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER general_auth_user_insert
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION general_on_auth_user_insert();

-- Policy: users can read their own profile.
CREATE POLICY "Users can read own profile" ON profiles FOR SELECT USING (auth.uid() = id);
-- Policy: users can update only their own full_name.
CREATE POLICY "Users can update own full_name" ON profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id AND full_name = NEW.full_name);

-- RLS on entitlements (read‑only for authenticated users).
ALTER TABLE entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated can read own entitlements" ON entitlements FOR SELECT USING (auth.uid() = user_id);

-- RLS on course_progress, bookmarks, quiz_attempts (user‑scoped).
ALTER TABLE course_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own course_progress" ON course_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own bookmarks" ON bookmarks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own quiz_attempts" ON quiz_attempts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Announcements public read when published.
CREATE POLICY "Public can read published announcements" ON announcements FOR SELECT USING (published_at IS NOT NULL);

-- Marker function: mark_welcome_email_sent returns whether a row was changed.
CREATE OR REPLACE FUNCTION mark_welcome_email_sent()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.welcome_email_sent_at IS NULL THEN
    NEW.welcome_email_sent_at := now();
    RETURN NEW;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER welcome_email_sent_trigger
AFTER UPDATE ON profiles
FOR EACH ROW
EXECUTE FUNCTION mark_welcome_email_sent();

-- set_own_marketing_preference helper.
CREATE OR REPLACE FUNCTION set_own_marketing_preference(p_opt_in BOOLEAN)
RETURNS VOID AS $$
BEGIN
  UPDATE profiles
  SET marketing_opt_in = p_opt_in,
      marketing_opt_in_at = CASE WHEN p_opt_in AND marketing_opt_in_at IS NULL THEN now()
                                 WHEN NOT p_opt_in THEN NULL
                                 ELSE marketing_opt_in_at
 END
 WHERE id = auth.uid();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION set_own_marketing_preference TO authenticated;
