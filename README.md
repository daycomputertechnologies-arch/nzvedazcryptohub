# NZVEDAZ Crypto Hub & Academy - Website App

Next.js 16 App Router application for the NZVEDAZ Crypto Hub & Academy revamp. See the [root README](../README.md) for project overview, structure, documentation links, and guardrails.

## Requirements

- Node.js 22.12 or newer (Node 22.12+, 24, or 26; tested on Node 26.13.1)
- npm

## Setup

Bash:

```bash
npm install
cp .env.example .env.local
npm run dev
```

PowerShell:

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000.

`.env.example` lists variable names only. Copy it to `.env.local` (gitignored) and never commit secrets.

## Scripts

| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `next dev` | Start the development server |
| `npm run build` | `next build` | Create a production build |
| `npm run start` | `next start` | Serve the production build |
| `npm run lint` | `eslint` | Run ESLint |
| `npm run typecheck` | `tsc --noEmit` | Run TypeScript type checking |
| `npm test` | `vitest run` | Run unit tests once |
| `npm run test:watch` | `vitest` | Run unit tests in watch mode |
| `npm run test:e2e` | `playwright test` | Run Playwright tests in system Chrome |

## Testing

- Unit tests: `src/**/*.test.{ts,tsx}` (Vitest, jsdom, Testing Library).
- End-to-end tests: `tests/e2e/` (Playwright projects `desktop` and `mobile`, both using `channel: "chrome"`). Artifacts go to `../tests/artifacts`.
