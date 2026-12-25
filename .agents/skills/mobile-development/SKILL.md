---
name: mobile-development
description: Change Cutflow Expo Router entries, React Native feature code, native configuration, the mobile API client, or client state.
---

# Cutflow mobile development

Read the mobile and coding standards rules and the mobile architecture guide. Trace the entry in `apps/mobile/src/app` and compose the screen there. Put reusable screen sections and feature-owned logic in their own modules. Keep state local until a genuine shared-state requirement arises.

Use NativeWind utilities and the existing Tailwind theme. Keep one component per file and put props, hooks, utilities and data in their owner directories. Import from the original module. Check the 250-line budget and run `npm run check:architecture`. Document any native style exceptions and compare styling changes with the approved render references.

Import wire contracts from `@cutflow/contracts`. Narrow response JSON before use and handle configuration, network, HTTP, and invalid-response failures at the caller. Keep `EXPO_PUBLIC_API_URL` an origin and treat its value as public.

For native dependencies, use the Expo SDK-aligned installer in the mobile workspace and verify with the config and dependency scripts. Start Metro and report separately which native platforms actually ran. Use approved Figma frames only once the corresponding design work is authorized.
