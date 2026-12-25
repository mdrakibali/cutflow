# Cutflow

Cutflow is an AI-powered mobile video editing application in development for Android and iOS. Phase 01 provides the Expo entry screen, a shared API contract, and a local Hono Worker with one health endpoint.

## Run locally

Use Node.js 24 LTS and npm 11. Install from the repository root.

```bash
npm ci
cp apps/mobile/.env.example apps/mobile/.env
npm run dev:api
```

Run the health check and start Expo in separate terminals.

```bash
curl -fsS http://127.0.0.1:8787/api/v1/health
npm run dev:mobile
```

The health response is `{"status":"ok","service":"cutflow-api"}`. Set the correct API origin for your emulator or device using the [development guide](docs/development-guide.md).

## Workspaces

| Workspace                    | Responsibility                                                  |
| ---------------------------- | --------------------------------------------------------------- |
| `apps/mobile`                | Expo, React Native, Expo Router, and the typed HTTP client      |
| `apps/api`                   | Hono routes, Cloudflare Worker config, and Worker runtime tests |
| `packages/contracts`         | Shared API paths, types, and portable runtime guards            |
| `packages/typescript-config` | Shared strict TypeScript options                                |

Use `npm run check` for architecture, lint, type checking, and tests. Use `npm run format` to apply Prettier, `npm run format:check` to verify formatting, and `npm run build:api` for the local Wrangler dry run.

- [Architecture](docs/architecture.md)
- [Mobile architecture](docs/mobile-architecture.md)
- [Development guide](docs/development-guide.md)
- [Project roadmap](docs/project-roadmap.md)
- [Phase 01 completion report](docs/phases/phase-01-foundation.md)
- [Phase 02 design implementation](docs/phases/phase-02-design.md)
- [Phase 02.1 mobile architecture refactor](docs/phases/phase-02-1-mobile-architecture.md)
- [Phase 02.2 mobile UI polish](docs/phases/phase-02-2-ui-polish.md)
- [Project instructions](AGENTS.md)
