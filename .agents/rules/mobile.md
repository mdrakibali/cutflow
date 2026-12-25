# Mobile

- Preserve `src/app` for Expo Router entries and layouts. Route components compose the screen and call feature hooks. Keep feature-owned `components`, `hooks`, `types`, `utils`, `constants`, `data`, and `services` under their feature. Use the shared equivalents and `stores` when several features need them.
- Style static layout and appearance with NativeWind `className` utilities. Keep design tokens in `global.css` and native API values in the mobile design constants. Write complete class names for every state. Use native style props only for runtime values or documented native API requirements. Avoid static `StyleSheet` declarations and browser-only styling APIs.
- Define one React component per file, including styled adapters. Put props and type declarations in the nearest owning `types` directory. Move standalone helpers, hooks and data to their owning modules. Keep component-owned handlers and lifecycle logic in the component.
- Import directly from the source using `@/` across directories. Avoid barrel files and export-only mobile modules, including route wrappers. Use a default component export for Expo Router entries.
- Use SDK-matched native dependencies and validate via `npm run check:dependencies -w @cutflow/mobile`. Verify Android and iOS separately when changing platform behavior.
- Keep state local to a component or feature by default. Introduce Zustand only when multiple consumers need shared client state that ordinary React ownership cannot serve cleanly.
- Treat API JSON as `unknown` until validated. Consume the typed client result and handle configuration, network, HTTP, and invalid-response failures.
- Preserve the approved screen layouts, navigation and interaction states during refactors. Compare rendered changes with the approved Figma or verified screen references.
