# Phase 02.1 — Mobile architecture refactor

## Starting audit

The baseline is `86ea020` plus the existing local formatting and Phase 02 report updates. The audit covered all 55 tracked mobile files, including 47 TypeScript source files and 18 Expo Router entries and layouts. Native styling rules appeared in 22 modules. Six mobile source files exceeded 250 physical lines.

| Oversized source | Baseline lines |
| --- | --- |
| Shared UI primitives | 402 |
| Editor timeline | 357 |
| Project studio | 348 |
| Media gallery | 302 |
| Camera recording screen | 287 |
| Clip ordering screen | 263 |

The shared primitive, screen, media, workflow and settings modules group several components together. The studio screen also defines three independent components. Inline prop types, screen fixtures, media conversion, playback helpers and the project context are mixed with rendering code. Seventeen route modules contain only a re-export. The API client and public environment parser are app-wide responsibilities.

## Refactoring checklist

- [x] Audit the workspace, rules, dependencies, route inventory and Phase 02 reference captures.
- [ ] Configure SDK-compatible NativeWind and move static styling to utilities and centralized design tokens.
- [ ] Split components and move props, feature types, state, services, utilities and sample data into their owning modules.
- [ ] Consolidate export-only route wrappers and update imports directly to their source modules.
- [ ] Enforce the source line limit and mobile architecture rules in the root quality checks.
- [ ] Update the project rules, skills and architecture documentation.
- [ ] Verify types, lint, formatting, tests, both platform configurations and bundles, navigation, and all 20 visual states against the baseline.
