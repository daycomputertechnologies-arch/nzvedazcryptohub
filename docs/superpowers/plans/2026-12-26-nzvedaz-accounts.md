# NZVEDAZ Paid Mentee and Free General Accounts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add separate Mentee and General Supabase Auth projects, Mentees-only lesson gating, account and dashboard pages, a transactional welcome email, and a Mentee CSV allowlist importer without merging paid and free account data.

**Architecture:** Each account group owns a separate Supabase project URL, anon key, user pool, RLS policies, and cookie name. `src/lib/auth` exposes pure group, redirect, validation, session, and access helpers; thin server components, server actions, and route handlers call them. Mentee access requires a verified session in the Mentee project. The General project grants only `general_free`, and the Mentee project grants `academy_lifetime`. Welcome emails use Resend from a verified user-scoped client, never a service-role key.

**Tech Stack:** Next.js 16.5.3 App Router, React 19.3.1, strict TypeScript, Tailwind CSS 4.3.3, zod 4.6.7, Vitest 5.1.2, Testing Library, Playwright, Supabase JS and SSR, Resend, and `csv-parse`.

**Spec:** `docs/superpowers/specs/2026-12-26-nzvedaz-accounts-design.md`

**Status:** Plan only. Do not install dependencies, edit implementation files, run migrations, or commit until the owner approves this plan.

## Global Constraints

- Work only in `D:\NZVEDAZ CRYPTO HUB WEBPAGE\website`. Paths are case-sensitive.
- Preserve the existing uncommitted edits in `package.json`, `package-lock.json`, and `postcss.config.js`.
- Never expose `MENTEE_SUPABASE_SERVICE_ROLE_KEY` or `GENERAL_SUPABASE_SERVICE_ROLE_KEY` through `NEXT_PUBLIC_*`, browser code, or client components.
- Never use the service-role key in runtime application code. Only the local Mentee importer reads it.
- Read `process.env.NEXT_PUBLIC_MENTEE_SUPABASE_URL`, `process.env.NEXT_PUBLIC_MENTEE_SUPABASE_ANON_KEY`, `process.env.NEXT_PUBLIC_GENERAL_SUPABASE_URL`, `process.env.NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY`, and `process.env.NEXT_PUBLIC_SITE_URL` as literal property accesses so Next.js can inline browser values.
- Missing or malformed configuration makes that group unavailable. It must not break `next build` or unit tests.
- Use Supabase `getUser()` plus verified email for authorization. Never authorize from `getSession()` alone.
- Never query across the two Supabase projects. There is no shared account identifier across projects.
- Use `src/proxy.ts`; Next.js 16 does not use `middleware.ts`.
- `"use server"` modules export only async functions. Put constants, types, and state helpers in ordinary modules.
- Do not add comments unless existing file style requires them. Preserve existing comments in edited files.
- Keep guest Header markup and all existing Header tests passing.

## File Map

### Configuration and dependencies

- `package.json`, `package-lock.json`: add dependencies and `mentees:import`.
- `.env.example`: document public Supabase keys, server-only keys, site URL, Resend settings, and sender.
- `docs/auth-setup.md`: document project setup, migrations, redirect URLs, SMTP, templates, and importer use.
- `next.config.ts`: include welcome email templates in route traces.
- `vitest.config.ts`: include script and migration contract tests.

### Auth core

- `src/lib/auth/groups.ts`: group constants, public environment validation, cookie names, safe group parsing.
- `src/lib/auth/urls.ts`: safe `next` handling, callback URLs, group-aware auth links.
- `src/lib/auth/validation.ts`: zod form schemas.
- `src/lib/auth/action-state.ts`: serializable form state, codes, and copy.
- `src/lib/auth/server.ts`: cookie-bound Supabase server client.
- `src/lib/auth/client.ts`: browser Supabase client.
- `src/lib/auth/session.ts`: verified account loading and active-session selection.
- `src/lib/auth/access.ts`: pure lesson access decisions.
- `src/lib/auth/proxy.ts`: testable auth-cookie refresh proxy.
- `src/proxy.ts`: Next.js proxy export and matcher.
- `src/lib/auth/actions.ts`: registration, login, recovery, marketing, password update, and logout actions.
- `src/lib/auth/callback.ts`: callback result logic and cookie assembly.
- `src/app/auth/callback/route.ts`: callback route handler.

### Database

- `database/migrations/202612260001_shared_account_schema.sql`
- `database/migrations/202612260002_general_accounts.sql`
- `database/migrations/202612260003_mentee_accounts.sql`
- `database/accounts-migrations.test.ts`: static contract tests. Live SQL behavior still needs a real Supabase project.

### Email

- `emails/auth/verify-email.html`, `emails/auth/verify-email.txt`
- `emails/auth/magic-link.html`, `emails/auth/magic-link.txt`
- `emails/auth/reset-password.html`, `emails/auth/reset-password.txt`
- `emails/auth/welcome.html`, `emails/auth/welcome.txt`
- `src/lib/email/resend.ts`: welcome rendering and delivery.

### UI and routes

- `src/components/auth/AuthGroupToggle.tsx`
- `src/components/auth/AuthNotice.tsx`
- `src/components/auth/LoginForm.tsx`
- `src/components/auth/RegisterForm.tsx`
- `src/components/auth/ForgotPasswordForm.tsx`
- `src/components/auth/ResetPasswordForm.tsx`
- `src/components/auth/MarketingPreferenceForm.tsx`
- `src/app/(site)/login/page.tsx`
- `src/app/(site)/register/page.tsx`
- `src/app/(site)/forgot-password/page.tsx`
- `src/app/(site)/reset-password/page.tsx`
- `src/app/(site)/dashboard/page.tsx`
- `src/app/(site)/account/page.tsx`
- `src/components/layout/Header.tsx`, `src/components/layout/Header.test.tsx`
- `src/app/(site)/layout.tsx`
- `src/components/education/LessonGate.tsx`, `src/components/education/LessonGate.test.tsx`
- `src/components/education/AccessBadge.tsx`, `src/components/education/AccessBadge.test.tsx`
- `src/app/(site)/learn/[course]/[lesson]/page.tsx`
- `src/app/(site)/learn/[course]/page.tsx`
- `src/components/home/EducationSection.tsx`, `src/components/home/EducationSection.test.tsx`
- `src/app/(site)/education/page.tsx`, `src/app/(site)/learn/page.tsx`
- `src/content/placeholders.ts`
- `src/app/(site)/terms/page.tsx`, `src/app/(site)/privacy/page.tsx`
- `scripts/import-mentee-csv.mjs`, `scripts/import-mentee-csv.test.mjs`

---

## Task 1: Install dependencies and configure builds and tests

**Files:**
- Modify: `package.json`, `package-lock.json`, `.env.example`, `next.config.ts`, `vitest.config.ts`
- Create: `docs/auth-setup.md`

- [ ] **Step 1: Preserve and review current uncommitted files**

Run:

```powershell
git status --short
git diff -- package.json package-lock.json postcss.config.js
```

Keep `postcss.config.js` unchanged. Do not discard existing package edits.

- [ ] **Step 2: Install the required runtime dependencies**

Run:

```powershell
npm install @supabase/ssr@0.12.7 @supabase/supabase-js@2.121.0 resend@6.51.2 csv-parse@7.0.3
```

Add this script to `package.json`:

```json
"mentees:import": "node scripts/import-mentee-csv.mjs"
```

- [ ] **Step 3: Extend Vitest discovery**

Update `vitest.config.ts` so `include` contains:

```ts
[
  "src/**/*.test.{ts,tsx}",
  "database/**/*.test.ts",
  "scripts/**/*.test.mjs",
]
```

Keep the existing `@` alias, jsdom environment, setup file, and React plugin.

- [ ] **Step 4: Add build-time email template tracing**

In `next.config.ts`, add a top-level config property:

```ts
outputFileTracingIncludes: {
  "/*": ["./emails/auth/*.html"],
},
```

Keep existing `images.remotePatterns` and Turbopack configuration.

- [ ] **Step 5: Document environment variables**

Append empty-value entries to `.env.example`:

```dotenv
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_MENTEE_SUPABASE_URL=
NEXT_PUBLIC_MENTEE_SUPABASE_ANON_KEY=
NEXT_PUBLIC_GENERAL_SUPABASE_URL=
NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY=
MENTEE_SUPABASE_SERVICE_ROLE_KEY=
GENERAL_SUPABASE_SERVICE_ROLE_KEY=
RESEND_API_KEY=
AUTH_EMAIL_FROM=
```

Add comments that both service-role keys are for local provisioning/import only, and that Resend SMTP fallback uses host `smtp.resend.com`, port `465` or `587`, username `resend`, and the API key as password.

Create `docs/auth-setup.md` as the operator checklist. Document:
- Which environment variable belongs to which Supabase project, which two variables are browser-safe, and which three keys must never use a `NEXT_PUBLIC_*` name or appear in client code.
- Why each account group needs its own Supabase project, user pool, URL, anon key, RLS policies, and cookie name (`nzvedaz-general-auth` and `nzvedaz-mentee-auth`).
- The project URL and callback URL configuration, including the shared `/auth/callback` route for both groups.
- The four Supabase email template files, their purpose, expiry settings, and the exact `{{ .ConfirmationURL }}` variable required for the verification, magic-link, and reset-password templates.
- Resend sender verification, `RESEND_API_KEY`, `AUTH_EMAIL_FROM`, and SMTP fallback host `smtp.resend.com`, ports `465`/`587`, username `resend`, and API key as password.
- How to run `npm run mentees:import` with the chosen CSV path or stdin, and that the script reads only the Mentee project service-role key.

- [ ] **Step 6: Verify setup**

Run:

```powershell
npm test
npm run typecheck
```

Expected: existing tests pass and typecheck passes.

- [ ] **Step 7: Commit setup**

```powershell
git add package.json package-lock.json .env.example next.config.ts vitest.config.ts docs/auth-setup.md
git commit -m "chore: add account and email dependencies"
```

## Task 2: Rename lesson access from member to mentee

**Files:**
- Modify: `src/content/learn/types.ts`
- Modify: all eight files in `src/content/learn/courses/*.ts`
- Modify: `src/components/education/AccessBadge.tsx`
- Create: `src/components/education/AccessBadge.test.tsx`
- Modify: `src/content/learn/index.test.ts`

- [ ] **Step 1: Write failing expectations**

Add to `src/content/learn/index.test.ts`:

```ts
it("marks advanced lessons as mentee-only", () => {
  for (const course of learnCourses) {
    const restricted = course.lessons.filter((lesson) => lesson.access === "mentee");
    expect(restricted.length).toBeGreaterThanOrEqual(1);
  }
});
```

Add an `AccessBadge` test that renders `access="mentee"` and expects text `Mentees only`, then renders `access="public"` and expects `Free`.

- [ ] **Step 2: Run the focused tests and confirm failure**

```powershell
npm test -- src/content/learn/index.test.ts src/components/education/AccessBadge.test.tsx
```

Expected: TypeScript/runtime assertions fail because `LessonAccess` still uses `"member"` and the badge says `Members`.

- [ ] **Step 3: Rename the access value and label**

Change:

```ts
export type LessonAccess = "public" | "mentee";
```

Replace `access: "member"` with `access: "mentee"` in every file under `src/content/learn/courses/`.

Update `AccessBadge.tsx` to treat only `"mentee"` as restricted and render `Mentees only`. Keep `Free` for public lessons.

- [ ] **Step 4: Verify**

```powershell
npm test -- src/content/learn/index.test.ts src/components/education/AccessBadge.test.tsx
npm run typecheck
```

Expected: pass. Search `src/content/learn` and `src/components/education` for the old string `"member"` and remove remaining access-value uses. Do not rename `TeamMember` or unrelated domain names.

- [ ] **Step 5: Commit**

```powershell
git add src/content/learn src/components/education/AccessBadge.tsx src/components/education/AccessBadge.test.tsx
git commit -m "refactor: rename member lesson access to mentee"
```

## Task 3: Add public group configuration and cookie rules

**Files:**
- Create: `src/lib/auth/groups.ts`
- Create: `src/lib/auth/groups.test.ts`

**Interfaces:**

```ts
export const AUTH_GROUPS = ["general", "mentee"] as const;
export type AccountGroup = (typeof AUTH_GROUPS)[number];
export type PublicAuthConfig = {
  group: AccountGroup;
  url: string;
  anonKey: string;
  siteUrl: string;
};
export const AUTH_COOKIE_NAMES: Record<AccountGroup, string>;
export function parseAccountGroup(value: unknown): AccountGroup | null;
export function resolveDefaultGroup(value: unknown): AccountGroup;
export function getAuthGroupConfig(group: AccountGroup): PublicAuthConfig | null;
export function getConfiguredGroups(): Record<AccountGroup, PublicAuthConfig | null>;
export function isAuthCookieName(name: string, group: AccountGroup): boolean;
export function recoveryCookieName(group: AccountGroup): string;
```

- [ ] **Step 1: Write failing tests**

Use `vi.stubEnv` and `vi.unstubAllEnvs()` to cover:

- `general` and `mentee` are the only valid groups.
- Missing values return `null`; do not throw.
- Values are trimmed; empty values are unavailable.
- URLs must parse as `http:` or `https:`, have no credentials, query, or hash, and drop trailing slashes.
- `NEXT_PUBLIC_SITE_URL` uses the same URL rules and is required for every configured group.
- Default resolution treats missing or invalid values as `general`; strict parsing returns `null`.
- Cookie names are `nzvedaz-general-auth` and `nzvedaz-mentee-auth`.
- Cookie matching accepts the base name and `${base}.<suffix>` only. It rejects other prefixes and suffix-less lookalikes.
- Recovery cookie names are `nzvedaz-recovery-general` and `nzvedaz-recovery-mentee`.

- [ ] **Step 2: Run the tests and confirm failure**

```powershell
npm test -- src/lib/auth/groups.test.ts
```

Expected: module not found.

- [ ] **Step 3: Implement `groups.ts`**

Read the six environment properties named in Global Constraints through literal property accesses.

Define the cookie names. Implement the URL validator so `new URL` parsing plus protocol, credential, search, and hash checks gate availability. Preserve a validated site path prefix and remove trailing slashes. Keep the public module free of service-role environment reads.

Export `isAuthConfigured(group)` if it keeps consumers simpler, implemented as `getAuthGroupConfig(group) !== null`.

- [ ] **Step 4: Verify and commit**

```powershell
npm test -- src/lib/auth/groups.test.ts
npm run typecheck
git add src/lib/auth/groups.ts src/lib/auth/groups.test.ts
git commit -m "feat: configure separate account groups"
```

## Task 4: Add safe redirects, validation, and auth action state

**Files:**
- Create: `src/lib/auth/urls.ts`
- Create: `src/lib/auth/urls.test.ts`
- Create: `src/lib/auth/validation.ts`
- Create: `src/lib/auth/validation.test.ts`
- Create: `src/lib/auth/action-state.ts`
- Create: `src/lib/auth/action-state.test.ts`

**Interfaces:**

```ts
export function resolveSafeNextPath(value: unknown): string;
export function buildCallbackUrl(siteUrl: string, group: AccountGroup, next?: string): string;
export function buildAuthPageHref(
  path: "/login" | "/register" | "/forgot-password" | "/reset-password",
  options?: { group?: AccountGroup; next?: string; error?: AuthActionCode; reset?: "success" },
): string;

export type AuthIntent = "password" | "magic-link" | "resend-verification";
export const emailSchema: z.ZodType<string>;
export const passwordSchema: z.ZodType<string>;
export const fullNameSchema: z.ZodType<string>;
export const loginFormSchema: z.ZodType<{
  email: string;
  password?: string;
  intent: AuthIntent;
  group: AccountGroup;
  next?: string;
}>;
export const registerFormSchema: z.ZodType<...>;
export const passwordUpdateFormSchema: z.ZodType<...>;
export const forgotPasswordFormSchema: z.ZodType<...>;
export function normalizeEmail(value: string): string;
export function normalizeFullName(value: string): string;
export function parseOptIn(value: unknown): boolean;

export type AuthActionCode =
  | "check-email"
  | "magic-link-sent"
  | "reset-email-sent"
  | "verification-email-sent"
  | "password-updated"
  | "invalid-input"
  | "invalid-recovery"
  | "invalid-credentials"
  | "email-unverified"
  | "unavailable"
  | "callback-failed"
  | "invalid-group";
export type AuthActionState = {
  status: "idle" | "error" | "success";
  code?: AuthActionCode;
  message?: string;
  fieldErrors?: Partial<Record<"email" | "password" | "confirmPassword" | "fullName", string>>;
  group: AccountGroup;
  next?: string;
  email?: string;
};
export type MarketingActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  marketingOptIn?: boolean;
};
```

- [ ] **Step 1: Write failing URL tests**

Cover at least:

- Missing, empty, non-string, whitespace-only, and over-2048-character values resolve to `/dashboard`.
- Same-origin paths with query and hash survive.
- `https://evil.test`, `//evil.test`, `/\evil.test`, `\\evil.test`, control characters, malformed percent escapes, and encoded slash/backslash variants fall back to `/dashboard`.
- Normalize by resolving against `https://nzvedaz.invalid`; require the same origin and a final path beginning with one `/`.
- `buildCallbackUrl` produces `/auth/callback?group=<group>&next=<encoded safe next>` and preserves a configured site path prefix.
- Auth page links preserve only the expected query parameters and never accept an external `next`.
- `/reset-password` remains accepted as a safe next for recovery.

- [ ] **Step 2: Write failing validation and state tests**

Validation:

- Emails trim and lowercase; invalid emails fail.
- Passwords are 8 through 72 characters.
- Names trim and collapse internal whitespace before validating 2 through 100 characters.
- Registration requires matching passwords and valid group.
- Login intent accepts only `password`, `magic-link`, or `resend-verification`. Password intent requires an 8 through 72 character password; magic-link and resend-verification intents accept the same login payload without a password. Unknown intents fail validation.
- Missing or unrecognized marketing values are `false`; accepted true/false strings produce booleans.

Action state:

- Known codes return copy that matches the spec exactly:
  - `invalid-credentials`: `We could not log you in. Check your email and password. You can also request a magic link or reset your password.`
  - `magic-link-sent`: `If that account exists, a magic link is on its way.`
  - `verification-email-sent`: `If that account needs verification, a new verification link is on its way.`
  - `reset-email-sent`: `If that account exists, a reset link is on its way.`
  - `unavailable`: `Accounts are not available yet. Please try again shortly.`
  - Mentee registration failure copy: `We could not create that account. Check your entry details, or create a General account.`
- Unknown codes never render raw provider text.
- Field errors remain attached to the right fields.
- Initial states contain no field errors.

- [ ] **Step 3: Run focused tests and confirm failure**

```powershell
npm test -- src/lib/auth/urls.test.ts src/lib/auth/validation.test.ts src/lib/auth/action-state.test.ts
```

Expected: modules not found.

- [ ] **Step 4: Implement the three modules**

Use zod in `validation.ts`. Do not import `"use server"` here. Model login submission with the explicit `intent` value so the same form can request password sign-in, a magic link, or another verification email. Validate password presence and length only for the `password` intent, and reject intents outside the declared union.

In `action-state.ts`, map each known code to its exact copy listed in Step 2, including the neutral magic-link, verification-resend, reset, and unavailable responses and the generic password-login failure. Include the exact Mentee registration failure copy from the spec only if its intended code is mapped. Use neutral copy so submitted email addresses and account existence are never exposed in shared status text. Keep submitted email in state only for refilling the user's own form.

- [ ] **Step 5: Verify and commit**

```powershell
npm test -- src/lib/auth/urls.test.ts src/lib/auth/validation.test.ts src/lib/auth/action-state.test.ts
npm run typecheck
git add src/lib/auth/urls.ts src/lib/auth/urls.test.ts src/lib/auth/validation.ts src/lib/auth/validation.test.ts src/lib/auth/action-state.ts src/lib/auth/action-state.test.ts
git commit -m "feat: validate account input and redirects"
```

## Task 5: Create the three database migrations

**Files:**
- Create: `database/migrations/202612260001_shared_account_schema.sql`
- Create: `database/migrations/202612260002_general_accounts.sql`
- Create: `database/migrations/202612260003_mentee_accounts.sql`
- Create: `database/accounts-migrations.test.ts`

**Blocked verification:** No Supabase project credentials are available. Do not run these migrations against a live project. The test file checks static contract tokens and is not proof of SQL execution or policy behavior.

- [ ] **Step 1: Write failing migration contract tests**

Read all three SQL files and assert the presence of:

- `profiles`, `entitlements`, `course_progress`, `bookmarks`, `quiz_attempts`, and `announcements`.
- Products `academy_lifetime` and `general_free`.
- A unique `(user_id, product)` entitlement constraint.
- `security definer` and `set search_path = ''` on every RPC.
- Revocation from `public` and `anon`, with explicit role grants.
- The exact marker `MENTEE_SIGNUP_NOT_ELIGIBLE`.
- `welcome_email_sent_at is null` in `mark_welcome_email_sent`, and no service-role grant.
- `claimed_at` in the Mentee allowlist grant.
- RLS enabled on user tables and the allowlist.
- Authenticated direct profile updates are `full_name` only. Protected profile columns and entitlements have no client write grant.
- `marketing_opt_in_at` is set at signup only for an explicit opt-in and otherwise stays null; `set_own_marketing_preference` preserves the first non-null timestamp when opting in again and clears it on opt-out.
- Both trigger helpers use `security definer`, `set search_path = ''`, and explicit schema-qualified references, with default execute revoked and no client execute grant.
- General signup inserts only `general_free`; no paid-product placeholder or imaginary product copy remains.
- Mentee provisioning sets `claimed_at = coalesce(claimed_at, now())` and never resets an existing claim timestamp.
- No `grant all` or direct insert/update/delete policy on `profiles` or `entitlements`.

- [ ] **Step 2: Run the contract test and confirm failure**

```powershell
npm test -- database/accounts-migrations.test.ts
```

Expected: migration files absent.

- [ ] **Step 3: Write `202612260001_shared_account_schema.sql`**

Create:

- `profiles`: UUID primary key referencing `auth.users(id) on delete cascade`; `full_name`, `email`, `marketing_opt_in` default false, `marketing_opt_in_at`, `welcome_email_sent_at`, `created_at`, `updated_at`.
- `entitlements`: UUID id, cascading `user_id`, `product`, `source`, `granted_at`, nullable `revoked_at`, unique `(user_id, product)`.
- `course_progress`, `bookmarks`, and `quiz_attempts` with user foreign keys and row-level uniqueness appropriate to each item. All reference only the current project's auth users.
- `announcements`: UUID id, title, body, nullable `published_at`, created timestamp.
- A trigger function that maintains `updated_at`.
- User-scoped RLS policies that read or write only rows whose `user_id = auth.uid()`.
- Public authenticated read access for published announcements only.
- Profiles and entitlements are provisioned by triggers, not client writes. Authenticated clients may only `select` their own profile row and directly `update(full_name)`. There is no direct client insert, delete, or update path for profile email, marketing preference/timestamp, welcome timestamp, or entitlements. RLS alone cannot restrict columns; pair row policies with column-scoped grants so no `grant update` reaches those protected columns.
- Security-definer functions `mark_welcome_email_sent()` and `set_own_marketing_preference(p_opt_in boolean)` using `auth.uid()`, `set search_path = ''`, explicit schema-qualified object names, revoked default execute, and granted only to `authenticated`.
- `mark_welcome_email_sent()` changes the row only when `welcome_email_sent_at is null` and returns whether a row changed.
- `set_own_marketing_preference` changes only the caller's own profile in one statement. When opting in it preserves an existing non-null `marketing_opt_in_at` and sets the current timestamp only when it is null. When opting out it clears `marketing_opt_in_at` to null. Never let clients set either field directly.

- [ ] **Step 4: Write `202612260002_general_accounts.sql`**

Create a trigger handler for new `auth.users` rows in the General project. It must:

- Insert a profile with the sanitized metadata full name, falling back to the email local part only when metadata has no name.
- Store trimmed lowercase email.
- Copy only supported marketing preference metadata. Set `marketing_opt_in_at` to the current timestamp only when that metadata explicitly opts in; otherwise leave it null and keep `marketing_opt_in` false.
- Insert only `general_free`. General accounts never receive paid or Mentee products.
- Reject the transaction if profile creation fails rather than allowing an unprofiled account.

Use an `after insert` trigger so a raised profile error fails account creation atomically. Define trigger helpers with `security definer`, `set search_path = ''`, explicit schema-qualified names, revoked default execute, and no client execute grant. Keep `set_own_marketing_preference` as the only authenticated route for changing marketing preference.

- [ ] **Step 5: Write `202612260003_mentee_accounts.sql`**

Create:

- `mentee_allowlist` keyed by normalized email with exact normalized full name and nullable `claimed_at`.
- Enable RLS with no client policies or grants. Only trusted local provisioning using the service-role key may maintain allowlist rows.
- A `before insert` guard on `auth.users` that normalizes incoming email and full name and raises `MENTEE_SIGNUP_NOT_ELIGIBLE` unless both match a row.
- An `after insert` provisioning function that creates the verified-profile row from the allowlist name, grants `academy_lifetime` with source `mentee_allowlist`, and sets `claimed_at = coalesce(claimed_at, now())` so an existing first-claimed timestamp is never overwritten. Remove no allowlist row, so sequential attempts for the same allowlisted email (including account deletion and re-registration) remain accepted.
- Define trigger helpers with `security definer`, `set search_path = ''`, explicit schema-qualified names, revoked default execute, and no client execute grant. Do not make profile/entitlement creation fail on one of those inserts while allowing the auth user to remain; raise so account creation is atomic.

- [ ] **Step 6: Run static checks and commit**

```powershell
npm test -- database/accounts-migrations.test.ts
npm run typecheck
git add database
git commit -m "feat: define separate account schemas"
```

## Task 6: Add Supabase clients, verified sessions, and lesson access

**Files:**
- Create: `src/lib/auth/client.ts`
- Create: `src/lib/auth/server.ts`
- Create: `src/lib/auth/session.ts`
- Create: `src/lib/auth/session.test.ts`
- Create: `src/lib/auth/access.ts`
- Create: `src/lib/auth/access.test.ts`

**Interfaces:**

```ts
export function createBrowserSupabaseClient(group: AccountGroup): SupabaseClient;

export type SupabaseCookieStore = {
  getAll(): Array<{ name: string; value: string }>;
  setAll(cookies: Array<{ name: string; value: string; options?: CookieOptions }>): void;
};
export function createServerSupabaseClient(
  group: AccountGroup,
  store?: SupabaseCookieStore,
): Promise<SupabaseClient>;

export type VerifiedAccount = {
  group: AccountGroup;
  userId: string;
  email: string;
  fullName: string;
  marketingOptIn: boolean;
  welcomeEmailSentAt: string | null;
};
export function getVerifiedAccount(client: SupabaseClient, group: AccountGroup): Promise<VerifiedAccount | null>;
export function loadVerifiedAccount(group: AccountGroup): Promise<VerifiedAccount | null>;
export type AccountSessions = { general: VerifiedAccount | null; mentee: VerifiedAccount | null };
export function selectActiveAccount(sessions: AccountSessions): VerifiedAccount | null;
export function loadAccountSessions(): Promise<AccountSessions>;

export type LessonGateVariant = "guest" | "general" | "unavailable";
export function resolveLessonAccess(
  access: LessonAccess,
  sessions: AccountSessions,
  authConfigured: boolean,
): "allow" | LessonGateVariant;
```

- [ ] **Step 1: Write failing session tests**

Mock Supabase clients and cover:

- Missing configuration never creates a client and resolves to no account.
- `getUser()` errors, missing users, missing email, and unverified users return `null`.
- Verification accepts `email_confirmed_at` or legacy `confirmed_at`.
- The profile query selects only the current user ID and reads `full_name`, `marketing_opt_in`, `welcome_email_sent_at`.
- Profile full name wins over metadata; metadata is the fallback; email local part is the final fallback.
- General and Mentee loaded together prefer Mentee as active.
- A lone verified General account is active when Mentee is absent.
- One project failure does not discard the other project's valid session.

- [ ] **Step 2: Write failing access tests**

Cover:

- Public lessons always return `allow`.
- Mentee lessons allow a verified Mentee, including when both groups are signed in.
- Guests receive `guest`; no auth configuration returns `unavailable`.
- A verified General-only user receives `general`.
- A stale cookie without a verified account receives `guest`.

- [ ] **Step 3: Run tests and confirm failure**

```powershell
npm test -- src/lib/auth/session.test.ts src/lib/auth/access.test.ts
```

Expected: modules not found.

- [ ] **Step 4: Implement clients**

`client.ts` uses `createBrowserClient` from `@supabase/ssr` with the validated public config and `cookieOptions: { name: AUTH_COOKIE_NAMES[group] }`.

`server.ts` uses `createServerClient` from `@supabase/ssr`. When no store is supplied, adapt Next `cookies()` reads and writes. Catch known Server Component cookie-write failures only; do not hide read failures. When an explicit request-bound store is supplied, let it collect writes for the caller to apply to the final response.

Use a literal exported type or the package's exported cookie option type. Do not wrap the Supabase client in a broad custom abstraction.

- [ ] **Step 5: Implement session and access logic**

Wrap per-request loaders with React `cache()`. Keep pure helpers exported for tests. Query only `profiles`; do not join another project. When a profile lookup errors, fail closed for that group. When no profile row exists, use metadata/email fallbacks only after a verified user is established.

Keep `access.ts` free of React and Supabase calls.

- [ ] **Step 6: Verify and commit**

```powershell
npm test -- src/lib/auth/session.test.ts src/lib/auth/access.test.ts
npm run typecheck
git add src/lib/auth/client.ts src/lib/auth/server.ts src/lib/auth/session.ts src/lib/auth/session.test.ts src/lib/auth/access.ts src/lib/auth/access.test.ts
git commit -m "feat: load verified account sessions"
```

## Task 7: Refresh both auth cookie groups in the proxy

**Files:**
- Create: `src/lib/auth/proxy.ts`
- Create: `src/lib/auth/proxy.test.ts`
- Create: `src/proxy.ts`

**Interfaces:**

```ts
export type CollectedCookie = { name: string; value: string; options?: CookieOptions };
export function createAuthProxy(deps?: {
  createClient?: typeof createServerClient;
}): (request: NextRequest) => Promise<NextResponse>;
```

- [ ] **Step 1: Write failing proxy tests**

Use mocked Supabase clients and testable `NextRequest` objects. Cover:

- Requests with no auth cookies return `NextResponse.next()` without creating Supabase clients.
- A General cookie creates only the General client.
- A Mentee cookie creates only the Mentee client.
- Both groups present create both clients and clear/set only their own cookie names.
- One group's `getUser()` failure does not stop the other group's cookie refresh.
- Cookie writes from every client are preserved and applied together to the final request and response.
- Chunked cookies matching the base prefix are cleared.
- A matched asset path is excluded by the matcher. App routes remain matched.

- [ ] **Step 2: Run tests and confirm failure**

```powershell
npm test -- src/lib/auth/proxy.test.ts
```

Expected: module not found.

- [ ] **Step 3: Implement the proxy**

In `createAuthProxy`, identify configured groups whose base or chunked cookies are present. Create clients with request cookies and a collecting `setAll`. Call `getUser()` for each eligible group, catching errors independently. Apply all collected request cookie updates before producing one `NextResponse.next({ request })`, then attach the collected response cookies.

Do not redirect on failed `getUser()` in the proxy. Page, action, and callback checks still decide access.

- [ ] **Step 4: Export the Next.js proxy and matcher**

`src/proxy.ts` must export `proxy` as the default or named Next.js 16 convention required by the installed docs, using the helper above.

Use a matcher that excludes `_next/static`, `_next/image`, favicon, and static image, font, and icon extensions. Keep `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/dashboard`, `/account`, and Learn routes matched.

Read `node_modules/next/dist/docs` for the installed proxy convention before writing `src/proxy.ts`.

- [ ] **Step 5: Verify and commit**

```powershell
npm test -- src/lib/auth/proxy.test.ts src/lib/auth/groups.test.ts
npm run typecheck
npm run build
git add src/lib/auth/proxy.ts src/lib/auth/proxy.test.ts src/proxy.ts
git commit -m "feat: refresh separate account sessions"
```

Expected: build succeeds without Supabase environment variables.

## Task 8: Add email templates and welcome delivery

**Files:**
- Create: `emails/auth/verify-email.html`, `emails/auth/verify-email.txt`
- Create: `emails/auth/magic-link.html`, `emails/auth/magic-link.txt`
- Create: `emails/auth/reset-password.html`, `emails/auth/reset-password.txt`
- Create: `emails/auth/welcome.html`, `emails/auth/welcome.txt`
- Create: `src/lib/email/resend.ts`
- Create: `src/lib/email/resend.test.ts`

**Interfaces:**

```ts
export type WelcomeEmailInput = {
  fullName: string;
  accountGroup: AccountGroup;
  siteUrl: string;
  marketingOptIn: boolean;
  manageMarketingUrl: string;
  dashboardUrl: string;
};
export type WelcomeEmailContent = { html: string; text: string; subject: string };
export type WelcomeRecipient = { email: string; fullName: string };
export function renderWelcomeEmail(input: WelcomeEmailInput, rootDir?: string): WelcomeEmailContent;
export function escapeHtml(value: string): string;
export type WelcomeSendResult =
  | "sent"
  | "already-sent"
  | "unavailable"
  | "skipped-after-failure"
  | "failed";
export async function sendWelcomeEmailIfNeeded(
  account: VerifiedAccount,
  client: SupabaseClient,
): Promise<WelcomeSendResult>;
```

- [ ] **Step 1: Write failing renderer tests**

Cover:

- Welcome rendering uses the real HTML and text templates.
- Names containing `&`, `<`, `>`, quotes, and apostrophes are escaped in HTML.
- URLs and account labels replace every declared placeholder; no `{{...}}` remains.
- Replacement is single-pass: replacement values containing `{{...}}` are inserted literally and are never expanded again.
- Mentee and General copy differs appropriately.
- Template output stays under 600 px wide, uses inline styles, has no remote images, and contains matching HTML and plain-text links.
- The text renderer strips tags and does not include raw HTML.

- [ ] **Step 2: Write failing sender tests**

Mock Resend and Supabase. Cover:

- Missing Resend config or sender returns `unavailable` without calling Resend or the RPC, and logs a generic warning without email or name.
- A non-null `welcome_email_sent_at` skips sending.
- Provider success is followed by `mark_welcome_email_sent`.
- The provider receives idempotency key `welcome-${account.group}-${account.userId}`.
- Provider failure does not mark a row sent.
- RPC failure returns a failure status after a provider send and leaves retry possible.
- Sender/logging never includes the recipient email or full name.
- The sender reads the user-scoped profile and never constructs a service-role client.

- [ ] **Step 3: Run focused tests and confirm failure**

```powershell
npm test -- src/lib/email/resend.test.ts
```

Expected: modules and templates absent.

- [ ] **Step 4: Create the templates**

Use shared visual language with the existing dark navy, teal, and blue site. Keep all required Supabase templates usable from the dashboard:

- Verification: `{{ .ConfirmationURL }}` and expiry guidance.
- Magic link: `{{ .ConfirmationURL }}` and single-use guidance.
- Reset password: `{{ .ConfirmationURL }}` and expiry guidance.

Greet without claiming an account exists beyond the recipient's own message. Include support contact `enquiries@nzvedazcryptohub.io`.

The welcome template includes account type, dashboard link, account/preferences link, and support contact. Define simple named placeholders that are easy to escape and replace, such as `{{full_name}}`, `{{account_group}}`, `{{dashboard_url}}`, `{{account_url}}`, and `{{preference_copy}}`.

- [ ] **Step 5: Implement renderer and sender**

Read templates relative to `rootDir ?? process.cwd()`. Escape user-controlled values before replacement. Build `dashboardUrl` and account URL from the validated site URL, not from request headers. Replace only the declared named placeholders in one pass; do not rescan replacement values, so literal `{{...}}` text in inserted values is not expanded.

Read `RESEND_API_KEY` and `AUTH_EMAIL_FROM` on the server only. Use the official Resend client with `idempotencyKey`. After a confirmed provider success, invoke `rpc("mark_welcome_email_sent")`. Never throw into a login or page flow; return a status and log only generic identifiers such as group and failure stage.

- [ ] **Step 6: Verify and commit**

```powershell
npm test -- src/lib/email/resend.test.ts
npm run typecheck
git add emails src/lib/email/resend.ts src/lib/email/resend.test.ts
git commit -m "feat: add account email templates and welcome delivery"
```

## Task 9: Implement account server actions

**Files:**
- Create: `src/lib/auth/actions.ts`
- Create: `src/lib/auth/actions.test.ts`

**Action signatures:**

```ts
export async function registerAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState>;
export async function loginAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState>;
export async function requestPasswordResetAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState>;
export async function updatePasswordAction(prevState: AuthActionState, formData: FormData): Promise<AuthActionState>;
export async function updateMarketingPreferenceAction(
  prevState: MarketingActionState,
  formData: FormData,
): Promise<MarketingActionState>;
export async function logoutAction(): Promise<void>;
```

Only these async functions and any other action functions may be exported from this `"use server"` module.

- [ ] **Step 1: Write failing action tests**

Mock server clients, redirect, revalidation, and welcome delivery. Cover:

Registration:

- Invalid fields return field errors without a Supabase call.
- The selected group's client is used.
- Email redirect points to `/auth/callback?group=<group>&next=/dashboard` unless a safe next was provided.
- General signup metadata includes normalized full name, group intent, and parsed marketing preference.
- Mentee signup metadata omits marketing fields.
- Success returns `check-email`, not an authenticated session.

Login:

- Password sign-in uses the selected group's client.
- Unverified users are locally signed out and receive verification guidance.
- External, malformed, and `/reset-password` next values never become post-login destinations without recovery proof; use `/dashboard`.
- Successful password login redirects to a safe next path and invokes best-effort welcome delivery.
- Failed password login stays generic and offers reset and magic-link routes in copy.

Magic link and resend:

- `signInWithOtp` uses `shouldCreateUser: false` and the correct callback URL.
- Verification resend uses `resend({ type: "signup" })`.
- Accepted and unrecognized-account outcomes return the same neutral success response.
- Provider/network failures return a generic error, never provider text.

Forgot password:

- Uses `resetPasswordForEmail` with callback next set to `/reset-password?group=<group>`.
- Success and unknown-email outcomes both return `reset-email-sent`.
- No password or account existence detail leaks.

Password update:

- Requires a verified selected-group session and matching recovery cookie.
- Invalid, expired, missing, or other-user markers return `invalid-recovery` and never sign out the user.
- Invalid password fields do not call `updateUser`.
- Success updates the password, clears only that group's recovery marker and auth cookies, signs out that group's client locally, and redirects to `/login?group=<group>&reset=success`.
- A General account can update its password while Mentee is the preferred active account if the General marker and session are valid.

Marketing:

- Requires a verified General account even if Mentee is active.
- Calls `set_own_marketing_preference` on the General client only.
- Does not call it for Mentee-only users.
- Revalidates `/account` after success.

Logout:

- Locally signs out every configured group independently even if one fails.
- Clears base and chunked cookies for both groups, including when Supabase is not configured.
- Redirects to `/`.

- [ ] **Step 2: Run tests and confirm failure**

```powershell
npm test -- src/lib/auth/actions.test.ts
```

Expected: module not found.

- [ ] **Step 3: Implement actions**

Parse `FormData` with the zod helpers. Use `redirect()` only outside caught Supabase logic so Next's redirect error is not swallowed.

Use the same non-enumerating success response for magic link, verification resend, and forgot password whether or not an account exists. Do not log email addresses or passwords.

For recovery marker access in tests, import the marker helpers from `src/lib/auth/recovery.ts` if split out, or export no non-actions from the `"use server"` module.

- [ ] **Step 4: Verify and commit**

```powershell
npm test -- src/lib/auth/actions.test.ts src/lib/auth/validation.test.ts
npm run typecheck
git add src/lib/auth/actions.ts src/lib/auth/actions.test.ts
git commit -m "feat: add account authentication actions"
```

## Task 10: Add recovery markers and the auth callback route

**Files:**
- Create: `src/lib/auth/recovery.ts`
- Create: `src/lib/auth/recovery.test.ts`
- Create: `src/lib/auth/callback.ts`
- Create: `src/lib/auth/callback.test.ts`
- Create: `src/app/auth/callback/route.ts`

**Interfaces:**

```ts
export const RECOVERY_MARKER_TTL_SECONDS = 900;
export function createRecoveryMarker(userId: string, now?: number): string;
export function isRecoveryMarkerValid(value: string | undefined, expectedUserId: string, now?: number): boolean;

export type AuthCookieNamesByGroup = Record<AccountGroup, { base: string; chunks: string[] }>;
export type AuthCallbackDeps = {
  authCookieNames: AuthCookieNamesByGroup;
  collectCookieWrites: () => CollectedCookie[];
  clearAuthCookies: (group: AccountGroup) => void;
  signOutGroup: (group: AccountGroup) => void;
};
export type CallbackOutcome =
  | { kind: "redirect"; location: string; setCookies: CollectedCookie[]; clearedCookieNames: string[] }
  | { kind: "error"; location: string };
export async function handleAuthCallback(input: {
  code: string | null;
  group: string | null;
  next: string | null;
  exchangeCode: (code: string) => Promise<{ error: unknown | null }>;
  loadUser: () => Promise<VerifiedAccount | null>;
  sendWelcome: (account: VerifiedAccount) => Promise<unknown>;
  deps: AuthCallbackDeps;
}): Promise<CallbackOutcome>;
```

- [ ] **Step 1: Write failing recovery tests**

Use Vitest fake timers or explicit timestamps. Cover:

- Marker format `${userId}:${expiresAt}` contains no ambiguous separator in the UUID.
- A marker is valid only for the exact expected user and before expiry.
- Missing, malformed, non-numeric, expired, future-beyond-TTL, and other-user markers fail.
- TTL is 900 seconds.

- [ ] **Step 2: Write failing callback tests**

Cover:

- Missing code redirects to group-safe login with `error=callback-failed`.
- Missing group defaults to General. An invalid explicit group redirects to login with `error=invalid-group`.
- Code exchange errors discard sensitive provider details and redirect to login with `callback-failed`.
- Unverified users never redirect to `/dashboard`; they receive verification guidance at login.
- A safe non-reset next redirects to that path.
- An external or malformed next redirects to `/dashboard`.
- When the resolved next pathname is `/reset-password`, redirect to `/reset-password?group=<group>` and set only that group's recovery marker cookie.
- A `/reset-password` next for a user who is not verified does not set a marker.
- Welcome delivery is called after verified callback completion but its failure never changes the redirect.
- All Supabase cookie updates are returned for application to the final redirect response.
- Cookie writes are filtered to the selected group's auth cookie base and chunk names; writes for other groups are discarded.
- An unverified or missing verified user discards collected session cookie writes, calls `signOutGroup(group)`, and clears only that group's auth cookie base and chunk names; the cleared set includes the base and chunk names such as `${base}.0`, and never includes other groups' names.
- A verified user applies the selected group's collected cookie writes and does not clear that group's auth cookie names.

- [ ] **Step 3: Run tests and confirm failure**

```powershell
npm test -- src/lib/auth/recovery.test.ts src/lib/auth/callback.test.ts
```

Expected: modules not found.

- [ ] **Step 4: Implement recovery and callback logic**

Create the HttpOnly marker with `sameSite: "lax"`, `secure` in production, path `/`, and the 900-second max age. Use `AUTH_COOKIE_NAMES` and `recoveryCookieName` rather than literal cookie names.

`handleAuthCallback` must validate group and next before setting a marker. It must only mark recovery after successful code exchange and verified user loading. Pass the selected group's auth cookie name set through `deps.authCookieNames`; build that set from `AUTH_COOKIE_NAMES` and the existing chunk-name rules. Use `deps.collectCookieWrites()` to gather Supabase cookie writes, keep only writes whose names match the selected group base or chunk names, and return those writes in the redirect outcome. If the resolved user is missing or unverified, discard every collected session write, call `deps.signOutGroup(group)`, and clear only the selected group's auth cookie base and chunk names through `deps.clearAuthCookies(group)`.

- [ ] **Step 5: Add the route handler**

`src/app/auth/callback/route.ts` reads `code`, `group`, and `next` from `request.nextUrl.searchParams`. Create a request-bound group server client with a cookie collector, pass its operations and the selected group's auth cookie name set into `handleAuthCallback` via its `deps`, attempt best-effort welcome delivery, then create one `NextResponse.redirect`. Apply the collected Supabase and recovery cookies before returning. The callback filters cookie writes to the selected group and performs group-scoped auth-cookie cleanup only for unverified or missing users; do not touch other groups' cookies.

Use the validated site URL to construct the redirect target. If configuration is unavailable, redirect to `/login?error=unavailable`. Read the installed Next.js route-handler and cookies docs before editing.

- [ ] **Step 6: Verify and commit**

```powershell
npm test -- src/lib/auth/recovery.test.ts src/lib/auth/callback.test.ts
npm run typecheck
git add src/lib/auth/recovery.ts src/lib/auth/recovery.test.ts src/lib/auth/callback.ts src/lib/auth/callback.test.ts src/app/auth/callback/route.ts
git commit -m "feat: handle verification and recovery callbacks"
```

## Task 11: Replace auth placeholders with login, registration, and recovery pages

**Files:**
- Create: `src/components/auth/AuthGroupToggle.tsx`
- Create: `src/components/auth/AuthNotice.tsx`
- Create: `src/components/auth/LoginForm.tsx`
- Create: `src/components/auth/RegisterForm.tsx`
- Create: `src/components/auth/ForgotPasswordForm.tsx`
- Create: `src/components/auth/ResetPasswordForm.tsx`
- Modify: `src/app/(site)/login/page.tsx`
- Modify: `src/app/(site)/register/page.tsx`
- Create: `src/app/(site)/forgot-password/page.tsx`
- Create: `src/app/(site)/reset-password/page.tsx`
- Create component tests alongside components.

- [ ] **Step 1: Write failing component tests**

`AuthGroupToggle`:

- Both General and Mentee options remain visible at every viewport.
- Default is General.
- Links preserve a safe `next` and switch only the selected group.
- Invalid or external `next` is omitted.
- Switching between login and registration preserves group and safe `next`.
- Unconfigured selected groups show clear unavailable guidance, while the other option remains reachable.

`LoginForm`:

- Uses accessible labeled fields, correct email/current-password autocomplete, pending state, field errors, and an alert/status region.
- One form submits password, magic-link, and resend-verification intents as specified: three submit buttons set their corresponding intent before submitting the same login form.
- Password failure copy directs users to reset, magic link, or resend verification without confirming account existence.
- A `reset=success` notice is rendered safely. Unknown URL code text is never rendered.
- Known action-state messages render their exact neutral copy, including `If that account exists, a magic link is on its way.`, `If that account needs verification, a new verification link is on its way.`, `If that account exists, a reset link is on its way.`, `Accounts are not available yet. Please try again shortly.`, `We could not log you in. Check your email and password. You can also request a magic link or reset your password.`, and the exact Mentee registration failure copy `We could not create that account. Check your entry details, or create a General account.`. Unknown codes never render raw provider text.
- General does not show the Mentee-only enrollment note; the Mentee form shows `For paid Academy mentees. Use the email and full name from your enrolment.`
- General and Mentee links remain group-safe.

`RegisterForm`:

- Requires full name, email, password, and confirmation.
- General shows the optional marketing checkbox; Mentee never shows or submits marketing opt-in.
- The Mentee form shows `For paid Academy mentees. Use the email and full name from your enrolment.`; General does not show that note.
- Password mismatch is field-specific.
- Success renders a neutral check-email state.
- Group and safe next survive field errors and page mode switches.

`ForgotPasswordForm`:

- Accepts email and renders the same neutral confirmation copy for every accepted request: `If that account exists, a reset link is on its way.`
- Links back to the selected login group.

`ResetPasswordForm`:

- Renders new password and confirmation with correct `new-password` autocomplete.
- Invalid recovery guidance links to the selected group's login and forgot-password pages and does not sign out another group.

- [ ] **Step 2: Run focused tests and confirm failure**

```powershell
npm test -- src/components/auth
```

Expected: modules not found.

- [ ] **Step 3: Implement auth components**

Use `useActionState` with the action signatures from Task 9. Keep initial state created from the server-provided `group` and safe `next`. Use design tokens and existing `ButtonLink` styles. Do not add a form library.

Group navigation can use `next/link` because the selected group is URL state. A change of group must navigate to a group-preserving URL rather than mutating hidden state without changing the displayed page. Keep `AuthGroupToggle` usable without JavaScript.

Use one live status/alert region per form and connect field errors with `aria-describedby`. Disable submit only while the selected action is pending. Render the exact Mentee note on login and registration when the selected group is Mentee, and never render it for General. Use the exact forgot-password confirmation copy `If that account exists, a reset link is on its way.` for every accepted forgot-password request.

- [ ] **Step 4: Implement server pages**

All four pages export no-index metadata and accept Next 16's promise-based `searchParams`.

`/login` and `/register` read strict group (default General) and call `resolveSafeNextPath`. Pass configured-group availability to the toggle. `/login` maps only known error codes and `reset=success`; raw query text is never displayed.

`/forgot-password` uses the selected group and preserves `next` only if relevant.

`/reset-password` reads the selected group, loads that verified session, and validates `recoveryCookieName(group)` from Next `cookies()`. Only a valid matching marker renders the password form. Missing/invalid marker renders recovery guidance and never signs out another group.

- [ ] **Step 5: Verify and commit**

```powershell
npm test -- src/components/auth src/lib/auth/urls.test.ts src/lib/auth/action-state.test.ts
npm run typecheck
git add src/components/auth src/app/\(site\)/login/page.tsx src/app/\(site\)/register/page.tsx src/app/\(site\)/forgot-password/page.tsx src/app/\(site\)/reset-password/page.tsx
git commit -m "feat: add account login and recovery pages"
```

## Task 12: Add the Mentee CSV allowlist importer

**Files:**
- Create: `scripts/import-mentee-csv.mjs`
- Create: `scripts/import-mentee-csv.test.mjs`

**Exports for tests:**

```js
export function parseMenteeCsv(csvText);
export function normalizeMenteeRows(rows);
export function buildUpsertPlan(rows);
export async function importMentees({ csvText, supabase, log });
export type ImportCliDeps = {
  env?: Record<string, string | undefined>;
  readInput: () => Promise<string>;
  createClient: () => SupabaseClient;
  log?: (message: string) => void;
};
export async function runCli(deps: ImportCliDeps);
```

- [ ] **Step 1: Write failing importer tests**

Cover:

- Accepted headers are `email,name` or `email,full_name`. Both name headers together are rejected as ambiguous.
- Email is trimmed/lowercased; name trims and collapses internal whitespace. Invalid emails and names outside 2 through 100 characters are rejected.
- Every row is validated before any network call. One invalid row prevents all writes.
- Identical rows that normalize equally are deduplicated.
- Two different normalized names for the same normalized email reject the whole file.
- Blank trailing lines are ignored; meaningful missing cells are rejected.
- The upsert uses the service-role client only and `onConflict: "email"` with `ignoreDuplicates: true`, so existing `claimed_at` is never reset.
- The database row contains only `email` and `full_name` for new rows.
- Output counts only, such as inserted, existing/skipped, duplicate, and rejected counts. It never logs email addresses or names.
- Missing environment values fail before reading or sending data.
- `runCli` validates both Mentee environment values before calling `readInput`, creating the Supabase client, or parsing rows.
- Invalid rows in a batch produce a non-zero CLI outcome.

- [ ] **Step 2: Run tests and confirm failure**

```powershell
npm test -- scripts/import-mentee-csv.test.mjs
```

Expected: module not found.

- [ ] **Step 3: Implement the importer**

Use `parse` from `csv-parse/sync` with columns and strict row validation. Accept an explicit input path argument or read from stdin when no path is supplied. The CLI entry chooses the input source and supplies a `readInput` provider to `runCli`; `runCli` validates the Mentee environment first, then reads input via that provider, parses and validates every row, and only then creates the service-role client. Use `createClient` from `@supabase/supabase-js` only inside the CLI execution path, not in imported test code.

Read `NEXT_PUBLIC_MENTEE_SUPABASE_URL` and `MENTEE_SUPABASE_SERVICE_ROLE_KEY`. Validate the URL and require both values before any network call. Never fall back to General credentials. In `runCli`, validate both values before calling `readInput`, `createClient`, or parsing. Parse and validate all rows before creating the client or issuing writes. Chunk writes to a reasonable batch size. Count returned upserted rows and log only aggregate counts. Exit non-zero on validation, configuration, or Supabase errors. Gate the CLI entry behind an import guard so tests importing `runCli` do not execute the CLI.

- [ ] **Step 4: Verify and commit**

```powershell
npm test -- scripts/import-mentee-csv.test.mjs
npm run typecheck
git add scripts/import-mentee-csv.mjs scripts/import-mentee-csv.test.mjs
git commit -m "feat: import Mentee allowlist from CSV"
```

## Task 13: Build the dashboard and account pages

**Files:**
- Create: `src/components/auth/MarketingPreferenceForm.tsx`
- Create: `src/components/auth/MarketingPreferenceForm.test.tsx`
- Create: `src/app/(site)/dashboard/page.tsx`
- Create: `src/app/(site)/account/page.tsx`
- Create: `src/lib/auth/dashboard.ts`
- Create: `src/lib/auth/dashboard.test.ts`

**Interface:**

```ts
export type DashboardData = {
  announcements: Array<{ id: string; title: string; body: string; publishedAt: string | null }>;
  progress: Array<{ courseSlug: string; lessonSlug: string; completedAt: string | null }>;
  bookmarks: Array<{ courseSlug: string; lessonSlug: string; createdAt: string }>;
  attempts: Array<{ courseSlug: string; lessonSlug: string; score: number; total: number; createdAt: string }>;
};
export function loadDashboardData(client: SupabaseClient, userId: string): Promise<DashboardData>;
```

- [ ] **Step 1: Write failing dashboard loader tests**

Mock the Supabase query builder. Cover:

- The query includes only announcements with a non-null `published_at` no later than the current time.
- It filters progress, bookmarks, and attempts by the authenticated `userId`.
- It selects the expected fields and orders recent activity deterministically.
- Empty datasets return empty arrays, not errors.
- Query errors propagate so the page does not present partial data as complete.

- [ ] **Step 2: Write failing marketing component tests**

Cover:

- Checkbox is checked from the server-provided General marketing preference.
- Only verified General accounts see it.
- Pending state disables duplicate submit.
- Success and error messages occupy one status/alert region.
- Field labels and descriptions mention optional marketing updates, not required account terms.

- [ ] **Step 3: Run focused tests and confirm failure**

```powershell
npm test -- src/lib/auth/dashboard.test.ts src/components/auth/MarketingPreferenceForm.test.tsx
```

Expected: modules not found.

- [ ] **Step 4: Implement the dashboard**

`/dashboard` loads `loadAccountSessions()`. If no active verified account exists, redirect to `/login?next=/dashboard` using `buildAuthPageHref`. Use only the preferred active account's Supabase client for dashboard queries.

Run best-effort welcome delivery after a verified active account is loaded. If welcome delivery fails, still render the dashboard. Display active account type, display name, group-specific account links, announcements, progress, bookmarks, and recent quiz attempts. Empty states are clear and accessible. General users do not see any Mentee query results.

- [ ] **Step 5: Implement the account page**

`/account` requires a verified account using the preferred active session. Display active group, full name, email, links to the selected group's login/password recovery flow, and logout.

Render `MarketingPreferenceForm` whenever a verified General account exists, even if Mentee is active. Submit to `updateMarketingPreferenceAction` and revalidate `/account` in that action. Do not offer Mentee marketing preferences.

Provide a clear compact account summary for a dual-session user without claiming the two projects share data.

- [ ] **Step 6: Verify and commit**

```powershell
npm test -- src/lib/auth/dashboard.test.ts src/components/auth/MarketingPreferenceForm.test.tsx src/lib/auth/actions.test.ts
npm run typecheck
git add src/components/auth/MarketingPreferenceForm.tsx src/components/auth/MarketingPreferenceForm.test.tsx src/app/\(site\)/dashboard/page.tsx src/app/\(site\)/account/page.tsx src/lib/auth/dashboard.ts src/lib/auth/dashboard.test.ts
git commit -m "feat: add account dashboard and preferences"
```

## Task 14: Make the Header and site layout session-aware

**Files:**
- Modify: `src/components/layout/Header.tsx`
- Modify: `src/components/layout/Header.test.tsx`
- Modify: `src/app/(site)/layout.tsx`

**Interfaces:**

```ts
export type HeaderAccount = {
  group: AccountGroup;
  fullName: string;
};
export type HeaderProps = {
  accounts?: HeaderAccount[];
  activeGroup?: AccountGroup | null;
  logoutAction?: () => Promise<void>;
};
```

- [ ] **Step 1: Extend Header tests before implementation**

Keep every existing test passing. Add cases for:

- No account props still renders guest Log in and Register links.
- A signed-in General account shows Dashboard, friendly name, General badge, and Log out; guest Login and Register are replaced.
- A verified Mentee shows Mentee badge and name.
- Dual sessions show the active Mentee badge and indicate that General is also signed in without implying merged data.
- Mobile navigation includes the same signed-in links and closes through the existing click/Escape behavior.
- Logout renders a submit control wired to the provided action; tests use a mock function.
- `aria-expanded`, `#mobile-nav`, focus-visible classes, and link targets remain intact.

- [ ] **Step 2: Run the focused tests and confirm failure**

```powershell
npm test -- src/components/layout/Header.test.tsx
```

Expected: new account assertions fail.

- [ ] **Step 3: Implement signed-in Header states**

Keep guest behavior unchanged when `accounts` is empty. Use friendly name with safe display text from React. Render Dashboard `/dashboard`, `/account`, and logout through a form with `action={logoutAction}`. Keep mobile and desktop behavior consistent. Do not add a client-side account data fetch.

- [ ] **Step 4: Make the site layout async**

In `src/app/(site)/layout.tsx`:

1. Load sessions with `loadAccountSessions()`.
2. Map verified accounts to `HeaderAccount` records with `group` and `fullName`.
3. Derive active group from `selectActiveAccount`.
4. Pass the server `logoutAction` to Header.
5. Keep the element order `<Header />`, `<main id="main">{children}</main>`, `<Footer />`, `<ChatWidget />`.

Only serializable data and a server action cross into the client Header. Do not pass the full Supabase user object.

- [ ] **Step 5: Verify and commit**

```powershell
npm test -- src/components/layout/Header.test.tsx
npm run typecheck
git add src/components/layout/Header.tsx src/components/layout/Header.test.tsx src/app/\(site\)/layout.tsx
git commit -m "feat: show account state in site navigation"
```

## Task 15: Gate Mentee lessons and replace stale member copy

**Files:**
- Modify: `src/components/education/LessonGate.tsx`
- Create: `src/components/education/LessonGate.test.tsx`
- Modify: `src/app/(site)/learn/[course]/[lesson]/page.tsx`
- Modify: `src/app/(site)/learn/[course]/page.tsx`
- Modify: `src/components/home/EducationSection.tsx`
- Modify: `src/components/home/EducationSection.test.tsx`
- Modify: `src/app/(site)/education/page.tsx`
- Modify: `src/app/(site)/learn/page.tsx`
- Modify: `src/content/placeholders.ts`
- Modify: `src/app/(site)/terms/page.tsx`
- Modify: `src/app/(site)/privacy/page.tsx`

- [ ] **Step 1: Write failing LessonGate and copy tests**

`LessonGate` props:

```ts
type LessonGateProps = {
  variant: LessonGateVariant;
  courseTitle?: string;
};
```

Tests:

- `guest` variant explains that Mentee lessons require a verified Mentee account. It never claims a free General account unlocks Mentee lessons.
- `general` variant acknowledges the verified General session and links to Mentee login/registration without calling the General account deficient or deleting it.
- `unavailable` variant explains accounts are temporarily unavailable and links to `/education`.
- Links use group query values so login and registration stay on Mentee.
- Heading does not say `Free members only`.
- Course title is included only when supplied and is escaped normally by React.

Update `EducationSection.test.tsx` to expect the new Mentees wording instead of `Members · Enrolled` and preserve existing structural and link assertions.

- [ ] **Step 2: Run focused tests and confirm failure**

```powershell
npm test -- src/components/education/LessonGate.test.tsx src/components/home/EducationSection.test.tsx
```

Expected: new props/assertions fail.

- [ ] **Step 3: Implement LessonGate variants**

Accept only `guest`, `general`, and `unavailable`. Use group-aware URLs from `buildAuthPageHref`. Guests see login and Mentee registration actions. General users see the same group-safe actions with copy explaining that General access is separate. Do not expose the lesson summary content as a preview if the spec says not to. The page may still display public metadata, access badge, and lesson title.

- [ ] **Step 4: Enforce server-side lesson gating**

In `src/app/(site)/learn/[course]/[lesson]/page.tsx`:

1. Load sessions and configured status server-side.
2. Call `resolveLessonAccess(lesson.access, sessions, isAuthConfigured("mentee"))`.
3. For `allow`, render `LessonContent` and quiz as today.
4. For a gate variant, render `LessonGate` and do not render lesson blocks or quiz.
5. Keep previous/next navigation and breadcrumbs.
6. For a restricted Mentee lesson without verified Mentee access, the server-rendered output contains the `LessonGate` variant and neither lesson block content nor quiz content; use a static-render test with mocked sessions and configured-status dependencies.

Public lessons stay available without configuration or sessions. Never base access on client state or a cookie presence check alone. Remove the old `lesson.access === "member"` branch.

- [ ] **Step 5: Update all visible Learn and Education copy**

Replace user-facing `Members`, `members-only`, and free-account-unlocks-member-lessons wording with `Mentees` or `Mentees only` as appropriate. Update:

- Lesson gate.
- Course overview CTA and access explanation.
- Learn and Education page descriptions.
- Homepage Education section.
- Placeholder route copy for education, academy, login, and register.
- Terms and Privacy.

Preserve identifiers such as `TeamMember` and unrelated uses of "member" in ordinary prose where it is not the account group.

Update Terms to state that General and Mentee accounts are separate and Mentee access follows NZVEDAZ-verified entitlements. Keep the Shopify purchase language accurate.

Update Privacy to replace "No account data yet" and "When member accounts launch" with current account handling: account name/email/password via separate Supabase projects, entitlement and learning data, marketing preference when voluntarily supplied, session cookies, Resend for account email, and contact-based access/correction/deletion requests. Do not claim an account-page deletion feature that this plan does not implement.

- [ ] **Step 6: Review for stale account-group copy**

Use the repository search tool over `src` for `Members`, `members-only`, `Member `, `"member"`, `member lesson`, and `members will`. Review each hit; test names, TypeScript members, `TeamMember`, and unrelated ordinary prose may stay.

- [ ] **Step 7: Verify and commit**

```powershell
npm test -- src/components/education src/components/home/EducationSection.test.tsx src/content/learn/index.test.ts
npm run typecheck
git add src/components/education src/app/\(site\)/learn src/components/home/EducationSection.tsx src/components/home/EducationSection.test.tsx src/app/\(site\)/education/page.tsx src/content/placeholders.ts src/app/\(site\)/terms/page.tsx src/app/\(site\)/privacy/page.tsx
git commit -m "feat: gate Mentee lessons and update account copy"
```

## Task 16: Run full verification and document blocked live checks

**Files:**
- Review only unless verification reveals a defect.

- [ ] **Step 1: Run all automated verification**

```powershell
npm test
npm run lint
npm run typecheck
npm run build
```

Expected: all tests, lint, typecheck, and build pass with no Supabase or Resend environment variables. If build fails because a server module reads secrets at build time, move the read inside the request function or a server-only runtime helper. Do not make build require secrets.

- [ ] **Step 2: Review the final diff**

```powershell
git status --short
git diff --stat
git diff
```

Confirm:

- `postcss.config.js` retains its pre-existing edit.
- No service-role key is referenced outside the importer script.
- No email, name, password, token, or provider error is logged.
- Auth action state does not leak raw URL or provider text.
- No lesson block or quiz can render for a restricted lesson without a verified Mentee.
- `getSession()` is never used as authorization.
- All new routes are no-index where appropriate and use promise-based Next 16 params/searchParams.
- Header guest tests and existing Education structure tests still pass.

- [ ] **Step 3: Report blocked live verification, do not fake it**

The following require owner-supplied credentials and are not verified by unit tests or build:

- Apply all three migrations to the separate Supabase projects and confirm triggers, RPCs, RLS, and grants.
- Run the importer against a real Mentee CSV and confirm allowlist and `academy_lifetime` provisioning.
- Verify General signup creates only General access and Mentee signup rejects unlisted emails.
- Configure all four email templates in both Supabase projects with the deployed callback URLs.
- Verify Resend domain/sender delivery and welcome idempotency.
- Test magic link, password reset, recovery marker expiry, welcome email, and dual-session behavior in a deployed environment.

Include these checks in the final report as blocked or unverified unless the owner provides credentials and asks to run them.

- [ ] **Step 4: Final verification commit only if fixes changed files**

If review required fixes:

```powershell
git add <changed-files>
git commit -m "fix: address account verification findings"
```

Do not create an empty commit.

## Spec Coverage Map

- Separate auth projects and cookies: Tasks 3, 6, 7, 10, 14.
- Safe redirects, neutral responses, validation: Tasks 4, 9, 10, 11.
- General only `general_free`; allowlisted Mentee only `academy_lifetime`: Tasks 5, 12.
- Recovery proof and selected-group password update: Tasks 9, 10, 11.
- General marketing preference while Mentee is active: Tasks 5, 9, 11, 13.
- Mentee-only lesson authorization: Tasks 2, 6, 15.
- Dashboard and account pages: Task 13.
- Header and layout integration: Task 14.
- Resend transactional and welcome email: Tasks 1, 8, 9, 10, 13.
- CSV allowlist importer: Tasks 1, 12.
- Terms, Privacy, and visible copy: Task 15.
- Automated and blocked verification: Task 16.
