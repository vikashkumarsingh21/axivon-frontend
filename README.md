# Axivon Frontend

Next.js 16 + OpenNext Cloudflare Worker frontend for `https://axivontech.in`.

## Scripts
- `npm run dev:local` — Start Next.js dev server (`http://localhost:3000`), proxying `/api/v1/*` to `http://127.0.0.1:8787`.
- `npm run build:cf` — Build OpenNext Cloudflare Worker bundle.
- `npm run deploy:cf` — Build and deploy to Cloudflare Workers.
- `npx tsc --noEmit` — Run TypeScript typecheck.

## Key Config & Auth Modules
- `src/config/app.ts` — Centralized backend origins, cookie settings, auth routes, cache TTLs, and polling intervals.
- `src/lib/api-url.ts` — Environment-aware backend origin resolver (`127.0.0.1:8787` in dev, `https://api.axivontech.in` in production).
- `src/lib/public-api-cache.ts` — In-flight deduplication and TTL cache (`fetchCachedJson`) + same-origin vs. direct-backend URL routing (`getClientApiUrl`).
- `src/lib/auth/session-edge.ts` — Shared edge/server JWT verification (`verifySessionToken`) with backend `/api/v1/auth/session` fallback.

See [../docs/DEVELOPMENT_AND_DEPLOYMENT.md](../docs/DEVELOPMENT_AND_DEPLOYMENT.md) for full setup, environment variable names, and deployment steps.
