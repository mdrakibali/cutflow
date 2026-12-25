# Phase 02 — Mobile design implementation

## Status

Figma MCP access is verified. The approved V3 boards contain 20 device frames at 390 × 844 reference units. The frame dimensions guide visual comparison and the layouts adapt to native screen sizes. All 20 screen layouts are implemented. All 20 were compared with the approved frames in the Expo preview. Native device verification remains open.

## Figma sources

| Board                                                                                   | Board node ID | Approved frames         |
| --------------------------------------------------------------------------------------- | ------------- | ----------------------- |
| [Main Screens](https://www.figma.com/design/RcMyMO4xg6xp8XMH2Wc7KP?node-id=14-37)       | `14:37`       | 12                      |
| [Supporting Screens](https://www.figma.com/design/RcMyMO4xg6xp8XMH2Wc7KP?node-id=20-95) | `20:95`       | 8                       |
| [Design System](https://www.figma.com/design/RcMyMO4xg6xp8XMH2Wc7KP?node-id=14-919)     | `14:919`      | Aurora light foundation |

## Screen inventory

| Screen                               | Figma node | Planned route             | Implementation | Visual comparison   |
| ------------------------------------ | ---------- | ------------------------- | -------------- | ------------------- |
| Splash                               | `20:102`   | `/`                       | Implemented    | Compared in preview |
| Welcome                              | `20:125`   | `/welcome`                | Implemented    | Compared in preview |
| Empty studio                         | `20:177`   | `/studio` (empty)         | Implemented    | Compared in preview |
| Project studio                       | `14:44`    | `/studio` (populated)     | Implemented    | Compared in preview |
| Media permission                     | `20:234`   | `/media-permission`       | Implemented    | Compared in preview |
| Gallery with numbered selections     | `14:109`   | `/gallery`                | Implemented    | Compared in preview |
| Clip order and protected role        | `14:214`   | `/clip-order`             | Implemented    | Compared in preview |
| Record with teleprompter             | `14:289`   | `/record`                 | Implemented    | Compared in preview |
| Choose automatic edits               | `14:329`   | `/auto-edits`             | Implemented    | Compared in preview |
| Progress and job status              | `14:405`   | `/analysis`               | Implemented    | Compared in preview |
| Interrupted analysis                 | `20:365`   | `/analysis` (interrupted) | Implemented    | Compared in preview |
| Professional timeline and controls   | `14:467`   | `/timeline`               | Implemented    | Compared in preview |
| Before and after, cut-level restore  | `14:616`   | `/compare`                | Implemented    | Compared in preview |
| Transcript and live caption style    | `14:695`   | `/captions`               | Implemented    | Compared in preview |
| Resolution, format and render method | `14:750`   | `/export-settings`        | Implemented    | Compared in preview |
| Rendering video                      | `20:407`   | `/export` (rendering)     | Implemented    | Compared in preview |
| Output saved to gallery              | `14:819`   | `/export` (saved)         | Implemented    | Compared in preview |
| Share video                          | `20:470`   | `/share`                  | Implemented    | Compared in preview |
| Settings                             | `20:284`   | `/settings`               | Implemented    | Compared in preview |
| AI model comparison                  | `14:854`   | `/ai-models`              | Implemented    | Compared in preview |

Figma MCP found zero prototype interactions on both screen boards. Route transitions and local controls follow the visible labels and screen relationships. The app starts with splash, welcome, and studio. Media selection precedes clip ordering and automatic edit options. Editor tools open comparison, captions, and export settings. Settings links to model comparison.

## Implementation checklist

- [x] Read the repository instructions and confirm Phase 02 ownership and acceptance checks.
- [x] Connect the Figma MCP and verify read access to all three boards.
- [x] Discover all 20 V3 screen frames and record their node IDs, route dependencies, and intended transitions.
- [x] Extract colors, gradients, typography, spacing, radii, shadows, glass effects, icons, and image assets from the approved design.
- [x] Build shared design tokens and reusable React Native components before implementing screen layouts.
- [x] Retrieve design context and screenshots for all screens, download their source photo assets, implement the native layouts, and compare the rendered 390 × 844 previews with the corresponding Figma frames.
- [x] Verify route navigation, key interactions, and responsive preview layouts at representative viewport sizes.
- [ ] Verify platform-native layouts, keyboard behavior, camera, picker and blur on Android and iOS devices or simulators.
- [x] Run final project validation and record the results, visual differences, and remaining limitations.

## Design system and architecture

The mobile workspace owns all Phase 02 routes, presentation, and local interactions. Expo Router entries compose their screens and use modules from the owning feature, as described in the [mobile architecture guide](../mobile-architecture.md). The shared UI provides `Screen`, `ScreenHeader`, `Glass`, `Copy`, gradient `Action`, icon tiles, pills, switches, progress bars, media previews, selection sheets, project summaries, and job steps. The Worker and shared wire contracts retain the Phase 01 implementation.

| Design property  | Implementation                                                                                                                                                                                                                                     |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Palette          | App `#F6F7FC`, card and glass edge `#FFFFFF`, text `#232238`, secondary text `#5E6077`, brand `#6749D7`, success `#247A64`, and error `#C13C53`.                                                                                                   |
| Gradients        | Aurora screen `#F2EEFF` → `#F9FAFF` → `#EBF5FC`, with the middle stop at 52%. The foundation primary action uses `#8061F3` → `#6848D9`.                                                                                                            |
| Typography       | Bundled Manrope Bold and ExtraBold for display text. Inter Regular, Medium, SemiBold and Bold for body text and controls. The foundation reference uses 32-point headings, 14-point body text, and 15-point action labels.                         |
| Space and shape  | 20-point screen gutters, recurring 4–32 point gaps, 54-point primary controls with 15-point corners, and 18–28 point glass panels. Screen content can scroll on smaller devices.                                                                   |
| Glass and assets | Translucent white surfaces, white edges, purple-tinted shadows, and native blur on supported overlays. The three original Figma photo fills are bundled as JPEGs. Icons use native SVG shapes. The native OS supplies status and navigation areas. |

The first-run flag and preferences are persisted locally. Draft project data, captions and selected media references are held for the current session. The system picker selects local media and the camera flow requests camera and microphone access on demand. The editor exposes clip ordering and roles, playback controls, caption editing, and export option selection. Analysis, rendering, output saving, sharing and provider benchmarks require services that are unavailable in Phase 02. The development reference states let reviewers inspect those layouts without creating jobs, fabricating results in production, or uploading footage.

## Verification

Figma MCP authenticated through OAuth. The screen inventory uses the inner device frames rather than their presentation wrappers. Design context and individual screenshot references were retrieved for all 20 frames. Image exports were checked for content and dimensions before bundling.

The optional local visual preview uses the same React Native components through Expo. Start it with `CUTFLOW_VISUAL_WEB=1 npm run dev:mobile`. Reference states accept `?reference=v3` during development. `/studio` accepts `state=empty`, `/analysis` accepts `state=interrupted`, and `/export` accepts `state=complete` for the corresponding references.

| Check                                               | Observed result                                                                                                                                                                |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run check`                                     | ESLint and all workspace TypeScript checks passed. All five Worker tests passed with loopback access.                                                                          |
| `npm run format:check` and `git diff --check`       | Passed.                                                                                                                                                                        |
| Expo public and introspected configuration          | Android and iOS resolved. Android camera and audio permissions and iOS camera, microphone and photo usage descriptions were present.                                           |
| `npm run check:dependencies -w @cutflow/mobile`     | Passed using Expo SDK 58 compatibility metadata.                                                                                                                               |
| Metro and native bundles                            | Metro ran locally and Expo exported Android and iOS Hermes bundles.                                                                                                            |
| Reference viewport                                  | 20 routes and states rendered at 390 × 844 with fonts and image assets loaded.                                                                                                 |
| Responsive preview                                  | Eight screens rendered at 320 × 700 and four rendered at 430 × 932. Compact screens with long layouts exposed scrolling while keeping footer actions reachable.                |
| Navigation and interaction                          | Six preview scenarios passed covering onboarding, gallery selection and reorder, analysis, editor and captions, export and sharing, and settings and model selection.          |
| Native camera, keyboard, blur and visual comparison | ADB reported no attached device and the emulator listed no AVD. This Linux host has no iOS Simulator. Device runtime and visual verification remain pending on both platforms. |

The local archive at `apps/mobile/.expo/phase-02-visual-checks.zip` contains the 20 original references, 32 implementation captures, paired comparisons, and preview results. The `.expo` directory is ignored by Git.

The preview comparison excludes Figma’s surrounding device presentation and uses representative safe-area insets. Browser rendering cannot verify native status bars, keyboard insets, blur, or camera access on Android and iOS. Those checks require actual devices or simulators. The screenshots also retain minor differences in icon outlines, timeline and settings spacing, and the rendering of shadows and translucency.
