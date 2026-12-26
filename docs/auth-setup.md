# Auth setup checklist

This checklist configures the two separate Supabase projects, the browser-safe environment variables, the email templates, and the Mentee CSV importer.

## Environment variables

| Variable | Project / purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, e.g. `http://localhost:3000`. |
| `NEXT_PUBLIC_MENTEE_SUPABASE_URL` | Mentee Supabase project URL. |
| `NEXT_PUBLIC_MENTEE_SUPABASE_ANON_KEY` | Mentee Supabase anon key. Browser-safe. |
| `NEXT_PUBLIC_GENERAL_SUPABASE_URL` | General Supabase project URL. |
| `NEXT_PUBLIC_GENERAL_SUPABASE_ANON_KEY` | General Supabase anon key. Browser-safe. |
| `MENTEE_SUPABASE_SERVICE_ROLE_KEY` | Mentee service-role key. Provisioning/import only. |
| `GENERAL_SUPABASE_SERVICE_ROLE_KEY` | General service-role key. Provisioning/import only. |
| `RESEND_API_KEY` | Resend API key. Email delivery. |
| `AUTH_EMAIL_FROM` | Resend sender address. |

Rules:

- Both service-role keys must never use a `NEXT_PUBLIC_*` name and must not appear in client code.
- The two anon keys are the only values safe for `NEXT_PUBLIC_*`.
- Each account group needs its own Supabase project, user pool, URL, anon key, RLS policies, and cookie name:
  - General: `nzvedaz-general-auth`
  - Mentee: `nzvedaz-mentee-auth`
- Configure the project URL and callback URL for both groups, sharing the `/auth/callback` route.

## Email templates

Create these template files under `emails/auth/`:

- `verify-email.html`, `verify-email.txt`
- `magic-link.html`, `magic-link.txt`
- `reset-password.html`, `reset-password.txt`
- `welcome.html`, `welcome.txt`

Purpose and required placeholder:

- `verify-email`: account verification email.
- `magic-link`: magic-link login email.
- `reset-password`: password reset email.
- `welcome`: welcome email after a successful account creation.

For the verification, magic-link, and reset-password templates, the confirmation URL must use the exact Supabase variable:

```text
{{ .ConfirmationURL }}
```

Do not use a custom `LoginURL` placeholder for those three templates.

Welcome placeholders:

- `{{full_name}}`
- `{{account_group}}`
- `{{dashboard_url}}`
- `{{account_url}}`
- `{{preference_copy}}`

## Resend

Set `RESEND_API_KEY` and `AUTH_EMAIL_FROM`. Verify the sending domain in Resend.

SMTP fallback if Resend is unavailable:

- Host: `smtp.resend.com`
- Port: `465` or `587`
- Username: `resend`
- Password: the Resend API key

## Mentee CSV importer

Run:

```powershell
npm run mentees:import
```

The command reads a CSV path from stdin or prompts for one. The script reads only the Mentee project service-role key.

## Verification commands

After setup, run:

```powershell
npm test
npm run typecheck
```

Existing tests and typecheck must pass without Supabase or Resend environment variables.
