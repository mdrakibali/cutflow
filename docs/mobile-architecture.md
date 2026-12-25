# Mobile architecture

The Expo application owns the approved Aurora Light experience, navigation and local interactions. The workspace uses Expo Router, React Native, NativeWind and Tailwind CSS. The NativeWind 5 release candidate and its CSS engine are pinned together for Expo SDK 58. [NativeWind release notes](https://github.com/nativewind/nativewind/releases)

## Source ownership

| Directory                                          | Responsibility                                                                                                                    |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                                         | File-based route components and root layout. Route components compose one screen and call feature hooks.                          |
| `src/components/ui/`                               | Shared UI controls, typography, layout, media, and NativeWind adapters.                                                           |
| `src/features/<feature>/`                          | Feature-owned components, hooks, types, utilities, constants, data and services. Create subdirectories as the feature needs them. |
| `src/{hooks,types,utils,constants,data,services}/` | App-wide code with several consumers. The API client and local preferences adapter live in `services`.                            |
| `src/stores/`                                      | React context and providers for shared client state.                                                                              |
| `assets/`                                          | Original design photos and other approved native assets.                                                                          |

Use the rules in [mobile development](../.agents/rules/mobile.md) for component size, styling and import conventions. Keep the project, clip and captions types mobile-local. Put HTTP contracts shared with the Worker in `@cutflow/contracts`.

## Styling pipeline

- `global.css` defines the Tailwind theme and reads classes from `src`. The root Expo layout imports it once.
- `postcss.config.js` loads Tailwind for Expo Metro. `metro.config.cjs` enables NativeWind for native and browser previews. The workspace pins the native compiler’s Lightning CSS dependency at `1.30.1` to preserve serialization compatibility.
- Keep class names statically discoverable. Compose variants with the `classes()` utility, which resolves conflicts between base and caller utilities. Use theme values for shared colors, type, spacing and corners. Screen-specific dimensions can use explicit utilities when the approved layout requires them.
- Use the 1 px `border` utility with `border-outline` on neutral surfaces and `border-glass-edge` on frosted glass. Use `border-input` on outlined fields and `border-b-divider` on subtle row separators. `muted-surface` preserves the approved neutral fill on controls. Primary actions retain their gradient. Selected, focused and destructive states use semantic colors.
- Expo’s gradient and blur adapters retain their native props. The device OS supplies safe areas. Browser comparison uses the same screen components with simulated representative device insets.

## Overlays and navigation

- `BottomSheet` uses React Native `Modal`, `Animated` and a handle-only gesture. It sizes to content, scrolls within the viewport, and uses modal safe areas and keyboard avoidance. `ChoiceSheet` supplies accessible selection rows. Feature sheets supply their own forms and actions.
- `ConfirmationDialog` centers destructive decisions and provides an explicit cancel button. Use `useLeaveConfirmation` to protect drafts and active recordings from route removal. Permission requests stay with the native camera and picker APIs.
- Keep the timeline, recorder and complex workflows in their existing routes. Use `WorkflowNotice` for brief feedback, and reserve progress screens for an active job or an explicitly enabled design reference.

### Native style exceptions

| Requirement                    | Native value                                                                                                                                                                  |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Android text metrics           | `Copy` disables the native font padding flag so fonts keep the established baselines.                                                                                         |
| Player and camera surfaces     | The Expo video and camera APIs receive the shared absolute-fill native style.                                                                                                 |
| Progress and timeline position | The progress fill and the playhead receive percentages derived from playback or job state.                                                                                    |
| Navigator                      | The Expo Router stack receives its background through the navigator’s `contentStyle` option.                                                                                  |
| Native design props            | Gradient stops, SVG stroke and dimensions, and input placeholder color use their native component APIs. Refer to `design-tokens.ts` for the values passed through those APIs. |

## Validation

Run `npm run check:architecture` for the line limit, component boundaries, hook and type locations, cross-directory imports, re-exports, CSS location and inline style checks. Review each module's feature ownership and design token usage alongside the automated checks. Run `npm run check` and `npm run format:check` before handoff. For styling changes, compare every affected state with its approved reference or the verified prior capture. Report native builds and native device runs separately.
