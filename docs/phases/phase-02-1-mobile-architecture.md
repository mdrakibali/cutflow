# Phase 02.1 — Mobile architecture refactor

## Starting audit

The baseline is `86ea020` plus the existing local formatting and Phase 02 report updates. The audit covered all 55 tracked mobile files, including 47 TypeScript source files and 18 Expo Router entries and layouts. Native styling rules appeared in 22 modules. Six mobile source files exceeded 250 physical lines.

| Oversized source        | Baseline lines |
| ----------------------- | -------------- |
| Shared UI primitives    | 402            |
| Editor timeline         | 357            |
| Project studio          | 348            |
| Media gallery           | 302            |
| Camera recording screen | 287            |
| Clip ordering screen    | 263            |

The shared primitive, screen, media, workflow and settings modules group several components together. The studio screen also defines three independent components. Inline prop types, screen fixtures, media conversion, playback helpers and the project context are mixed with rendering code. Seventeen route modules contain only a re-export. The API client and public environment parser are app-wide responsibilities.

## Refactoring checklist

- [x] Audit the workspace, rules, dependencies, route inventory and Phase 02 reference captures.
- [x] Configure SDK-compatible NativeWind and move static styling to utilities and centralized design tokens.
- [x] Split components and move props, feature types, state, services, utilities and sample data into their owning modules.
- [x] Consolidate export-only route wrappers and update imports directly to their source modules.
- [x] Enforce the source line limit and mobile architecture rules in the root quality checks.
- [x] Update the project rules, skills and architecture documentation.
- [x] Verify types, lint, formatting, tests, both platform configurations and bundles, navigation, and all 20 visual states against the baseline.

## Delivered structure

Of the 55 original mobile paths, 23 were modified in place and 26 were removed or consolidated. The result has 111 mobile paths and 104 manually maintained mobile source files. The original three JPEG assets are byte-for-byte identical. The longest mobile file is `src/app/clip-order.tsx` at 232 physical lines.

- All 17 Expo Router re-export stubs became route components. The 17 former feature screen files were consolidated into their routes. The 20 source design states retain their paths and navigation.
- The shared UI groups were split into single-component modules. Studio actions, tabs and recent projects now have their own files. The timeline track and toolbar are feature components.
- Six hook modules own design references, project context and state, gallery selection, camera recording and playback subscriptions. Utilities own class composition, gallery thumbnails, project duration and video playback updates. Device-library selection and preferences persistence use service modules.
- Eleven type and declaration modules provide shared or feature-local contracts, including component props, project state, media choices, timeline props and the Expo CSS and asset declarations.
- The root validator is part of `npm run check`. It checks source length across workspaces and mobile component count, standalone functions, component types, export-only modules and static styles. An isolated negative fixture triggered each requested rule and a valid fixture passed.
- `AGENTS.md`, the mobile, architecture, coding and testing rules, and the mobile-development, feature-development and code-review skills now describe the permanent boundaries. The [mobile architecture guide](../mobile-architecture.md) describes the pipeline and native styling exceptions.

## Build compatibility

This workspace uses Expo SDK 58.1.5 and React Native 0.88.2. NativeWind `5.0.0-rc.2` and `react-native-css` `4.0.0-rc.1` are pinned as a pair. Tailwind CSS and its PostCSS plugin are pinned at `4.3.5`. Metro loads PostCSS from `postcss.config.js`. The utility output is unlayered so the Expo browser preview preserves the established React Native Web style precedence. [NativeWind SDK 58 release notes](https://github.com/nativewind/nativewind/releases)

The first native export reproduced the Lightning CSS deserialization failure with `1.33.0`. The root and mobile development dependencies and the scoped CSS engine override pin `1.30.1` so the compiler resolves the intended version in the npm workspace. Vitest’s Vite dependency retained its `1.33.0` version. [NativeWind installation guidance](https://www.nativewind.dev/v5/getting-started/installation)

## Verification results

| Check                                         | Observed result                                                                                                                                                                                            |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check:architecture`                  | Passed for 118 repository source files and 100 mobile source modules. No file exceeds 250 physical lines.                                                                                                  |
| `npm run check`                               | Architecture, ESLint and TypeScript passed. All five existing Worker tests passed.                                                                                                                         |
| `npm run format:check` and `git diff --check` | Passed.                                                                                                                                                                                                    |
| Expo configuration and dependency validation  | Android and iOS public configuration resolved, and SDK compatibility check passed. The standalone native CSS compilation emitted 361 style keys and zero diagnostics.                                      |
| Native exports                                | Metro produced Android and iOS Hermes bundles at about 4.6 MB each.                                                                                                                                        |
| Navigation and interactions                   | Six browser scenarios passed, covering onboarding, media selection and ordering, analysis routing, editor controls and captions, export and sharing routes, and settings and model selection.              |
| Reference viewport                            | All 20 states loaded fonts and images at 390 × 844. Nineteen captures were pixel-identical to the verified prior screenshots. The timeline differed by one channel value at one pixel.                     |
| Compact and large viewports                   | All eight captures at 320 × 700 and all four at 430 × 932 were pixel-identical to the baseline.                                                                                                            |
| Native device checks                          | Android ADB reported no attached device and the emulator listed no AVD. This Linux host has no iOS Simulator. Native visual appearance, camera, picker and keyboard behavior still require device testing. |

The before-and-after captures, diagnostics and six interaction results are available locally at `apps/mobile/.expo/phase-02-1-visual-checks.zip`. This archive is ignored by Git. The [mobile architecture guide](../mobile-architecture.md#native-style-exceptions) lists the remaining platform API and runtime style values. The three original design photographs and the API and shared package source trees match the starting revision.
