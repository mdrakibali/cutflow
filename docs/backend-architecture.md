# Backend architecture

Cutflow's API runs on **Cloudflare Workers** with **OpenAPIHono**, **Cloudflare D1**, **Drizzle ORM (`drizzle-orm/d1`)**, and strict runtime validation using Zod OpenAPI schemas. `apps/api` follows the functional layered modular architecture (`Routes -> Controller -> Service -> Repository`) inspired by `yourcr-backend`, while keeping **Cloudflare D1** as Cutflow's primary database (Neon PostgreSQL, PostgreSQL.js, and Hyperdrive are not part of Cutflow's architecture). Heavy video processing (FFmpeg) is explicitly excluded from the public Worker and runs in separate compute (`apps/processor`).

## Request lifecycle

1. `secureHeaders()` and `requestLogger` assign a correlated `requestId` (`X-Request-Id`) and log structured completion metadata (no bodies, query strings, or secrets).
2. Exact-origin CORS runs on `/api/v1/*` strictly when `APP_ENV === 'development'`.
3. `rateLimiter` protects `/api/*`.
4. Public endpoints (`/health`, `/api/v1/health`, `/openapi.json`, `/reference`, `/api/v1/auth/register`, `/api/v1/auth/login`, `/api/v1/auth/forgot-password`, `/api/v1/auth/reset-password`) respond directly.
5. Protected routes run `authMiddleware`, populating `user` and `session` from a validated D1 session token or returning `401 UNAUTHORIZED`.
6. Controllers use `catchAsync` and `sendResponse`; services contain domain logic and `ApiError` checks; repositories execute Drizzle D1 queries.

## Authentication

- Direct email/password authentication (`register`, `login`, `logout`, `forgot-password`, `reset-password`, `me`) using Web Crypto `PBKDF2-SHA256` password hashing and `SHA-256` session/reset tokens stored in D1.
- Google OAuth is intentionally not configured.
- `BETTER_AUTH_SECRET` is stored only in ignored local `.dev.vars` (or Cloudflare Worker secrets in production) and never committed.

## Local vs remote boundary

- `apps/mobile` remains local-first (AsyncStorage metadata + device-local media URIs).
- `apps/mobile/src/utils/sync-payload.ts` strips device-local `file://`, `content://`, `ph://`, and `assets-library://` URIs before sending metadata to the backend.
- The backend enforces the same rule at runtime (`isDeviceLocalUri`).

## Cloudflare paid-account bindings (`apps/api/wrangler.jsonc`)

Account ID: `2494ab9dd47a47eeee657a51cd3e6139` (`Contact@humanizeai.co's Account`).

| Binding            | Type       | Resource / Value                                                                                                            |
| ------------------ | ---------- | --------------------------------------------------------------------------------------------------------------------------- |
| `DB`               | D1         | `cutflow-db` (`2e5597de-648b-4a2d-800d-20272bb4cee2`)                                                                       |
| `R2_BUCKET`        | R2         | `cutflow-media`                                                                                                             |
| `KV_CACHE`         | KV         | `cutflow-cache` (`a1f8f46d716b40b8a516a654f848d236`)                                                                        |
| `PROCESSING_QUEUE` | Queue      | `cutflow-processing-queue` (DLQ: `cutflow-processing-dlq`)                                                                  |
| `AI`               | Workers AI | `@cf/openai/whisper-large-v3-turbo`, `@cf/google/gemma-4-26b-a4b-it` (fallback: `@cf/meta/llama-3.3-70b-instruct-fp8-fast`) |
| `APP_ENV`          | Var        | `production` (override locally via `.dev.vars`)                                                                             |

| Secret / Dev var     | Purpose                                       |
| -------------------- | --------------------------------------------- |
| `BETTER_AUTH_SECRET` | Session signing secret (32+ chars, secret)    |
| `BETTER_AUTH_URL`    | Public auth base URL                          |
| `DEV_CORS_ORIGINS`   | Comma-separated allowed local browser origins |

## Media & AI pipeline

- **Cloudflare R2 (`cutflow-media`)**: private objects with ownership-scoped keys (`users/{userId}/projects/{projectId}/...`) and short-lived SigV4 presigned URLs.
- **Cloudflare Queues (`cutflow-processing-queue` / `cutflow-processing-dlq`)**: asynchronous job delivery and dead-letter handling.
- **Cloudflare Workflows (`PROCESSING_WORKFLOW`, `AI_WORKFLOW`)**: planned durable multi-step orchestration (not yet deployed).
- **Separate Node.js + FFmpeg processor (`apps/processor`)**: transcoding, trimming, metadata extraction, thumbnails, and audio extraction (container deployment requires Docker / explicit deploy approval).
