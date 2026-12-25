---
name: backend-development
description: Change Cutflow Hono OpenAPI routes, D1 Drizzle repositories, services, controllers, middleware, shared contracts, or backend tests.
---

# Cutflow backend development

Follow the functional layered modular architecture (`Routes -> Controller -> Service -> Repository`) aligned with the Your CR backend reference, using **Cloudflare D1** and **Drizzle ORM (`drizzle-orm/d1`)**.

1. Read `.agents/rules/backend.md`, `.agents/rules/security.md`, and `.agents/rules/testing.md`.
2. Keep every file under 250 physical lines with zero `any`.
3. Define feature modules in `apps/api/src/modules/<feature>/` using `*.interface.ts`, `*.validation.ts`, `*.repository.ts`, `*.service.ts`, `*.controller.ts`, and `*.routes.ts`.
4. Use `OpenAPIHono` + `createRoute()` + `defaultHook`, `catchAsync<typeof route, AppContext>`, `sendResponse`, `ApiError`, and `StatusCodes`.
5. Mount feature routers inside `apps/api/src/routes/v1/index.ts`.
6. Generate D1 migrations with `npx drizzle-kit generate` inside `apps/api` when modifying `src/db/schema/*`.
7. Verify with `npm run check`, `npm run format:check`, and `npm run build:api` (Wrangler dry-run).
