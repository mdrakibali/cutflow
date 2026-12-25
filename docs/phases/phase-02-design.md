# Phase 02 — Mobile design implementation

## Status

Figma MCP access is verified. The approved V3 boards contain 20 device frames at 390 × 844 reference units. The frame dimensions guide visual comparison and the layouts adapt to native screen sizes. Implementation and visual verification are tracked per screen below.

## Figma sources

| Board                                                                                   | Board node ID | Approved frames         |
| --------------------------------------------------------------------------------------- | ------------- | ----------------------- |
| [Main Screens](https://www.figma.com/design/RcMyMO4xg6xp8XMH2Wc7KP?node-id=14-37)       | `14:37`       | 12                      |
| [Supporting Screens](https://www.figma.com/design/RcMyMO4xg6xp8XMH2Wc7KP?node-id=20-95) | `20:95`       | 8                       |
| [Design System](https://www.figma.com/design/RcMyMO4xg6xp8XMH2Wc7KP?node-id=14-919)     | `14:919`      | Aurora light foundation |

## Screen inventory

| Screen                               | Figma node | Planned route             | Implementation | Visual comparison |
| ------------------------------------ | ---------- | ------------------------- | -------------- | ----------------- |
| Splash                               | `20:102`   | `/`                       | Implemented    | Pending           |
| Welcome                              | `20:125`   | `/welcome`                | Implemented    | Pending           |
| Empty studio                         | `20:177`   | `/studio` (empty)         | Implemented    | Pending           |
| Project studio                       | `14:44`    | `/studio` (populated)     | Implemented    | Pending           |
| Media permission                     | `20:234`   | `/media-permission`       | Implemented    | Pending           |
| Gallery with numbered selections     | `14:109`   | `/gallery`                | Implemented    | Pending           |
| Clip order and protected role        | `14:214`   | `/clip-order`             | Implemented    | Pending           |
| Record with teleprompter             | `14:289`   | `/record`                 | Implemented    | Pending           |
| Choose automatic edits               | `14:329`   | `/auto-edits`             | Implemented    | Pending           |
| Progress and job status              | `14:405`   | `/analysis`               | Implemented    | Pending           |
| Interrupted analysis                 | `20:365`   | `/analysis` (interrupted) | Implemented    | Pending           |
| Professional timeline and controls   | `14:467`   | `/timeline`               | Implemented    | Pending           |
| Before and after, cut-level restore  | `14:616`   | `/compare`                | Implemented    | Pending           |
| Transcript and live caption style    | `14:695`   | `/captions`               | Implemented    | Pending           |
| Resolution, format and render method | `14:750`   | `/export-settings`        | Implemented    | Pending           |
| Rendering video                      | `20:407`   | `/export` (rendering)     | Implemented    | Pending           |
| Output saved to gallery              | `14:819`   | `/export` (saved)         | Implemented    | Pending           |
| Share video                          | `20:470`   | `/share`                  | Implemented    | Pending           |
| Settings                             | `20:284`   | `/settings`               | Implemented    | Pending           |
| AI model comparison                  | `14:854`   | `/ai-models`              | Implemented    | Pending           |

Figma MCP found zero prototype interactions on both screen boards. Route transitions and local controls follow the visible labels and screen relationships. The app starts with splash, welcome, and studio. Media selection precedes clip ordering and automatic edit options. Editor tools open comparison, captions, and export settings. Settings links to model comparison.

## Implementation checklist

- [x] Read the repository instructions and confirm Phase 02 ownership and acceptance checks.
- [x] Connect the Figma MCP and verify read access to all three boards.
- [x] Discover all 20 V3 screen frames and record their node IDs, route dependencies, and intended transitions.
- [x] Extract colors, gradients, typography, spacing, radii, shadows, glass effects, icons, and image assets from the approved design.
- [x] Build shared design tokens and reusable React Native components before implementing screen layouts.
- [ ] For each screen, retrieve the design context and screenshot, inspect the layout and dimensions, download the required assets, implement the native screen, run relevant checks, and verify the rendered result against the Figma frame. Record each result in the screen inventory.
- [ ] Verify the complete navigation graph, safe areas, keyboard behavior, and responsive layouts across representative Android and iOS screen sizes.
- [ ] Run final validation and report visual discrepancies, unverified behavior, and remaining limitations.

## Implementation boundaries

The `apps/mobile` workspace owns the implementation. Expo Router entries belong in `src/app`, feature-owned screens and logic belong in `src/features`, and shared presentation code and approved exports belong in the mobile workspace. Authentication, media processing, and AI operations are outside the design implementation scope. The flows must reflect actual client and service availability.

## Access and baseline checks

| Check                  | Observed result                                                                                                                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Figma MCP              | The local Codex Figma MCP server authenticated using OAuth. Metadata for the three approved boards, screenshots and design context, and foundation variables were retrieved using that connection. |
| Figma fallback         | The public board URLs could not be read during the initial checkpoint. The authenticated MCP resolved this blocker.                                                                                |
| `npm run check`        | ESLint, TypeScript for all workspaces, and all five Cloudflare Worker tests passed with loopback access. In the sandbox, the Worker test runner stopped at `listen EPERM`.                         |
| `npm run format:check` | Passed with this report included.                                                                                                                                                                  |
| Git and whitespace     | `git diff --check` and the separate whitespace check for this untracked report passed. The worktree is on the initial `development` branch, which has no commits.                                  |
| Expo public config     | Resolved SDK 58 for Android and iOS.                                                                                                                                                               |
| Expo dependency check  | Reported dependencies up to date in offline mode, which Expo flags as unreliable.                                                                                                                  |
| Native verification    | iOS Simulator is unavailable on this Linux host. Android ADB could not start its loopback listener in the sandbox. Neither platform was visually verified.                                         |
