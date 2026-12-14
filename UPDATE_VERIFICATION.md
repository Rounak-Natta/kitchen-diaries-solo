# Independent edition — verification and local smoke test

## Verified in the preparation environment

- 12 deterministic source-structure checks: `node scripts/check-independent.mjs` — PASS.
- TypeScript compiler parser: 349 .ts/.tsx files parsed, zero syntax diagnostics. This is not a full type check.
- `node --check public/sw.js` — PASS.
- Prisma schema, original migration SQL and npm lockfile are byte-identical to the supplied ZIP. Existing database is not reset or altered by this update.
- No real `.env`, credentials, node_modules, `.next` output or Git history are packaged.

## Not verified here

Dependency install could not be completed: registry DNS resolution was unavailable and the offline npm cache was missing dependencies (`ENOTCACHED`). Therefore Prisma client generation, full TypeScript checking, Vitest, Next production build, browser UI, real Supabase calls and Vercel deployment were not executed. Existing audit warnings are not resolved. No measured latency guarantee is made.

## Run on your Windows machine

With your private `.env` restored in the project root and Node 22 installed:

```powershell
npm ci
npm run db:generate
npm run db:migrate:deploy
npm run db:rotate-demo-password
node scripts/check-independent.mjs
npm run typecheck
npm run test:unit
npm run build
npm run start
```

Do not reset or reseed the existing DB. `db:rotate-demo-password` is specifically for the original demo accounts and requires your new SEED_DEMO_PASSWORD. Revoke the old JWT secret by replacing it in `.env` and Vercel. Use a new private seed password. Never commit `.env`.

1. Open localhost:3000 in a fresh browser session. Existing owner should sign in without activation. Wrong password must fail.
2. Navigate dashboard, menu, inventory, analytics and reports. Loading skeleton should appear when server work takes time.
3. Open New Order; existing active menu items should show. Submit a dine-in order and check Orders.
4. Open its lifecycle page; advance through permitted statuses. Create a bill, record payment and check inventory. Confirm changes persist after refresh.
5. Open notifications; a request should happen on opening rather than repeated background polling.
6. Leave app idle for 60 seconds: no automatic `/api/sync/reserve`, `/api/sync/pull`, `/api/auth/validate` or periodic notification request should originate from the new UI. If old requests remain, close old tabs and unregister the previous service worker. Don't delete IndexedDB pending work before reconciling it.
7. Check another role cannot invoke owner-only actions, then logout. Private routes must redirect to login.
8. Run `npm audit --omit=dev`; review high/critical runtime advisories before public deployment.

## Expected performance impact

Removes startup warmup and background sync traffic and database activation queries; narrows order-list reads to a single SQL query after authentication; avoids unnecessary Link prefetch and uses fresh hydrated orders without an immediate duplicate fetch. Actual route latency depends on remote database and server/network conditions. `vercel.json` pins functions to Tokyo, matching the supplied database region. Benchmark the production build and hosted app, not only development-mode compilation.
