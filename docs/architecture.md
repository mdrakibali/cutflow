# Architecture

## Phase 01

```mermaid
flowchart LR
    Mobile["Expo mobile app"] -->|"HTTP /api/v1"| API["Hono on Cloudflare Workers"]
    Mobile -. imports .-> Contracts["@cutflow/contracts"]
    API -. imports .-> Contracts
    Mobile -. extends .-> Config["@cutflow/typescript-config"]
    API -. extends .-> Config
    Contracts -. extends .-> Config
```

The mobile app owns native navigation, display, client state, and the API client. Its entry screen displays Cutflow. The typed client provides `getHealth()` for consumers and distinguishes configuration, transport, HTTP, and invalid-response errors. Health checks remain independent of startup.

The Worker owns the public API, validation, safe errors, request correlation, and future job orchestration. The only application endpoint is `GET /api/v1/health`. It reports Worker liveness and returns uncached JSON. Worker middleware generates an `X-Request-Id` and emits structured logs with an event name, request ID, method, status, and duration for completed requests. The centralized failure handler returns a safe message and the request ID.

`@cutflow/contracts` exposes the route prefix and path, health response and guard, and error envelope. The Expo and Worker toolchains bundle its TypeScript source from the exported entry. It has no runtime dependencies. `@cutflow/typescript-config` shares strict settings. Each app owns its runtime-specific TypeScript configuration. Workspace imports use package exports and follow the dependency graph shown above.

### Future folder conventions

| Area                                                  | Ownership                                                                                    |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `apps/mobile/src/app/`                                | Thin Expo Router entries and layouts                                                         |
| `apps/mobile/src/features/<feature>/`                 | Feature components, hooks, and services that belong to one capability                        |
| `apps/mobile/src/{components,hooks,lib,types,utils}/` | App-wide code with shared consumers. The HTTP client lives in `lib/`.                        |
| `apps/mobile/src/{config,stores}/`                    | Public configuration and, when needed, genuinely shared client state with Zustand            |
| `apps/mobile/assets/`                                 | Approved native assets and design exports when introduced                                    |
| `apps/api/src/{routes,middleware,config}/`            | Versioned routes, cross-cutting HTTP behavior, and runtime binding access                    |
| `apps/api/src/modules/<module>/`                      | Feature-owned validation and services. Add repository adapters when persistence is approved. |
| `apps/api/src/{lib,types,utils}/`                     | Shared Worker utilities and local types                                                      |
| `apps/api/tests/`                                     | Worker runtime tests for public routes, contracts, and relevant errors                       |

Add folders when they have an owner and content. At future route boundaries, validate untrusted parameters, query values, and JSON before invoking the service. Map malformed input to a typed HTTP 400 response and test its wire shape. Pick a schema library when an approved endpoint requires it. The current health route accepts no application inputs.

## Infrastructure roadmap

The binding and secret names below are proposals. Phase 01 uses `APP_ENV` and optional `DEV_CORS_ORIGINS`. The local Worker requires no credentials.

| Integration                      | Intended use                                                                 | Proposed name                                                      |
| -------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Cloudflare R2                    | Private source media and render artifacts with scoped access                 | `MEDIA_BUCKET`                                                     |
| Cloudflare D1                    | Candidate for project and job metadata, pending database architecture review | `DB`                                                               |
| Cloudflare Queues                | Asynchronous job submission and background processing                        | `MEDIA_JOBS`                                                       |
| Cloudflare Workflows             | Durable orchestration for multi-step jobs                                    | `MEDIA_WORKFLOW`                                                   |
| Cloudflare Containers and FFmpeg | Candidate rendering runtime to evaluate with representative jobs             | `RENDER_CONTAINER`                                                 |
| External AI APIs                 | Transcription and video analysis after provider and privacy review           | `TRANSCRIPTION_API_KEY`, `VIDEO_ANALYSIS_API_KEY` (Worker secrets) |

When media features are approved, the API Worker can authorize a job, allocate scoped media access, and enqueue a job ID. The queue and workflow can coordinate analysis and rendering through dedicated compute. Pass references to private objects between stages and keep raw bytes and FFmpeg execution outside Worker HTTP requests. Write artifacts back to object storage and make job status available through a versioned API. Define idempotency, retries, cancellation, access control, and retention before integrating user media. Select a render runtime after measuring representative formats, job durations, and resource needs.

## Framework references

- [Expo SDK 58 release](https://expo.dev/changelog/sdk-58)
- [Expo Router installation](https://docs.expo.dev/router/installation/)
- [Expo npm monorepos](https://docs.expo.dev/guides/monorepos/)
- [Hono on Cloudflare Workers](https://hono.dev/docs/getting-started/cloudflare-workers)
- [Cloudflare Worker local development](https://developers.cloudflare.com/workers/local-development/)
- [Cloudflare Worker Vitest integration](https://developers.cloudflare.com/workers/testing/vitest-integration/)
