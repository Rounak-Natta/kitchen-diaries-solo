# Kitchen Diaries — Phase 1 Core POS Reliability

Implemented against the uploaded `kd-app-main` project without replacing the existing architecture.

## Reliability changes

- Hardened server sync lifecycle with `PENDING`, `SYNCING`, `RETRYING`, `COMPLETED`, `FAILED`, and `CONFLICT` states while retaining `PROCESSING` for backward compatibility.
- Added server retry metadata, error codes, conflict metadata, acknowledgement timestamps, and lifecycle indexes.
- Made sync operation IDs unique in the browser outbox.
- Added safe recovery for stale `SYNCING` operations after restart/crash.
- Added retry/backoff and explicit `RETRYING` / `CONFLICT` local states.
- Added browser-wide sync locking using the Web Locks API when available.
- Persisted the last successful sync timestamp.
- Loaded the persisted sync cursor before pulling, preventing full-history reprocessing on every sync.
- Changed pull pagination to use durable `updatedAt` cursor semantics so a failed operation that later succeeds cannot disappear behind an old cursor.
- Pull only applies completed server operations; failed/conflicted operations never mutate business data.
- Added real server acknowledgement persistence (`acknowledgedAt`).
- Client marks an outbox operation `COMPLETED` only after server ACK.
- If the server processed an operation but the client loses the response/ACK, the operation remains recoverable and is safely replayed by operation ID.

## Financial / POS changes

- Offline order payloads preserve original creation timestamp and business date.
- Offline bills preserve original creation timestamp and business date.
- Offline additional payments preserve their original timestamp.
- Added offline refund support with local persistence and server idempotency.
- Added offline bill cancellation with local inventory reversal.
- Added server-side refund and cancellation sync handlers.
- Added idempotent inventory transaction sync using the existing inventory transaction service.
- Added local recipe-based stock consumption when an offline bill is created.
- Local sale-consumption and cancellation-reversal transactions use deterministic idempotency keys.

## Security / tenant isolation

- Sync push now carries the authenticated role into server-side operation authorization.
- Server-side sync permissions are enforced for order, billing, refund, cancellation, payment, and inventory operations.
- Existing restaurant/device ownership checks remain enforced.
- Offline order/bill/inventory access now verifies the local record belongs to the active restaurant session.
- Pull requests can verify the active device and update `lastSeenAt`.

## Analytics

- Preserved the existing 4:00 AM Asia/Kolkata business-day logic.
- Added analytics summary order count and cancelled-order count.
- Offline order/bill/inventory operations retain their original business date rather than using the later reconnect time.

## Local database

- Increased IndexedDB schema version to 4.
- Added a durable local refunds store.
- Added a unique outbox operation ID index.
- Added a migration that removes duplicate legacy outbox operation IDs before the unique index is applied.
- Existing stores and indexes were retained.

## Tests added/updated

- Updated sync lifecycle expectation for `SYNCING`.
- Added a local outbox duplicate-operation test.
- Added an offline Phase 1 acceptance test covering:
  - 10 orders
  - 10 bills
  - 10 payments
  - refund
  - inventory transaction
  - browser/database close + reopen
  - verification that local data and outbox operations survive restart

## Verification limitation in this build environment

The uploaded project did not contain `node_modules`, and package installation could not complete because the environment has no registry/cache access for the project's dependencies.

Therefore:
- TypeScript syntax was checked with the available global TypeScript compiler.
- No TS parser/syntax errors were found.
- Full `npm run typecheck`, Vitest, Prisma generation/migration deployment, and production build require the project's dependencies and database environment to be installed/configured on the development machine.

Before launch, run the project's normal dependency install, Prisma generate/migrate, unit tests, integration tests, and production build.
