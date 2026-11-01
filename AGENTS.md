This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## UI changes

- Preserve the existing screen layout and visual design by default. Extend the established design system instead of introducing a new look unless the user explicitly asks for a redesign.
- When a request is limited to visual changes, keep behavior, data, navigation, and screen structure unchanged. Make only the requested appearance changes.
- If the user asks to restore the original design, revert the visual changes from that request and retain the original layout and styling.

## Color system and visual style

- Use the shared tokens in `src/theme/colors.ts` for app surfaces, text, accents, status states, and category colors. Do not introduce one-off hex colors when a palette token fits.
- Keep the palette warm and approachable: paper-like cream `base` (#F5F4EE), white `card`, deep leafy green `accent` (#18734E), dark green-tinted `ink` (#1B241E), and muted gray-green `inkSoft` (#59645B).
- Use `accentSoft` for subtle green fills; `teal` for positive/success states; `amber` for caution or low-budget states; and `red` for destructive or over-budget states. Keep blue, purple, and coral for distinct category or illustration accents.
- Pair status colors with labels or icons so meaning is never conveyed by color alone. Keep text contrast accessible, especially for text placed on colored surfaces.
- Preserve the existing visual character: light page backgrounds, crisp white cards, soft restrained shadows, rounded surfaces, and calm accent use. Avoid gradients, heavy shadows, and broad saturated fills unless requested.
- Update shared tokens first when changing the palette, and migrate relevant hard-coded colors to tokens so screens stay consistent across iOS, Android, and web.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
