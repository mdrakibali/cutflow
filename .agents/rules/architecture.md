# Architecture

- Applications may import declared shared package exports. Keep app-to-app imports, shared-to-app imports, and deep workspace imports out of the dependency graph.
- `@cutflow/contracts` owns versioned wire DTOs, route constants, and portable guards. Keep that package free of environment access and React Native, Hono, or platform-specific types.
- Keep Expo Router entries focused on screen composition. Put feature-owned behavior in `apps/mobile/src/features/<feature>/` and follow the [mobile architecture](../../docs/mobile-architecture.md). Use `apps/api/src/modules/<module>/` when a backend capability needs validation or business logic beyond routing.
- Keep media orchestration in the Worker and plan rendering as separately operated compute. See [architecture](../../docs/architecture.md) for future services and decision gates.
