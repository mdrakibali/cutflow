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
- [ ] Verify real Android and iOS runtime behavior, including layouts, blur, camera, media picker and keyboard insets, when devices or simulators are available.

## Delivered structure

The resumed audit covered 112 mobile paths, including 105 manually maintained source files and configuration scripts. The root gate covers 119 source files, including 101 modules under `apps/mobile/src/`. Against `86ea020`, the phase modified 23 mobile paths in place, added 81, moved two, and removed or consolidated 24. That gives 106 changed paths that exist after the refactor. The original three JPEG assets are byte-for-byte identical. The longest mobile file is `src/app/clip-order.tsx` at 232 physical lines. There are zero source files over 250 lines.

- All 17 Expo Router re-export stubs became route components. The 17 former feature screen files were consolidated into their routes. The 20 design states retain their paths and navigation.
- The shared UI groups were split into single-component modules. The mobile source contains 30 component modules under `components/`, including the studio actions, tabs and recent projects, and the editor's timeline track and toolbar. The routes and project provider have their own component files.
- Six hook modules own design references, project context and state, gallery selection, camera recording and playback subscriptions. Utilities own class composition, gallery thumbnails, project duration and video playback updates. Device-library selection and preferences persistence use service modules.
- Twelve type and declaration modules provide shared or feature-local contracts, including component props, project state, media and timeline types, export route parameters, and Expo CSS and asset declarations. The resumed pass extracted the export route's inline parameter type into its feature. The emitted JavaScript matched the previous route verbatim.
- The root validator runs in `npm run check`. It checks source length, component count, standalone functions and data, type and hook placement, source imports, re-exports, stylesheet location and static inline styles. A valid fixture passed at the 250-line boundary and 15 expected diagnostic assertions passed on isolated invalid fixtures, including a wrapped component's inline props and a mixed static and runtime style array. Feature ownership, token usage and the native exceptions were also reviewed in source.
- `AGENTS.md`, the mobile, architecture, coding and testing rules, and the mobile-development, feature-development and code-review skills now describe the permanent boundaries. The [mobile architecture guide](../mobile-architecture.md) describes the pipeline and native styling exceptions.

## Build compatibility

This workspace uses Expo SDK 58.1.5 and React Native 0.88.2. NativeWind `5.0.0-rc.2` and `react-native-css` `4.0.0-rc.1` are pinned as a pair. Tailwind CSS and its PostCSS plugin are pinned at `4.3.5`. Metro loads PostCSS from `postcss.config.js`. The utility output is unlayered so the Expo browser preview preserves the established React Native Web style precedence. [NativeWind SDK 58 release notes](https://github.com/nativewind/nativewind/releases)

The first native export reproduced the Lightning CSS deserialization failure with `1.33.0`. The root and mobile development dependencies and the scoped CSS engine override pin `1.30.1` so the compiler resolves the intended version in the npm workspace. Vitest’s Vite dependency retained its `1.33.0` version. [NativeWind installation guidance](https://www.nativewind.dev/v5/getting-started/installation)

## Verification results

| Check                                         | Observed result                                                                                                                                                                               |
| --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check:architecture`                  | Passed for 119 repository source files and 101 mobile source modules. Zero files exceed 250 physical lines.                                                                                   |
| `npm run check`                               | Architecture, ESLint and TypeScript passed. All five existing Worker tests passed.                                                                                                            |
| `npm run format:check` and `git diff --check` | Passed.                                                                                                                                                                                       |
| Expo configuration and dependency validation  | Expo public and introspected config resolved Android and iOS permissions. `expo install --check` passed with network access. The existing dependency pins were retained.                      |
| `expo export --platform android` and `ios`    | Separate final Metro exports exited successfully and produced a Hermes bundle of about 4.6 MB for each platform.                                                                              |
| Navigation and interactions                   | Six browser scenarios passed, covering onboarding, media selection and ordering, analysis routing, editor controls and captions, export and sharing routes, and settings and model selection. |
| Reference viewport                            | All 20 states loaded fonts and images at 390 × 844 and matched the Phase 02 Expo screenshots pixel for pixel. Each current capture was also reviewed next to the archived Figma frame.        |
| Compact and large viewports                   | Seven of eight captures at 320 × 700 and all four at 430 × 932 matched the baseline pixel for pixel. At 320 × 700 three pixels in Welcome's glass preview differed by one channel value.      |
| Native device checks                          | Pending on both platforms. ADB showed no connected Android devices, the Android SDK listed no usable emulator, and this Linux host has no iOS Simulator.                                      |

## Browser comparison by screen

Each row records a fresh 390 × 844 Expo browser capture against the Phase 02 browser baseline. The adjacent Figma comparisons use the archived approved frames listed in the [Phase 02 screen inventory](phase-02-design.md#screen-inventory). The differences in system bars, simulated safe-area spacing, icon shapes, shadows and translucency are also visible in the Phase 02 browser captures.

| Screen state            | Evidence file in `comparison/` | Phase 02 browser baseline                              |
| ----------------------- | ------------------------------ | ------------------------------------------------------ |
| Splash                  | `splash.png`                   | Pixel-identical                                        |
| Welcome                 | `welcome.png`                  | Pixel-identical, typography and line spacing rechecked |
| Empty studio            | `empty-studio.png`             | Pixel-identical                                        |
| Project studio          | `project-studio.png`           | Pixel-identical                                        |
| Media permission        | `media-permission.png`         | Pixel-identical                                        |
| Gallery with selections | `gallery.png`                  | Pixel-identical, typography and line spacing rechecked |
| Clip order              | `clip-order.png`               | Pixel-identical                                        |
| Recording               | `record.png`                   | Pixel-identical                                        |
| Automatic edits         | `auto-edits.png`               | Pixel-identical                                        |
| Analysis progress       | `analysis.png`                 | Pixel-identical                                        |
| Interrupted analysis    | `interrupted-analysis.png`     | Pixel-identical                                        |
| Timeline                | `timeline.png`                 | Pixel-identical                                        |
| Before and after        | `compare.png`                  | Pixel-identical                                        |
| Captions                | `captions.png`                 | Pixel-identical                                        |
| Export settings         | `export-settings.png`          | Pixel-identical                                        |
| Rendering               | `rendering.png`                | Pixel-identical                                        |
| Export saved            | `export-saved.png`             | Pixel-identical                                        |
| Share                   | `share.png`                    | Pixel-identical                                        |
| Settings                | `settings.png`                 | Pixel-identical                                        |
| AI model comparison     | `ai-models.png`                | Pixel-identical                                        |

The resumed evidence archive `apps/mobile/.expo/phase-02-1-resume-visual-checks.zip` includes 32 current captures, 20 Figma pairs, five contact sheets, pixel comparison data and the six interaction results. The original Phase 02 and Phase 02.1 archives are also available in the Git-ignored `.expo` directory.

The [mobile architecture guide](../mobile-architecture.md#native-style-exceptions) records the platform API and runtime style values retained by design. The API and shared package source trees match the starting revision.
