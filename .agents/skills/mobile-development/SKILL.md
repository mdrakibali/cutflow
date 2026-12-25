---
name: mobile-development
description: Change Cutflow Expo Router entries, React Native feature code, native configuration, the mobile API client, or client state.
---

# Cutflow mobile development

Read the mobile and coding standards rules and the mobile architecture guide. Trace the entry in `apps/mobile/src/app` and compose the screen there. Put reusable screen sections and feature-owned logic in their own modules. Keep state local until a genuine shared-state requirement arises.

Apply the mobile rules to each touched route and feature. Reuse existing theme tokens and put each extracted component, hook, type, utility, constant and data module under its owner. Check callers for direct imports and remove wrappers once their callers use the source modules. Run `npm run check:architecture` for the source line budget and automated mobile checks. Review the remaining style props against the documented native exceptions and compare styling changes with the approved render references.

Reuse neutral border tokens, shared spacing and typography, and NativeWind utilities. Keep decorative shadows out of surfaces and controls. Compose contextual overlays with `BottomSheet` and `ChoiceSheet`, and use `ConfirmationDialog` for destructive decisions. Verify focus, small viewports, keyboard input, scrolling, and each supported dismissal path when changing an overlay.

Import wire contracts from `@cutflow/contracts`. Narrow response JSON before use and handle configuration, network, HTTP, and invalid-response failures at the caller. Keep `EXPO_PUBLIC_API_URL` an origin and treat its value as public.

For native dependencies, use the Expo SDK-aligned installer in the mobile workspace and verify with the config and dependency scripts. Start Metro and report separately which native platforms actually ran. Use approved Figma frames only once the corresponding design work is authorized.
