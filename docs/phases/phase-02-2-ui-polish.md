# Phase 02.2 — Mobile UI polish

The approved Phase 02.1 design and its 20 screen states define the baseline for this phase. The owner approved removing decorative shadows and using subtle solid borders to separate surfaces.

## Changes

- Audited the Expo routes, 25 shared UI components, five feature components and the Tailwind theme. Removed the two shadow tokens and their uses in `Glass`, `Action` and `IconAction`. Removed the `raised` prop and the shadow entries in Tailwind class merging.
- Reused the `divider` color for card outlines, secondary actions and boxed icon controls. Frosted overlays retain the `glass-edge` color and native blur behavior. The primary button gradient and the lavender protected-footage notice provide separation through their fills. The notice retains its border width with a transparent stroke to preserve its layout.
- Preserved the light theme, spacing, type, corners, assets, navigation and semantic borders for selected and error states.
- Updated `AGENTS.md`, the mobile rules and the mobile architecture guide with the surface styling policy.

## Checklist

- [x] Audit the 20 screen states and shared UI styling.
- [x] Remove decorative shadows, consolidate surface borders and document the rules.
- [x] Run the root architecture, ESLint, TypeScript and Worker test checks.
- [x] Review all 20 browser screen states and navigation against the Phase 02.1 baseline.
- [x] Run the final formatting and Git whitespace checks.
- [ ] Verify the native appearance on Android and iOS hardware or simulators.

## Browser verification

| Screen states                                                      | Reference viewport result                     |
| ------------------------------------------------------------------ | --------------------------------------------- |
| Splash, Welcome, Empty Studio, Project Studio                      | Layout and content preserved, shadows removed |
| Media Permission, Gallery, Clip Order, Recording                   | Layout and content preserved, shadows removed |
| Automatic Edits, Analysis Progress, Interrupted Analysis, Timeline | Layout and content preserved, shadows removed |
| Before and After, Captions, Export Settings, Rendering             | Layout and content preserved, shadows removed |
| Export Saved, Share, Settings, AI Model Comparison                 | Layout and content preserved, shadows removed |

Reviewed each 390 × 844 screenshot next to its Phase 02.1 capture. Eight captures at 320 × 700 and four at 430 × 932 also matched their baseline text, fonts, image diagnostics and scroll dimensions. Computed styles showed zero box shadows, text shadows or drop shadows across the 32 captures. Six navigation and interaction scenarios passed, including the caption language sheet and its shadow audit.

The Git-ignored archive `apps/mobile/.expo/phase-02-2-visual-checks.zip` contains current captures, before-and-after screen pairs, contact sheets and diagnostic reports.

## Quality checks

- `npm run check` passed architecture validation for 119 source files, ESLint, TypeScript and all five Worker tests.
- `npm run format:check` and `git diff --check` passed.
- Separate `expo export` runs produced Android and iOS Hermes bundles. ADB listed no attached devices, the Android emulator listed no AVDs, and the Linux host had no iOS Simulator. Device-level appearance and blur verification remain open.

## Comprehensive interaction refinement

The second pass uses the shadow-free Phase 02.2 browser archive as its comparison baseline. Neutral outlines now use `#E5E7EB`, frosted glass edges use `#FFFFFF`, input borders use `#D1D5DB`, and row separators use `#F1F3F5`. The default border width is 1 px. Existing purple selection and focus states, neutral fills, gradients, glass effects, assets and reference route layouts retain their design.

- Rebuilt `ChoiceSheet` on a shared `BottomSheet`. It covers the existing clip role, recording resolution, analysis, export and preference choices. The project and timeline menus moved from alerts to sheets. Media import options, the project rename form and trim guidance use the same sheet. Its modal host provides keyboard avoidance, content-driven height, a scrollable body, safe areas and reduced-motion support. Downward swipes start on the handle. Backdrop, system back and swipe dismissal respect the sheet's dismissal policy.
- Centered dialogs protect local project deletion, gallery selection clearing, unsaved captions, and unsaved scripts or active recordings. The rename form guards dirty input from passive dismissal and supports the keyboard's Done action. Deleting a project changes session state and leaves source media on the device.
- The recorder and timeline keep their dedicated routes. Local video playback pauses when its route blurs, and the local clip preview supports player fullscreen. Clip save and append flows return to the owning route. Direct entry to subroutes has a contextual back destination. Native permission requests use the camera API and system picker.
- Recording and picking block duplicate requests during transitions. Unsupported analysis, rendering, sharing and benchmarks provide inline feedback. Processing and export progress remain explicitly scoped to the development reference routes until the services exist.
- The mobile rules, architecture guide and mobile-development, feature-development and code-review skills document the shared surface and overlay patterns. The changes use the existing Expo and React Native dependencies.

### Screen audit

| Screen               | Review focus                                                                |
| -------------------- | --------------------------------------------------------------------------- |
| Splash               | Safe area, progress and transition to onboarding or studio                  |
| Welcome              | Glass overlays, compact text wrapping and entry actions                     |
| Empty Studio         | Empty state, bottom navigation and import entry                             |
| Project Studio       | Project actions, rename, delete confirmation and title truncation           |
| Media Permission     | Privacy copy, separator, continuation and back navigation                   |
| Gallery              | Import sheet, tabs, selection targets, clearing and duplicate submission    |
| Clip Order           | Reordering, role sheet, protected indicator and save destination            |
| Record               | Resolution sheet, teleprompter keyboard, camera feedback and discard guards |
| Automatic Edits      | Toggle and option rows, analysis entry and inline availability feedback     |
| Analysis Progress    | Progress status, cancel and resume-later destinations                       |
| Interrupted Analysis | Retry, preserved footage context and back destination                       |
| Timeline             | Toolbar, play and pause labels, menus and editor navigation                 |
| Before and After     | Preview selection and restore controls, labels and editor return            |
| Captions             | Text input focus, preset cards, bounded preview and discard guard           |
| Export Settings      | Four option sheets, mode selection, summary and render entry                |
| Rendering            | Progress summary, selected preview settings and cancellation                |
| Export Saved         | File details and sharing entry                                              |
| Share                | File details, inline availability feedback and completion route             |
| Settings             | Four preference sheets, row spacing and system settings entry               |
| AI Model Comparison  | Checkbox states, metrics and inline benchmark availability                  |

## Resume audit and follow-up fixes

Resumed from branch `refactor/mobile-surface-borders` at commit `3ff0945` (clean working tree; previous Codex commits `ba0f179`, `432efea`, `f94ee9b`, `3c3b1b2`, and `3ff0945` preserved intact).

- Hardened `useSheetMotion` so interrupted close animations still invoke `onClose` while mounted and avoid stuck closing state.
- Cleared `pendingClose` after invoking it in `BottomSheet` to prevent duplicate close callbacks, and changed the generic backdrop label to `Dismiss sheet`.
- Added a ref guard (`acted`) in `ConfirmationDialog` to prevent duplicate `onConfirm` / `onCancel` calls on rapid taps.
- Guarded `AppState` permission callbacks in `useRecording` against updates after unmount/cleanup.
- Guarded `captions.tsx` header `Done` action and `done()` handler with `active` when outside reference mode.
- Removed duplicate conflicting `min-h-[78px]` utility on the `Share` action cards in `share.tsx` (keeping `min-h-22`) and added `hitSlop={7}` and `FOCUS_OUTLINE` on the `Done` and card pressables.
- Extended shared `FOCUS_OUTLINE` to interactive `SettingsRow`, `Toggle`, and `Pill` controls.

### Final verification results

- `npm run check`: passed architecture checks (129 source files, 111 mobile modules, 0 files over 250 lines), ESLint (`--max-warnings 0`), TypeScript (`@cutflow/api`, `@cutflow/mobile`, `@cutflow/contracts`), and all 5 Worker Vitest tests.
- `npm run format:check`: passed across all matched files.
- `npm run check:dependencies -w @cutflow/mobile`: dependencies are up to date.
- `npm run config -w @cutflow/mobile`: valid Expo config.
- `grep` audit confirmed zero `shadow`, `elevation`, `boxShadow`, `dropShadow`, `textShadow`, or `Alert.alert` occurrences in `apps/mobile/src` and `apps/mobile/global.css`.
- Headless Chrome audit (`CUTFLOW_VISUAL_WEB=1 npm run dev:mobile -- --port 8081`) checked all 20 screens across `320 × 568`, `390 × 844`, and `430 × 932` (60 captures total): 0 horizontal overflow, 0 box/text/drop shadows, 0 broken images, 0 console errors, and 0 uncaught exceptions.
- Interactive browser checks at `390 × 844`: 8 of 9 flows passed (`settings` ChoiceSheet open, Escape dismissal, and selection; `studio` ProjectActionsSheet; `gallery` MediaImportSheet and `ConfirmationDialog` backdrop protection + Cancel; `export-settings` ChoiceSheet and navigation; `share` inline unavailable notice; `record` resolution ChoiceSheet; `timeline` Trim and Actions BottomSheets; `ai-models` inline unavailable notice). On `captions?reference=v3`, switching preset to `Bold` updated `aria-checked`, and clicking `Go back` did not show the `Discard caption changes?` modal via our synthetic web DOM click (`usePreventRemove` / `aria-label="Go back"` interaction on web should be manually verified on native and web).
- Native verification: `adb devices` listed no attached devices, `emulator -list-avds` listed no AVDs, and `xcrun`/iOS Simulator is unavailable on this Linux host. Native Android and iOS device checks remain open.
