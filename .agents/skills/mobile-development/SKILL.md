---
name: mobile-development
description: Change Cutflow Expo Router entries, React Native feature code, native configuration, the mobile API client, or client state.
---

# Cutflow mobile development

Read the mobile and coding standards rules. Trace the screen from `apps/mobile/src/app` and place feature-owned logic outside the route entry. Keep state local until a shared-state requirement supports Zustand.

Import wire contracts from `@cutflow/contracts`. Narrow response JSON before use and handle configuration, network, HTTP, and invalid-response failures at the caller. Keep `EXPO_PUBLIC_API_URL` an origin and treat its value as public.

For native dependencies, use the Expo SDK-aligned installer in the mobile workspace and verify with the config and dependency scripts. Start Metro and report separately which native platforms actually ran. Use approved Figma frames only once the corresponding design work is authorized.
