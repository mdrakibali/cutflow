# Mobile

- Preserve `src/app` for Expo Router entry files. Store mobile-only feature logic next to its feature and move reusable pieces to shared mobile folders once they have multiple callers.
- Use SDK-matched native dependencies and validate via `npm run check:dependencies -w @cutflow/mobile`. Verify Android and iOS separately when changing platform behavior.
- Keep state local to a component or feature by default. Introduce Zustand only when multiple consumers need shared client state that ordinary React ownership cannot serve cleanly.
- Treat API JSON as `unknown` until validated. Consume the typed client result and handle configuration, network, HTTP, and invalid-response failures.
- Preserve the single Cutflow entry screen during Phase 01. Defer design, navigation flows, and media dependencies until their requirements are approved.
