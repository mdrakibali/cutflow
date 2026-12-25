# Phase 05 — Media storage & resumable upload system

Phase 05 implements the direct-to-R2 upload backend module, D1 upload session persistence, zero-dependency Web Crypto SigV4 presigned URL signing, authorized media download URL generation, and the mobile upload queue/API foundation while keeping approved mobile UI intact.

## Delivered scope

- **D1 schema & migration:** added `upload_sessions` and `upload_parts` tables in `apps/api/src/db/schema/upload.schema.ts`, generated `apps/api/drizzle/0001_little_raza.sql`, and applied it to local `cutflow-db`.
- **R2 helper (`apps/api/src/utils/r2.ts`):** ownership-scoped key builder and zero-dependency Web Crypto AWS SigV4 presigner for single-part PUT, multipart part PUT, and GET download URLs.
- **Upload module (`apps/api/src/modules/upload/`):** functional layered `routes -> controller -> service -> repository` with strict state machine transitions, idempotent completion, multipart abort on cancel, and expiry handling.
- **Media module additions:** `GET /api/v1/assets/{id}` and `GET /api/v1/assets/{id}/download-url`.
- **Mobile upload feature (`apps/mobile/src/features/upload/`):** types, limits, pure progress/ETA/mode utilities, AsyncStorage queue metadata persistence (no video bytes or long-lived presigned URLs), and typed API client wrappers.
- **Tests:** `apps/api/tests/upload.test.ts` covering key building, thresholds, state machine transitions, SigV4 URL generation, OpenAPI 3.1 route registration, and `401` enforcement.

## Blockers & items requiring owner approval

- **R2 bucket creation:** no `cutflow-media` bucket exists yet in the Cloudflare account; creating it and generating S3-compatible R2 API keys (`R2_ACCOUNT_ID`, `R2_BUCKET_NAME`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`) require explicit owner approval.
- **Live R2 end-to-end test:** cannot run real single-part/multipart uploads until the dedicated test R2 bucket and credentials are provisioned.
- **Remote D1 migration:** `0001_little_raza.sql` has been applied locally (`--local`); apply `--remote` once ready.
- **Native background uploads:** continuous OS background transfer requires native build verification on Android/iOS hardware.
