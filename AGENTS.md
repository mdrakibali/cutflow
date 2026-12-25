# Cutflow project instructions

Cutflow is an AI-powered mobile video editor for Android and iOS. Phase 01 establishes the npm monorepo, Expo entry screen, shared contracts, and local Cloudflare Worker health endpoint. Begin a later phase only after the owner approves its scope and supplies the applicable design or requirements.

## Start here

1. Inspect the working tree and branch. Read the [README](README.md), the active phase report for the approved work, and the relevant sections of the [architecture](docs/architecture.md).
2. Read [coding standards](.agents/rules/coding-standards.md) and [workflow](.agents/rules/workflow.md) for every implementation task. Load additional rules and skills according to the affected area.
3. Identify workspace ownership, contracts, and acceptance checks before editing. Update the relevant docs and record observed results at handoff.

| Task                                                          | Additional rules                                                                                                |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Workspace, package, contract, or feature boundaries           | [Architecture](.agents/rules/architecture.md)                                                                   |
| Expo routes, components, client, state, or native SDK changes | [Mobile](.agents/rules/mobile.md), [Testing](.agents/rules/testing.md)                                          |
| Hono routes, validation, middleware, or Worker bindings       | [Backend](.agents/rules/backend.md), [Security](.agents/rules/security.md), [Testing](.agents/rules/testing.md) |
| Environment, credentials, browser origins, or media access    | [Security](.agents/rules/security.md)                                                                           |
| Review and phase handoff                                      | All affected rules, including [Testing](.agents/rules/testing.md)                                               |

## Boundaries and coding standards

- `apps/mobile` owns Expo Router and user experience. `apps/api` owns the Hono HTTP API and asynchronous media job orchestration. `apps/api` uses **Cloudflare D1** with **Drizzle ORM (`drizzle-orm/d1`)** as Cutflow's primary database (do **not** introduce Neon, PostgreSQL.js, or Hyperdrive). Keep FFmpeg rendering in separate compute (`apps/processor`).
- Use only declared workspace exports. Put wire types, route constants, and portable runtime guards in `@cutflow/contracts`. Share TypeScript settings through `@cutflow/typescript-config`.
- Use strict TypeScript, explicit type imports, kebab-case filenames, and named exports where framework conventions permit. Validate data at HTTP and client JSON boundaries. Keep manually maintained source files within 250 physical lines. Run the root architecture, ESLint, and Prettier checks.
- Treat every `EXPO_PUBLIC_*` variable as public. Keep credentials and raw media out of Git, mobile code, and logs. Keep real local environment files ignored and track safe examples.

For mobile work, use NativeWind utilities with centralized colors, border widths, spacing and typography tokens. Keep surfaces free of decorative shadows and elevation. Use shared bottom sheets for brief contextual tasks, centered confirmations for destructive actions, and system permission prompts. Keep one component per file and import from the implementation module. Follow the [mobile rules](.agents/rules/mobile.md) for feature ownership, extraction and exceptions, and the [mobile architecture](docs/mobile-architecture.md) for the styling pipeline.

## Skill routing

| Skill                                                                    | Use when                                                                                           |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| [mobile-development](.agents/skills/mobile-development/SKILL.md)         | Changing Expo routes, native configuration, the mobile API client, or state ownership              |
| [backend-development](.agents/skills/backend-development/SKILL.md)       | Changing Hono routes, contracts, validation, HTTP errors, or API tests                             |
| [cloudflare-development](.agents/skills/cloudflare-development/SKILL.md) | Changing Wrangler, Worker runtime behavior, bindings, or async infrastructure                      |
| [feature-development](.agents/skills/feature-development/SKILL.md)       | Planning or implementing an approved capability that spans routes, features, modules, or contracts |
| [code-review](.agents/skills/code-review/SKILL.md)                       | Reviewing a change for correctness, workspace isolation, runtime issues, or release readiness      |

The Markdown role definitions in `.agents/agents/` describe scope and deliverables for architect, mobile engineer, backend engineer, and reviewer. Execution and delegation depend on the host and explicit authorization.

## Verification and handoff

Run `npm run check` and `npm run format:check` from the root. For Worker changes, run `npm run build:api` and smoke-test changed routes locally. For Expo dependency or configuration changes, run the mobile config and compatibility checks, start Metro, and record native-device verification separately. Inspect new files alongside tracked changes and run `git diff --check`.

Treat `main` as the stable branch and `development` as integration. Follow the workflow rule for new task branches and preserve existing work. Commit, push, merge, deployment, and provisioning require owner authorization.

Update the active phase report with scope delivered, architecture decisions, commands and observed results, limitations, and pending decisions. Stop at the phase boundary and wait for the owner's next instruction.
