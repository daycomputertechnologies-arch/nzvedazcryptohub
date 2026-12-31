# NZVEDAZ Crypto Hub mobile app

Expo React Native app (SDK 58, Expo Router, TypeScript) for iOS, Android and web preview. The website in the parent folder remains the source of truth for checkout, booking, the mentee dashboard, password recovery and legal pages.

## First version scope

Native screens:

- **Home** — market pulse, quick links, featured course, latest news, ecosystem preview.
- **Markets** — global stats, search, top 100, top gainers, top losers and asset detail with a 7-day sparkline.
- **Learn** — eight local courses, lesson reader, quizzes, on-device progress and mentee lesson locking.
- **News** — aggregated headlines, category filters, search and source links.
- **Bubbles** — interactive top-100 bubble chart with timeframe, size metric, sector and search controls.
- **Promotions** — published general promotions from the website API.
- **Ecosystem** — product and community initiative profiles.
- **Account** — native General and Mentee login, registration and sign-out, plus website entry points.

Opens the website (in an in-app browser or external app):

- Checkout, coach booking, mentee dashboard, password recovery, economic calendar and legal pages.
- News article links and promotion links.

The native app does not process payments or bookings. It links to the existing website flows.

## Requirements

- Node.js compatible with Expo SDK 58.
- Expo Go or a development build for device testing.
- Website running locally or deployed with `/api/markets`, `/api/news` and `/api/promotions` available.

## Setup

```bash
cd mobile
npm install
cp .env.example .env.local
```

Fill `.env.local`:

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_SITE_URL` | Website base URL used for data APIs and external links. |
| `EXPO_PUBLIC_GENERAL_SUPABASE_URL` | General account Supabase project URL. |
| `EXPO_PUBLIC_GENERAL_SUPABASE_ANON_KEY` | General account public anon/publishable key. |
| `EXPO_PUBLIC_MENTEE_SUPABASE_URL` | Mentee Supabase project URL. |
| `EXPO_PUBLIC_MENTEE_SUPABASE_ANON_KEY` | Mentee public anon/publishable key. |

All `EXPO_PUBLIC_*` values are embedded in the client. Never put server secrets in this file. The website's `.env.local` is the source for the Supabase URL and anon key values.

For a physical device, `localhost` points at the phone. Set `EXPO_PUBLIC_SITE_URL` to the computer's LAN URL, for example `http://192.168.1.20:3000`, or to the deployed site URL. Restart Expo after changing `.env.local`.

## Run

```bash
npm run start
npm run android
npm run ios
npm run web
```

Checks:

```bash
npm run typecheck
npm run lint
npx expo-doctor
npm run export:web
```

## Data APIs

The app reads only public JSON endpoints from the website:

- `GET /api/markets` — CoinGecko-backed top 100 snapshot with global stats, gainers, losers and 7-day sparklines.
- `GET /api/news` — aggregated crypto headlines with source attribution.
- `GET /api/promotions` — published, unexpired general promotions only.

Markets and promotions cache for 60 seconds. News caches for 15 minutes. Pull to refresh bypasses the cache. Mentee-only promotions are not exposed by the public API.

If `EXPO_PUBLIC_SITE_URL` is unset, the app falls back to `https://nzvedazcryptohub.io`.

## Accounts and auth

- General and Mentee accounts use separate Supabase projects and separate local storage keys, so both sessions can be active on one device.
- Email and password sign-in is native. Sign-up sends the verification email through Supabase.
- Sign-up `emailRedirectTo` points to the website callback: `${EXPO_PUBLIC_SITE_URL}/auth/callback?group=<group>&next=%2Fdashboard`. After verifying, return to the app and log in.
- Password recovery opens the website `/forgot-password` page for the selected account group.
- Unconfirmed sessions are rejected and cleared.
- The app URL scheme is `nzvedaz` (`io.nzvedazcryptohub.app` for iOS/Android). The current auth flow returns to the website callback, not a mobile deep link.

Supabase Auth configuration needed from the owner:

- Set the website Auth Site URL and allow the website callback URL in the redirect allow-list.
- If mobile deep-link auth is added later, allow `nzvedaz://auth/callback` in the redirect allow-list.
- Resend domain verification is still required before Supabase verification, password reset and other email delivery works.

## Learn progress

Lesson completion is saved locally with AsyncStorage under `nzvedaz-mobile-learn-progress-v1`. It is device-only and does not sync to the website dashboard. Mentee lessons unlock in the app only when a confirmed Mentee session is active.

## Project layout

```text
mobile/
  app.json                 Expo app, deep-link scheme and platform config
  src/app/                 Expo Router routes (tabs, asset, course, lesson, login, register, etc.)
  src/components/          Feature components and UI primitives
  src/content/             Local learn, ecosystem and bubble sector content
  src/lib/                 API client, auth, progress, formatting, bubble layout helpers
  src/constants/theme.ts   NZVEDAZ colours, fonts, spacing and radius
  assets/                  App icons, splash and brand assets
```

## Platform notes and limits

- This is the first public-feature release. Mentee dashboard, native admin, native checkout and native booking are intentionally out of scope.
- Crypto checkout on the website remains disabled until real wallet environment variables are configured; the app only links to that page.
- Market and news availability depends on the upstream website APIs and their providers.
- Web is available as a preview/smoke-test target; production distribution targets iOS and Android.
- Verification so far covers typecheck, lint, Expo Doctor, and the exported web build. Test on physical Android and iOS devices before release.
- `npm audit` currently reports 8 advisories (6 moderate, 2 high) in transitive `react-native-svg` dependencies; no fix is available at current versions. Monitor upstream releases.
- No EAS project ID or store credentials are configured yet. Add them before building release binaries.
