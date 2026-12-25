# Backend

- Follow the functional layered modular architecture (`Routes -> Controller -> Service -> Repository`) under `apps/api/src/modules/<feature>/`.
- Use standalone named exported functions (no class-based controllers, services, or repositories; no large exported service/repository objects).
- Use `OpenAPIHono<AppContext>({ defaultHook })` and `createRoute()` from `@hono/zod-openapi`. Mount feature routers in `src/routes/v1/index.ts` and version routers in `src/routes/index.ts`.
- Controllers stay thin, wrap handlers with `catchAsync<typeof route, AppContext>`, import route types with `import type`, read validated inputs via `c.req.valid(...)` without manual casts, and respond with `sendResponse(c, { statusCode: StatusCodes.*, message, data, meta })`.
- Services hold business logic, ownership checks, and throw `ApiError`—no HTTP context and no direct Drizzle queries.
- Repositories hold Drizzle ORM queries receiving `(db: Database, ...)`—no HTTP context.
- Cutflow uses **Cloudflare D1** with **Drizzle ORM (`drizzle-orm/d1`)** and SQLite migrations under `apps/api/drizzle/`. Do not introduce Neon/PostgreSQL/Hyperdrive unless approved by the owner.
- Use `*.validation.ts` for Zod OpenAPI schemas (`*Payload` inferred types) and `*.interface.ts` for domain DTOs. Prohibit `any`.
- Emit structured JSON object logs with event name, request ID, status, and duration. Never log bodies, query strings, credentials, or secrets.
- Exact-origin CORS applies strictly in `development` mode.
