# NZVEDAZ Crypto Hub Website & Mobile App - Handover Document

**Session Date**: December 30, 2026  
**Working Directory**: `D:\NZVEDAZ CRYPTO HUB WEBPAGE\website`  
**Status**: Website and first mobile app local implementation complete; website and mobile checks pass. Awaiting external configuration, device testing, and owner approval to commit.  
**Git**: No commit made in this session. Worktree contains many prior and current uncommitted changes plus the new untracked `mobile/` directory; preserve them.

---

## CURRENT VERIFICATION SNAPSHOT

| Check | Result |
|---|---|
| `npm run typecheck` | Pass |
| `npm test` | 62 files, 371 tests passed |
| `npm run lint` | 0 errors, 13 warnings (10 existing `<img>` warnings and 3 existing unused-var warnings) |
| `npm run build` | Succeeds |
| `npm run test:e2e` | 13 passed, 1 skipped (mobile menu test remains intentionally skipped) |
| Browser QA | 25 public routes checked at desktop and mobile widths; no horizontal overflow; no app console errors after FX fix; 154 internal links checked, 0 failures |
| Production smoke | `/`, `/promotions`, `/robots.txt`, `/sitemap.xml`, `/api/fx/usd-zar` return 200; `/admin/bookings` redirects to login when signed out |
| Public API smoke | `/api/markets`, `/api/news`, `/api/promotions` return 200 with `Access-Control-Allow-Origin: *` and expected cache headers; markets = 100 assets / 4 gainers / 4 losers / global, news = 80 items, promotions = 1 general item |
| `cd mobile && npm run typecheck` | Pass |
| `cd mobile && npm run lint` | Pass (0 errors, 0 warnings) |
| `cd mobile && npx expo-doctor` | 20/20 checks passed |
| `cd mobile && npm run export:web` | Succeeds (19 web bundles, 28 assets) |
| Mobile web QA | 15 routes checked at 390x844; no horizontal overflow, no uncaught page errors, no app console errors. Interactions verified: market/news search, locked mentee lesson, lesson completion persistence after reload, bubble selection and asset detail, login validation, invalid-credential mapping against Supabase (expected HTTP 400), registration mismatch validation |
| Mobile native device QA | Not run yet; app was verified through typecheck, lint, Expo Doctor, and exported web build only |

Notes on QA:
- The website QA production server on port 3000 was already running when this segment started; it was left untouched.
- On mobile web routes that load remote data, the network panel shows one aborted duplicate `/api/markets` or `/api/news` request per mount (effect cleanup). The next request loads the data; no console or page error results.
- The invalid-credential web test logs the expected Supabase HTTP 400 in the browser console. No other console or page errors appeared.

---

## WORK COMPLETED THIS SESSION

### 1. Admin authorization and 2FA consistency
- `requireAdmin()` now checks the trusted admin session only when `ADMIN_2FA_ENABLED=true`.
- `requireAdminPanelPage()` redirects unverified admins to `/admin/verify` when 2FA is enabled.
- `requireAdminPanelAction()` enforces the trusted session when 2FA is enabled.
- `/admin/verify` redirects back to `/admin` when 2FA is disabled.
- `AdminNav` displays `2FA disabled` or `2FA verified` and includes a Bookings link.
- OTP lookup now selects the newest unconsumed, unexpired row (`order created_at desc`, limit 1).
- OTP verification uses constant-time hash comparison, atomically consumes a code, and caps failed attempts at 5.
- Creating a new OTP invalidates prior unconsumed codes for that email.
- Added migration `database/migrations/202612300002_admin_otp_attempts.sql` and applied it to the mentee Supabase project.
- 2FA remains bypassed while `ADMIN_2FA_ENABLED` is unset/false.

### 2. Crypto payment gating
- Added `src/lib/orders/wallets.ts` to validate Solana base58 addresses for USDT (`NEXT_PUBLIC_USDT_WALLET_ADDRESS`) and EVM addresses for BNB (`NEXT_PUBLIC_BNB_WALLET_ADDRESS`).
- USDT payment options now cover Solana (SPL) and BNB Chain (BEP-20): checkout labels and instructions, `crypto_network` order values (`Solana` / `BNB Chain`), and admin order labels updated accordingly.
- Added `crypto_usdt_bnb` payment method for USDT on BNB Chain BEP-20; it uses the shared `NEXT_PUBLIC_BNB_WALLET_ADDRESS` EVM address and records `crypto_asset: "USDT"`, `crypto_network: "BNB Chain"`.
- Checkout disables unavailable crypto options and labels them unavailable.
- `submitOrderAction()` rejects crypto orders when the selected wallet is unconfigured.
- BNB migration `202612290001_add_crypto_bnb_payment.sql` is applied and verified.
- Crypto checkout remains intentionally unavailable until real wallet addresses are supplied.

### 3. Coach booking flow
- Added migration `database/migrations/202612300001_coach_bookings.sql` and applied it to the mentee Supabase project.
- Added booking option validation in `src/lib/booking/options.ts`.
- Rewrote `CoachBookingAction.tsx` with validation, unique booking references, Supabase insert, and error handling.
- Rewrote `CoachBookingForm.tsx` to use `useActionState()` with pending, success, and error states.
- Added `listCoachBookings()` and `/admin/bookings`.
- Browser-tested a live booking submission, verified the row in Supabase, then deleted the test row. Test data count confirmed 0.

### 4. Upload and order hardening
- Checkout proof uploads now allow only PNG, JPEG, WebP, GIF, or PDF and cap files at 8 MB.
- Order references include a random suffix to reduce collision risk.
- Failed order-item saves delete the created order.
- Failed proof uploads/metadata inserts clean up the order and any uploaded object.
- Promotion image uploads now allow only PNG, JPEG, WebP, or GIF and cap files at 5 MB.
- Sanitized upload filenames are length-limited.
- Residual risk: MIME validation relies on the browser-provided file type; add server-side content sniffing if stricter upload verification is required.

### 5. FX rate route and browser fixes
- Added dynamic same-origin `src/app/api/fx/usd-zar/route.ts`.
- Checkout and `CoursesShop` now fetch `/api/fx/usd-zar` instead of calling frankfurter.app from the browser, removing CORS errors.
- `/api/fx/usd-zar` returns 200 with a 5-minute cache header when the upstream rate succeeds.
- Checkout resets customer details visibility after successful submission.
- Updated checkout proof label/accept list to the supported types and limit.

### 6. Existing checkout work retained
- USD/ZAR total appears in the cart section; banking details cards show five fields with copy buttons.
- Crypto payment options exist for USDT (Solana SPL), USDT (BNB Chain BEP-20), and BNB (BNB Chain BEP-20), now env-gated as described above.
- Transaction hash field appears after the `I have paid` step when crypto is selected.
- Footer Academy link points to `/education`; footer email uses `whitespace-nowrap`.
- Earlier Turbopack module-resolution issue did not reproduce in the current build/typecheck; no alias workaround was applied.

### 7. Tests added or updated
- `src/lib/admin/auth.test.ts`
- `src/lib/admin/access.test.ts`
- `src/lib/admin/twofa.test.ts`
- `src/lib/orders/wallets.test.ts`
- `src/lib/orders/actions.test.ts`
- `src/components/booking/CoachBookingAction.test.ts`
- Updated `tests/e2e/homepage.spec.ts` heading assertion to `Learn crypto. Then go deeper.`
- Fixed earlier TypeScript narrowing failures in auth component tests and removed an unused import in `src/lib/auth/proxy.test.ts`.

### 8. Mobile app v1 (Expo)
- Added `mobile/` as an Expo SDK 58 React Native app (Expo Router, React 19.3, React Native 0.88.2, TypeScript, web preview target). App identity: `NZVEDAZ Crypto Hub`, scheme `nzvedaz`, iOS bundle / Android package `io.nzvedazcryptohub.app`.
- Native screens: Home (market pulse, quick links, featured course, news, ecosystem preview), Markets (global stats, search, top 100, gainers, losers, 7-day sparkline asset detail), Learn (8 local courses, 32 lessons, reader, quizzes), News (category filters, search, source links), Bubbles (interactive top-100 chart with timeframe, size metric, sector and search controls), Promotions, Ecosystem, Account, Login, Register, and not-found.
- Checkout, coach booking, mentee dashboard, password recovery, economic calendar, and legal pages open on the website through `expo-web-browser` or `expo-linking`.
- Learn progress is stored on-device with AsyncStorage under `nzvedaz-mobile-learn-progress-v1`. It does not sync to the website dashboard.
- Mentee lessons unlock in the app only with a confirmed Mentee session. Mentee-only promotions are not exposed by the public API; the app links signed-in mentees to website promotions.
- Native email/password login and registration support General and Mentee groups. Each group uses its own Supabase project and its own AsyncStorage session key, so both sessions can stay active on one device. Unconfirmed sessions are rejected and cleared locally. Confirmation checks accept `email_confirmed_at` or legacy `confirmed_at`.
- Sign-up verification redirects to the website callback: `${EXPO_PUBLIC_SITE_URL}/auth/callback?group=<group>&next=%2Fdashboard`. Forgot-password links open the website page for the selected group.
- Added website public JSON APIs consumed by mobile:
  - `src/app/api/markets/route.ts` — CoinGecko snapshot, CORS `*`, 60s cache.
  - `src/app/api/news/route.ts` — aggregated news, CORS `*`, 900s cache.
  - `src/app/api/promotions/route.ts` — published, unexpired general promotions only, dynamic, 60s cache.
- Added `mobile/README.md`, `mobile/.env.example`, `mobile/eslint.config.js`, and `mobile/package.json` scripts (`typecheck`, `lint`, `export:web`). Removed starter routes/components/scripts and unused starter dependencies; installed required `expo-constants` peer for `expo-router`.
- Root `tsconfig.json` excludes `mobile`; root `eslint.config.mjs` ignores `mobile/**` so website checks do not scan the Expo app.
- Mobile web QA covered 15 paths at 390x844 and the interactions listed in the verification table. The exported web build loads live markets, news and promotions from the local website on port 3000.
- Mobile residual notes: native iOS/Android runtime was not tested in this environment; `npm audit` reports 8 vulnerabilities (6 moderate, 2 high) in transitive `react-native-svg` / `css-what` / `domutils` / `lucide-react-native` dependencies, with no fix available at current versions; EAS project and store credentials are not configured.

---

## DATABASE STATE

### Mentee Supabase project
Applied:
- `database/migrations/202612290001_add_crypto_bnb_payment.sql`
  - `orders_payment_method_check` includes `bank_transfer`, `crypto_usdt`, `crypto_bnb`.
- `database/migrations/202612300001_coach_bookings.sql`
  - `coach_bookings` table, RLS policy, grants.
- `database/migrations/202612300002_admin_otp_attempts.sql`
  - `admin_otp_codes.attempt_count` with 0-5 check constraint.
- `database/migrations/202612300003_add_crypto_usdt_bnb_payment.sql`
  - `orders_payment_method_check` includes `bank_transfer`, `crypto_usdt`, `crypto_usdt_bnb`, `crypto_bnb`.

Verified:
- Service keys for both Supabase projects work.
- Mentee buckets exist: `promotions` (public) and `order-proofs` (private).
- Anonymous profile access is denied as expected.
- General project buckets are empty; General project was not modified this session.

---

## ENVIRONMENT AND CONFIGURATION

- `.env.local` is ignored by git and contains local Supabase/Resend secrets.
- `NEXT_PUBLIC_SITE_URL` in `.env.local` is still `http://localhost:3000`; production must override it.
- Wallet env vars are unset in `.env.local`, keeping crypto payment unavailable.
- `.env.example` now documents wallet env vars and `ADMIN_2FA_ENABLED=false`.
- `ADMIN_2FA_ENABLED` is unset/false in local config, keeping 2FA bypassed until Resend is ready.
- `GROQ_API_KEY` in `.env.local` is plaintext and should be rotated; never paste its value into chat or commits.
- `NEXTAUTH_SECRET` appears to be a placeholder and is unused.
- `mobile/.env.local` is ignored by git and exists locally. It holds only `EXPO_PUBLIC_*` public configuration: site URL plus Supabase URL and anon/publishable key for each account group. Never add service-role keys, Resend keys or other server secrets to mobile env files.
- `mobile/.env.local` currently uses `EXPO_PUBLIC_SITE_URL=http://localhost:3000`. A physical device cannot reach that host; use the computer's LAN URL or the production URL, then restart Expo.
- No mobile-specific database migrations were added. Mobile auth uses the existing General and Mentee Supabase projects.

---

## EXTERNAL BLOCKERS / OWNER ACTIONS

1. **Resend domain verification**: `nzvedazcryptohub.io` status is `not_started`. Verification, password reset, admin OTP, and order confirmation emails cannot send from `AUTH_EMAIL_FROM=NZVEDAZ Crypto Hub <enquiries@nzvedazcryptohub.io>` until this is complete.
2. **Supabase Auth settings**: `/auth/v1/settings` showed `mailer_autoconfirm=False`, `disable_signup=False`, `external_email=True`, with no configured `site_url` or `uri_allow_list`. Configure Site URL and redirect allow-list in the Supabase dashboard for local and production origins. For mobile sign-up, allow `${NEXT_PUBLIC_SITE_URL}/auth/callback` for the website origin used by `EXPO_PUBLIC_SITE_URL`; allow `nzvedaz://auth/callback` only if native deep-link auth is added later.
3. **Production site URL**: set `NEXT_PUBLIC_SITE_URL` to the production origin in deployment env, and set `EXPO_PUBLIC_SITE_URL` to the same public site before building mobile binaries.
4. **Crypto wallet addresses**: owner must provide a valid Solana base58 address for USDT (SPL) and a valid EVM address for BNB / USDT (BEP-20) before setting `NEXT_PUBLIC_USDT_WALLET_ADDRESS` and `NEXT_PUBLIC_BNB_WALLET_ADDRESS`.
5. **Secret rotation**: rotate `GROQ_API_KEY`; replace or remove placeholder `NEXTAUTH_SECRET`.
6. **Authenticated admin testing**: no admin credentials were supplied. After Resend and Supabase Auth setup, enable `ADMIN_2FA_ENABLED=true` and test admin login, OTP delivery, trusted-session gating, order verification/rejection, and bookings administration end-to-end.
7. **Mobile device and store setup**: run `mobile/` on physical Android and iOS devices through Expo Go or a development build; test real login, email verification return flow, deep links, offline/error states, and refresh. Create/configure the EAS project and store credentials, set production `EXPO_PUBLIC_*` values in the build environment, and verify Supabase Auth redirect URLs before release.
8. **Mobile dependency advisories**: monitor upstream fixes for the 8 `npm audit` advisories in the Expo/React Native SVG tree; no non-breaking fix is currently available.

---

## NEXT STEPS

1. Review the dirty worktree plus the new untracked `mobile/` directory, and commit only when the owner approves (no commit made yet).
2. Complete owner actions above, then rerun website checks: `npm run typecheck`, `npm test`, `npm run lint`, and `npm run build`.
3. Run mobile checks after any change: `cd mobile && npm run typecheck && npm run lint && npx expo-doctor && npm run export:web`.
4. Enable `ADMIN_2FA_ENABLED=true` only after Resend is verified; test the full OTP flow.
5. Test real crypto checkout after wallet env vars are configured and rebuilt.
6. Run the mobile app on physical devices, verify auth and external website links, then configure EAS and production build env.
7. Optionally add server-side file content validation for uploads and mobile tests around API/auth helpers.

---

## KEY FILES

- Admin/auth: `src/lib/admin/auth.ts`, `src/lib/admin/access.ts`, `src/lib/admin/twofa.ts`, `src/lib/admin/twofa-actions.ts`
- Orders/payments: `src/lib/orders/actions.ts`, `src/lib/orders/wallets.ts`, `src/lib/orders/fx.ts`, `src/app/api/fx/usd-zar/route.ts`
- Checkout UI: `src/components/checkout-form.tsx`, `src/components/shop/CoursesShop.tsx`
- Booking: `src/components/booking/CoachBookingAction.tsx`, `src/components/booking/CoachBookingForm.tsx`, `src/lib/booking/options.ts`, `src/app/(site)/admin/bookings/page.tsx`
- Promotions/admin: `src/lib/promotions/actions.ts`, `src/lib/promotions/store.ts`, `src/components/admin/AdminNav.tsx`
- Website mobile APIs: `src/app/api/markets/route.ts`, `src/app/api/news/route.ts`, `src/app/api/promotions/route.ts`
- Database: `database/migrations/202612290001_add_crypto_bnb_payment.sql`, `database/migrations/202612300001_coach_bookings.sql`, `database/migrations/202612300002_admin_otp_attempts.sql`, `database/migrations/202612300003_add_crypto_usdt_bnb_payment.sql`
- E2E: `tests/e2e/homepage.spec.ts`
- Mobile app: `mobile/app.json`, `mobile/src/app/`, `mobile/src/lib/`, `mobile/src/content/`, `mobile/src/components/`, `mobile/README.md`, `mobile/.env.example`, `mobile/eslint.config.js`

---

## QUICK REFERENCE COMMANDS

```bash
# Website checks (run from repo root)
npm run typecheck
npm test
npm run lint
npm run build
npm run start
npm run test:e2e

# Mobile checks (run from mobile/)
cd mobile
npm install
npm run start
npm run typecheck
npm run lint
npx expo-doctor
npm run export:web
```

---

**End of handover document.**
