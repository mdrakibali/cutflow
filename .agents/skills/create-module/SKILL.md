---
name: create-module
description: Create a new Cutflow backend feature module using the functional layered architecture, OpenAPIHono, Drizzle D1, catchAsync, and Scalar API Reference.
---

# Skill: Create Cutflow Backend Module

Use this skill when adding a feature module under `apps/api/src/modules/<feature>/`.

## Required files

```text
apps/api/src/modules/<feature>/
├── <feature>.interface.ts   # Entity types & DTOs
├── <feature>.validation.ts  # Zod OpenAPI schemas & *Payload types
├── <feature>.repository.ts  # Pure Drizzle D1 query functions (no HTTP context)
├── <feature>.service.ts     # Business logic & ownership checks (throws ApiError)
├── <feature>.controller.ts  # Thin catchAsync<typeof route, AppContext> handlers
└── <feature>.routes.ts      # OpenAPIHono router with createRoute() & defaultHook
```

## Non-negotiable rules

- Strictly functional standalone named exports; no classes, no large exported objects.
- Identical domain function names across controller, service, and repository.
- Import route types in controllers using `import type` to avoid circular runtime dependencies.
- Zero manual casting on `c.req.valid(...)`. Zero `any`.
- Use `StatusCodes` from `http-status-codes`, `sendResponse`, `ApiError`, and `getDatabase(c.env)`.
- Mount the created router inside `apps/api/src/routes/v1/index.ts`.
- Run `npm run check`, `npm run format:check`, and `npm run build:api`.
