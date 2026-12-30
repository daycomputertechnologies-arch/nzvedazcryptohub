# NZVEDAZ Accounts, Access Groups and Auth Email — Design

**Date:** 2026-12-26
**Status:** Draft for owner approval
**Scope:** Cross-cutting feature (auth, database, learning access, account UI, email)
**Related:** `docs/project-plan/` (accounts, schema, security and entitlement notes; path outside this package)

## Intent

Add real accounts to NZVEDAZ Crypto Hub & Academy without merging paid-member and free-member data.

- Paid lifetime mentees get the full Academy experience, including lessons marked Mentees only.
- Non-mentees can create a free restricted account, use public lessons and account features, and opt in to the promotional email list.
- Both groups verify their email before access and can log in with a magic link.
- Supabase Auth handles sessions. Resend handles transactional email.

No implementation starts until this design is approved.

## Goals

- Separate Supabase projects for mentees and general accounts.
- Register, log in, verify email, request a magic link, reset a password and log out.
- Clear Mentee / General toggle on `/login` and `/register`, defaulting to General.
- Convert existing member-gated lessons to **Mentees only** and relabel user-facing "Members" copy to "Mentees".
- Allow general accounts to use account pages, announcements, progress, bookmarks and quiz attempts on content they can access.
- Preload eligible mentees from a CSV into a mentee allowlist, keyed by email and full name.
- Store promotional opt-ins for general accounts.
- Ship professional HTML auth email templates and a welcome email sender.
- Keep the navbar understandable for guests and signed-in users, including when both sessions exist.

## Non-goals

- No payments, checkout, subscriptions or automatic mentee provisioning. Mentees are uploaded from a spreadsheet.
- No passwordless sign-up flow. Magic link logs into an existing account only.
- No admin dashboard. Allowlist import, entitlement changes and announcements use scripts or Supabase dashboard/service-role access.
- No campaign builder or bulk newsletter sending. The promotional list is stored consent plus exportable data; Resend campaigns are a later feature.
- No account deletion UI. Keep the current privacy-page email route until deletion work is scoped.
- No third account group or per-course purchases.
- No changes to public lesson content or the bubbles/news features.

## Architecture

### Two isolated Supabase projects

| Concern | Mentee project | General project |
|---|---|---|
| Env prefix | `MENTEE_` / `NEXT_PUBLIC_MENTEE_` | `GENERAL_` / `NEXT_PUBLIC_GENERAL_` |
| Auth cookie | `nzvedaz-mentee-auth` | `nzvedaz-general-auth` |
| Who | Uploaded lifetime mentees only | Everyone else |
| Access | Full Academy, Mentees-only lessons, all account features | Public lessons and account features; no Mentees-only lessons |
| Extra schema | `mentee_allowlist` + signup trigger | — |

Rules:

- Projects never share users, keys, cookies or database access.
- Each project uses its own URL, anon key and service-role key (service role used only by local scripts, never shipped to the browser or public env names).
- Request proxy refreshes both sessions when their cookies are present.
- Logout signs out of both projects and clears both cookies, even if only one session exists.
- When both sessions exist, the active session is **Mentee** for access decisions and header display. General remains usable after mentee logout.
- If a Supabase project is not configured, account pages render a clear unavailable state and no auth calls are made. Build and unit tests must work without real credentials.

### Environment variables

Add to `.env.example` with placeholders:

```dotenv
NEXT_PUBLIC_MENTEE_SUPABASE_URL=
NEXT_PUBLIC_MENTEE_SUPABASE_ANON_KEY=
NEXT_PUBLIC_GENERAL_SUPABASE_URL=
NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY=

# Server/script only. Never prefix with NEXT_PUBLIC_.
MENTEE_SUPABASE_SERVICE_ROLE_KEY=
GENERAL_SUPABASE_SERVICE_ROLE_KEY=

RESEND_API_KEY=
AUTH_EMAIL_FROM="NZVEDAZ Crypto Hub <auth@example.com>"
```

Missing Resend credentials disable the welcome email with a server-side warning. Supabase SMTP still needs Resend credentials in both project dashboards before auth emails can send.

### Module layout

- `src/lib/auth/groups.ts`: group type, config, cookie names, env reads, `isAuthConfigured`.
- `src/lib/auth/server.ts`: per-group server clients bound to request cookies.
- `src/lib/auth/client.ts`: per-group browser clients.
- `src/lib/auth/session.ts`: current user/session summary, active-group rule, verification check.
- `src/lib/auth/actions.ts`: server actions for login, register, magic link, forgot/reset password, marketing preference and logout.
- `src/lib/auth/validation.ts`: zod schemas and safe redirect checks.
- `src/proxy.ts`: refreshes both session cookie sets on matched requests.
- `src/lib/email/resend.ts`: Resend API sender, HTML rendering and safe escaping.
- `emails/auth/`: templates for verification, magic link, password reset and welcome.
- `scripts/import-mentee-csv.mjs`: idempotent allowlist import.

## Database

Apply equivalent migrations to both projects. SQL lives under `database/migrations/` with a shared migration for common tables and a mentee-only migration for the allowlist and trigger.

### Common tables

```sql
profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  email text not null,
  marketing_opt_in boolean not null default false,
  marketing_opt_in_at timestamptz,
  welcome_email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
)

entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  product text not null check (product in ('academy_lifetime', 'general_free')),
  source text not null,
  granted_at timestamptz not null default now(),
  unique (user_id, product)
)

course_progress (
  user_id uuid not null references auth.users on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug)
)

bookmarks (
  user_id uuid not null references auth.users on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug)
)

quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  score integer not null,
  total integer not null,
  answers jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
)

announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  published_at timestamptz,
  created_at timestamptz not null default now()
)
```

Notes:

- Profiles are created by a trigger on `auth.users`, not by trusting client inserts.
- The mentee project grants `academy_lifetime`; the general project grants `general_free`. Access still derives from authenticated group membership, not client-editable columns.
- Quiz answer payloads contain question indexes and chosen options only, never personal data.
- `updated_at` changes through a trigger or update path.

### Row-level security

- RLS enabled on every table.
- `profiles`: authenticated user selects and updates only their own row; email and entitlement fields are not client-updatable. Update policy allows `full_name`, `marketing_opt_in` and `marketing_opt_in_at` only via column grants or a narrow security-definer function.
- `entitlements`: user can select their own rows; no client insert/update/delete.
- `course_progress`, `bookmarks`, `quiz_attempts`: user can select, insert, update and delete only rows where `user_id = auth.uid()`.
- `announcements`: authenticated users can select rows where `published_at is not null and published_at <= now()`; no client writes.
- `mentee_allowlist`: no client access at all. Only service role and security-definer trigger functions read it.
- `service_role` bypasses RLS for the CSV import and administrative setup only.

### Mentee allowlist and signup guard

`mentee_allowlist` stores `email` (primary key, lowercased), `full_name`, `claimed_at` and `created_at`.

- Import normalizes email to trimmed lowercase and collapses internal whitespace in the name.
- A `before insert` trigger on `auth.users` in the mentee project looks up the normalized email.
- Signup is allowed only when the email exists and the normalized submitted `raw_user_meta_data->>'full_name'` matches the uploaded name.
- Missing email or mismatched name raises a generic database exception. The UI maps every eligibility failure to the same message: "We could not create that account. Check your entry details, or create a General account."
- Never say whether the email exists, whether the name mismatched or whether the person is on the allowlist.
- An `after insert` trigger creates the mentee profile and `academy_lifetime` entitlement, and records `claimed_at`.
- Allowlist rows are not deleted when claimed. A returning mentee whose account was removed can register again while still listed.
- The general project has no allowlist and accepts any valid email.

## CSV import

Command: `npm run mentees:import -- path/to/mentees.csv` (exact script name finalized in plan).

- Required headers: `email`, `name` (case-insensitive; accept `full_name` as an alias for `name`).
- Trims values, validates email format, rejects blank names/emails, flags duplicate emails with conflicting names.
- Prints only aggregate counts and line numbers, never CSV PII.
- Upserts into the mentee project allowlist in batches through the service-role key.
- Missing env or malformed CSV exits non-zero without partial writes.
- Does not create auth users. Mentees must still register and verify their email.

## Authentication flows and pages

### Shared UX

- `/login` and `/register` use a segmented **General / Mentee** toggle backed by `?group=general|mentee`.
- Default group is General. The toggle keeps the chosen group when switching between login and register.
- Mentee view includes a short note: "For paid Academy mentees. Use the email and full name from your enrolment."
- Forms use accessible labels, inline validation, disabled submitting state and a live status region.
- All auth POSTs go through server actions (no secret keys in the browser).
- Every auth page handles missing project configuration without crashing.

### Register

- Fields: full name, email, password, confirm password.
- General adds an unchecked promotional email checkbox: "Send me crypto education updates and offers." Consent is explicit and stored with a timestamp.
- Mentee tab does not show the promotional checkbox.
- Calls `signUp` with email/password and `full_name` metadata. Redirects to a "Check your email" state; no session exists until verification.
- If Supabase returns an existing-user response, show the same neutral check-email message to avoid enumeration.
- Eligibility failures on the mentee project show the generic message defined above.

### Verify email and callback

- `/auth/callback?group=general|mentee&next=/path` exchanges the code for a session on the selected project.
- Rejects external or protocol-relative `next` values; default is `/dashboard` for general and `/dashboard` for mentee.
- Invalid/expired links show a recoverable error with links to log in or request a new link.
- Callback also serves magic-link and password-recovery links.

### Log in

- Fields: email, password; links to forgot password and register.
- Secondary action: "Email me a magic link".
- Magic link uses `signInWithOtp` with `shouldCreateUser: false`, so only existing accounts can request one.
- Wrong credentials, nonexistent accounts and unverified accounts all return a neutral error plus guidance to verify or reset. Never reveal which group an email belongs to.
- Mentee project login requires verified email; unverified users get a resend-verification action.

### Forgot and reset password

- `/forgot-password?group=...` always shows "If that account exists, a reset link is on its way."
- Reset email redirects through `/auth/callback?group=...&next=/reset-password`.
- `/reset-password?group=...` requires a recovery session, validates password strength/confirmation and updates the password.
- Expired or missing recovery session shows a link back to forgot password.

### Logout

- Server action calls `signOut({ scope: "local" })` on both configured groups, clears both cookie names, then redirects to `/`.
- Header updates immediately after redirect.

### Account and dashboard

- `/dashboard` requires any active session; otherwise redirects to `/login?group=<active or general>&next=/dashboard`.
- Shows announcements, completed-lesson count, recent quiz attempts and bookmarks. General users also see a note that Mentees-only lessons require a mentee account and the promotional preference.
- `/account` shows active group badge, profile name/email, marketing checkbox and save action for general accounts, mentee status for mentees, change-password link, and "Log out of all accounts".
- Both sessions active: show Mentee as active, with a quiet note that a General session is also signed in; logout still clears both.
- Quiz/progress/bookmark writes are only wired for public lessons in this phase where the UI already allows them; backend tables and RLS are ready for all accessible lessons.
- Header shows "Log in" and "Register" for guests; signed-in users see "Dashboard", their name/group badge and "Log out". Existing guest header tests stay valid via default guest props.

## Learning access and relabeling

- Change `LessonAccess` in `src/content/learn/types.ts` from `"public" | "member"` to `"public" | "mentee"` and update course data.
- `AccessBadge`: `"public"` shows "Free", `"mentee"` shows "Mentees only". Update colors/icons only if needed; keep warning lock for restricted.
- `LessonGate`:
  - Guest: explains that this lesson is for paid Academy mentees; CTAs "Mentee log in" and "Apply / mentee access" (or "Create general account" secondary). Since there is no mentee self-signup, primary CTA goes to `/login?group=mentee`, secondary to `/register?group=mentee` labeled "Register as mentee".
  - Signed-in general user: explains their General account does not include Mentees-only lessons; CTA to mentee login or education page.
  - Signed-in mentee: content renders; gate is not shown.
- Lesson page becomes session-aware. Server checks active session before rendering `LessonContent` for mentee lessons. Do not ship mentee-only lesson bodies in client data or rendered HTML for unauthorized users. The static content module still exists in server bundle; only the response must not include it.
- Course and Learn pages update copy: "Member lessons" becomes "Mentees-only lessons"; "Free members only" is removed.
- User-facing "Member"/"Members" copy in education pages, placeholders, home education section, terms/privacy/account text becomes "Mentee"/"Mentees" or "account holder" where natural. Do not rename generic code symbols such as `TeamMember`.
- Mentee registration does not grant access from the allowlist alone; users must complete email verification and hold a mentee session.
- General accounts can access all public lessons and account features. They cannot access mentee-gated content or APIs.

## Resend email templates

Templates live in `emails/auth/` as standalone HTML with inline CSS, plain-text fallbacks and Supabase Go-template variables where applicable. A shared visual system matches the site: dark navy surface, teal/blue accents, clear NZVEDAZ wordmark, single-column layout under 600px, no external images required, works in light/dark clients.

| Template | Purpose | Delivery |
|---|---|---|
| `verify-email.html` | Confirm signup | Supabase Auth "Confirm signup" template on both projects |
| `magic-link.html` | Passwordless login | Supabase Auth "Magic link" template on both projects |
| `reset-password.html` | Password reset | Supabase Auth "Reset password" template on both projects |
| `welcome.html` | Welcome mentee or general account after first verified login | Resend API from app, once per profile |

Details:

- Supabase templates use `{{ .ConfirmationURL }}` (or token/link variables supported by Supabase) and do not contain secrets.
- Resend SMTP setup is documented in `docs/auth-setup.md` or a setup section: host `smtp.resend.com`, port `465` (or `587`), username `resend`, password = API key, verified sender domain, set both projects' Auth URL and redirect allow-list.
- Welcome sender runs server-side after an authenticated verified user reaches `/dashboard` or callback. It checks `welcome_email_sent_at`, sends with Resend, then records timestamp. Missing API key/from address or a Resend error is logged without blocking login.
- Welcome copy differs by group: mentee thanks them for joining the Academy and points to lessons; general thanks them, points to public lessons, and includes a one-click unsubscribe/preferences link to `/account` if they opted in to promotional email.
- Promotional email is never sent in this feature. Consent lives on the general profile. `marketing_opt_in_at` is set when opting in and cleared when opting out.
- No credentials exist yet, so templates and sender code are unit-tested with mocked fetch; live delivery waits on credentials and DNS setup.

## Security and privacy

- Never expose service-role keys to client bundles. Public env names are limited to URL and anon key.
- Email addresses and names are never logged from signup errors or the import script in full.
- Auth errors are deliberately generic to prevent account enumeration.
- Safe redirect validation only allows same-origin relative paths beginning with a single `/`, not `//`, backslashes or protocol schemes.
- Password rules follow Supabase's configured minimum (at least 8 characters, confirm match, allow paste/password managers). Do not invent overly strict composition rules.
- Rate limiting is handled by Supabase Auth; UI does not leak whether limits hit for specific accounts beyond a retry-later message.
- Server actions re-check sessions; UI hiding is never the only authorization boundary.
- RLS is the final boundary on all tables. No table is readable by `anon`.
- Terms/privacy copy updated where it currently says accounts have not launched.

## Files touched (expected)

- Config: `.env.example`, `package.json` (add `@supabase/supabase-js`, `@supabase/ssr`, CSV parser if needed).
- Database: `database/migrations/*.sql`.
- Auth: `src/lib/auth/*`, `src/proxy.ts`.
- Email: `emails/auth/*`, `src/lib/email/resend.ts`, setup docs.
- Routes: `src/app/(site)/login/page.tsx`, `register/page.tsx`, `forgot-password/page.tsx`, `reset-password/page.tsx`, `auth/callback/route.ts`, `dashboard/page.tsx`, `account/page.tsx`.
- UI: `src/components/auth/*`, `src/components/layout/Header.tsx`, education components and copy.
- Scripts: `scripts/import-mentee-csv.mjs`.
- Tests: auth validation/session/actions/email tests, access gating tests, header tests, CSV import tests.

## Testing

- Unit (Vitest): group config/cookie names, safe redirect checks, zod validation, active-group precedence, access decision for guest/general/mentee, email rendering/escaping and sender no-key behavior, CSV parsing/normalization.
- Component: group toggle state, login/register forms, generic error mapping, header guest/member states, LessonGate variants, AccessBadge labels.
- Route/integration: callback rejects bad `next`, reset requires session, dashboard redirects guests, mentee lesson body is absent from HTML for guest/general users.
- Script: import validates headers, dedupes, rejects conflicting duplicates and upserts without leaking PII.
- Manual/deployment: apply both migrations, configure both Supabase projects with Resend SMTP and templates, import a small CSV, register/verify/login/reset/magic-link for each group, verify general cannot access mentee lesson, verify mentee can.

## Open prerequisites

- Supabase URLs, anon keys and service-role keys for both projects.
- Resend API key, verified sending domain and sender address.
- Real mentee CSV for import testing.
- Confirmation that "Welcome" is app-sent via Resend as designed (Supabase Auth has no native welcome template).

## Rollout

1. Create both Supabase projects and apply migrations.
2. Configure Resend SMTP and paste auth templates into each project's Auth email templates.
3. Import mentee CSV.
4. Deploy app with env vars; verify on a preview URL before enabling mentee registration publicly.
5. Keep existing gated lessons hidden until a mentee session is confirmed working in production.
