---
name: backend-development
description: Change Cutflow Hono routes, worker middleware, shared API contracts, request validation, or backend tests.
---

# Cutflow backend development

Read the backend, architecture, and testing rules. Start from the wire contract and its mobile consumer. Publish portable wire types and guards via `@cutflow/contracts`.

Mount versioned routes from `apps/api/src/app.ts`. When a route accepts data, validate it before calling a module and return a typed client error for invalid input. Maintain safe error messages and the request ID across status responses. Read runtime config from Hono bindings.

Use the Workers Vitest integration to assert HTTP status, content type, wire shape, and behavior introduced by the change. Run the Worker dry-run build when changing its entry or runtime configuration.
