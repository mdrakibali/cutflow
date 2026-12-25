# Backend architecture

Cutflow's API runs on **Cloudflare Workers** with **Hono**, strict runtime contract validation in **`@cutflow/contracts`**, and PostgreSQL (Neon) metadata schemas in **`@cutflow/database`**. Heavy video processing (FFmpeg) is explicitly excluded from the public Worker and reserved for separate compute in later phases.

## Request lifecycle

1. `requestLog` middleware assigns a correlated `requestId` (`X-Request-Id`) and logs structured completion metadata (no bodies, query strings, or secrets).
2. `devCors` applies exact-origin CORS strictly when `APP_ENV === 'development'`.
3. Public health endpoints respond directly (`Cache-Control: no-store`).
4. Protected routes run `requireAuth(resolveSession)`, populating `authUser` from a validated session or returning `401 UNAUTHORIZED`.
5. Route handlers validate incoming JSON payloads using `@cutflow/contracts` guards before calling the `WorkspaceRepository`.
6. Errors normalize to `{ error: { code, message, requestId } }` with safe, user-facing messages and no stack traces.

## Local vs remote boundary

- `apps/mobile` remains local-first (AsyncStorage metadata + device-local media URIs).
- `apps/mobile/src/utils/sync-payload.ts` strips device-local `file://`, `content://`, `ph://`, and `assets-library://` URIs before sending metadata to the backend.
- The backend enforces the same rule at runtime (`isDeviceLocalUri`).

## Required environment bindings

| Variable               | Purpose                                          |
| ---------------------- | ------------------------------------------------ |
| `APP_ENV`              | `development` or `production`                    |
| `DEV_CORS_ORIGINS`     | Comma-separated allowed local browser origins    |
| `DATABASE_URL`         | Neon PostgreSQL connection string (secret)       |
| `BETTER_AUTH_SECRET`   | Session signing secret (32+ chars, secret)       |
| `BETTER_AUTH_URL`      | Public auth base URL                             |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID (for future sign-in flow) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret (secret)              |

## Future media pipeline (Phase 05+)

- **Cloudflare R2**: direct binary uploads via short-lived presigned URLs.
- **Cloudflare Queues / Workflows**: durable asynchronous job orchestration.
- **Separate Node.js + FFmpeg service**: transcoding, trimming, caption burn-in, and final exports.
