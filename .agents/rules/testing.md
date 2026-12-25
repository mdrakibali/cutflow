# Testing

- Run `npm run check` and `npm run format:check` from the root. The root check runs the architecture validator before ESLint, TypeScript and tests. Use `npm run check:architecture` for focused architecture feedback. Run the Worker dry run when touching the Worker, config, or its dependencies.
- Backend tests run in the Cloudflare Vitest runtime. Cover public paths, status and body, and relevant error or CORS behavior. Keep fixtures local.
- For Expo config and dependency changes, run the config and compatibility scripts and start Metro. Use a supported Android and iOS environment for native behavior. Record unavailable platforms separately from tooling failures.
- Claim a check passed only when it ran successfully. Review new files as well as tracked changes.
