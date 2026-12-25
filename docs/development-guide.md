# Development guide

Use Node.js 24 LTS and npm 11. Run installs and commands from the root. Use `npm ci` to reproduce the root lockfile and `npm install` when intentionally changing workspace dependencies. Expo native tooling must match the [SDK 58 development environment](https://docs.expo.dev/get-started/set-up-your-environment/).

## Run the local stack

```bash
npm ci
cp apps/mobile/.env.example apps/mobile/.env
npm run dev:api
```

Start Expo in a separate terminal with `npm run dev:mobile`. Open the project using SDK-compatible Expo Go or a local development build. Use Android Studio for an Android emulator. Use macOS and Xcode for an iOS simulator.

Verify the Worker with `curl -i http://127.0.0.1:8787/api/v1/health`. The Worker listens on loopback by default. For the mobile API client, set `EXPO_PUBLIC_API_URL` in `apps/mobile/.env` to an HTTP(S) origin without a route suffix.

| Client                                  | Example API origin                                             | Worker listener                              |
| --------------------------------------- | -------------------------------------------------------------- | -------------------------------------------- |
| Development machine or iOS simulator    | `http://127.0.0.1:8787`                                        | Default loopback                             |
| Android Studio emulator                 | `http://10.0.2.2:8787`                                         | Default loopback via the emulator host alias |
| Physical device on the same trusted LAN | `http://192.168.1.20:8787` (substitute your computer's LAN IP) | `npm run dev:api -- --ip 0.0.0.0`            |

For a physical device, use the same reachable network for Expo and the API, and permit the local ports through the firewall as needed. Local HTTP requires a development client and device settings that allow it. Use HTTPS for deployed API origins. Reload the app after changing its public environment value.

Native React Native requests do not require browser CORS. For local browser tooling, copy `apps/api/.dev.vars.example` to `apps/api/.dev.vars` and set `DEV_CORS_ORIGINS` to the comma-separated exact caller origins. `npm run dev:api` enables development mode. Restart Wrangler after changes. See [Cloudflare environment variables](https://developers.cloudflare.com/workers/configuration/environment-variables/) for binding conventions. Keep future provider tokens in Worker secrets and supply them locally via ignored files. Expo can inline any `EXPO_PUBLIC_*` variable into the client bundle.

## Root commands

| Command                                         | Purpose                                                               |
| ----------------------------------------------- | --------------------------------------------------------------------- |
| `npm run dev:mobile`                            | Start Expo and Metro                                                  |
| `npm run dev:api`                               | Start the local Worker with Wrangler                                  |
| `npm run lint`                                  | Run ESLint across apps and packages                                   |
| `npm run format`                                | Apply Prettier                                                        |
| `npm run format:check`                          | Verify Prettier formatting                                            |
| `npm run typecheck`                             | Check TypeScript across workspaces                                    |
| `npm run test`                                  | Run backend tests with Vitest in the local Workers runtime            |
| `npm run check:architecture`                    | Check source length and mobile module boundaries                      |
| `npm run check`                                 | Run architecture, lint, typecheck, and tests                          |
| `npm run build:api`                             | Validate and bundle the Worker locally with Wrangler's dry-run option |
| `npm run config -w @cutflow/mobile`             | Resolve and inspect public Expo configuration                         |
| `npm run check:dependencies -w @cutflow/mobile` | Check dependency versions against the installed Expo SDK              |

Review the working tree and new files before handoff. Record platform tests independently of Metro startup and bundling.
