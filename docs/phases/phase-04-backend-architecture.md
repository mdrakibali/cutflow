# Phase 04 — Backend architecture (Your CR pattern + Cloudflare D1)

Phase 04 aligns `apps/api` with the `yourcr-backend` functional layered modular architecture (`Routes -> Controller -> Service -> Repository`) using **Cloudflare D1 + Drizzle ORM (`drizzle-orm/d1`)** instead of Neon PostgreSQL (per owner requirement).

## Delivered architecture

- **Stack:** Cloudflare Workers, Hono (`OpenAPIHono`), TypeScript, **Cloudflare D1**, Drizzle ORM (`drizzle-orm/d1`), `@hono/zod-openapi`, `@scalar/hono-api-reference`, `http-status-codes`, Zod, Vitest, Wrangler.
- **Database:** `apps/api/src/db/schema/` (9 tables: `user`, `session`, `account`, `verification`, `projects`, `media_assets`, `clips`, `captions`, `export_configs`) and generated migration `apps/api/drizzle/0000_adorable_weapon_omega.sql`.
- **Shared infra:** `src/utils/{apiError,apiResponse,catchAsync,paginate,cache}.ts`, `src/middleware/{auth.middleware,defaultHook,errorHandler.middleware,rateLimiter.middleware,requestLogger.middleware}.ts`, `src/types/index.ts`.
- **Functional modules:** `auth`, `user`, `project`, `media`, `clip`, `caption`, and `export` under `apps/api/src/modules/`, each with `*.interface.ts`, `*.validation.ts`, `*.repository.ts`, `*.service.ts`, `*.controller.ts`, and `*.routes.ts`.
- **Interactive docs:** `/openapi.json` (OpenAPI 3.1 auto-generated) and `/reference` (Scalar API Reference).
- **Routing:** `src/routes/index.ts` -> `src/routes/v1/index.ts` under `/api/v1`, plus root `/health`.
- **Agent rules & skills:** updated `.agents/rules/backend.md`, `.agents/skills/backend-development/SKILL.md`, and added `.agents/skills/create-module/SKILL.md`.

## Security improvements over reference

- Zero `any` in `sendResponse` and controllers.
- Safe exact-origin CORS strictly in `development` mode (no wildcard fallback).
- Unhandled `500` errors never leak stack traces or internal details to clients.
- Protected endpoints fail closed with `401 UNAUTHORIZED` until a real Better Auth session resolver is configured.

## Remaining items for Phase 05

- Create a real Cloudflare D1 database ID, replace the placeholder ID in `wrangler.jsonc`, and apply `drizzle/0000_adorable_weapon_omega.sql`.
- Wire Better Auth D1 adapter + Google OAuth credentials (`BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).
- Bind `KV_CACHE` namespace ID if edge rate limiting is desired in production.
- Add Cloudflare R2 presigned upload/download flow for media binaries.
