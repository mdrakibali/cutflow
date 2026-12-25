# Phase 04 — Backend architecture, database & API integration

Phase 04 establishes the typed REST API routes, shared runtime-validated wire contracts, PostgreSQL (Neon) schema & migration, ownership/auth middleware boundary, mobile API client enhancements, and isolated Workers Vitest integration tests directly on `main`.

## Delivered scope

- **`@cutflow/contracts`**: expanded with `api-error`, `auth`, `pagination`, `project`, `media-asset`, `clip`, `caption`, and `export-config` contracts plus zero-dependency runtime guards.
- **`@cutflow/database`**: new workspace package containing `migrations/0001_initial_schema.sql` (6 relational PostgreSQL tables: `users`, `projects`, `media_assets`, `clips`, `captions`, `export_configs`) and matching row types in `src/schema.ts`.
- **`apps/api`**:
  - Added `GET /health` alongside `GET /api/v1/health`.
  - Added `requireAuth` middleware (`401 UNAUTHORIZED` by default when no session resolver is wired).
  - Added `WorkspaceRepository` interface and isolated test-only `createMemoryWorkspaceRepository` (ownership enforcement, pagination, optimistic revision conflict `409 CONFLICT`, cascading project deletion).
  - Added routes for `/auth/me`, `/projects`, `/projects/:projectId/assets`, `/assets/:assetId`, `/projects/:projectId/clips`, `/clips/:clipId`, `/projects/:projectId/captions`, `/captions/:captionId`, and `/projects/:projectId/export-config`.
  - Updated `apps/api/.dev.vars.example` and `WorkerBindings` with safe placeholder declarations.
- **`apps/mobile`**:
  - Enhanced `src/services/api-client.ts` with HTTP methods, `AbortController` timeout, optional bearer token, and typed remote calls while preserving local-first Phase 03 offline functionality.
  - Added `src/types/sync.ts` and `src/utils/sync-payload.ts` to keep device-local media URIs out of remote API payloads.
- **Tests**: added `apps/api/tests/workspace-api.test.ts` covering health, unauthenticated `401`, `/auth/me`, project CRUD, pagination, revision conflict (`409`), cross-user isolation (`403`), device-local URI rejection (`400`), clip range validation (`400`), captions, and export config.
- **Docs**: added `docs/database-schema.md`, `docs/api-reference.md`, and `docs/backend-architecture.md`.

## Blockers & unverified live services

- **Neon PostgreSQL**: `DATABASE_URL` is not configured in this environment, so `0001_initial_schema.sql` has not been executed against a live database.
- **Better Auth / Google OAuth**: `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` are not configured; `src/index.ts` intentionally leaves `resolveSession` and `repository` unattached so protected routes fail closed with `401 UNAUTHORIZED`.
- **Cloudflare deployment**: Worker was validated via dry-run build only (`npm run build:api`); no live deployment was performed.

## Next recommended phase (Phase 05)

1. Provision Neon PostgreSQL + apply `0001_initial_schema.sql` and wire Drizzle/SQL repository implementation.
2. Configure Better Auth + Google OAuth credentials and Expo secure session storage (`expo-secure-store`).
3. Implement Cloudflare R2 presigned media upload/download flow so imported videos persist across devices.
