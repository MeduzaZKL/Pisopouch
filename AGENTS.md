This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## UI changes

- Preserve the existing screen layout and visual design by default. Extend the established design system instead of introducing a new look unless the user explicitly asks for a redesign.
- When a request is limited to visual changes, keep behavior, data, navigation, and screen structure unchanged. Make only the requested appearance changes.
- If the user asks to restore the original design, revert the visual changes from that request and retain the original layout and styling.

## Color system

- Use the shared tokens in `src/theme/colors.ts` for app surfaces, text, accents, status states, and category colors. Do not introduce one-off hex colors when a palette token fits.
- Use `accentSoft` for subtle blue fills; `teal` for positive/success states; `amber` for caution or low-budget states; and `red` for destructive or over-budget states. Keep blue, purple, and coral for distinct category or illustration accents.
- Pair status colors with labels or icons so meaning is never conveyed by color alone. Keep text contrast accessible, especially for text placed on colored surfaces.
- Update shared tokens first when changing the palette, and migrate relevant hard-coded colors to tokens so screens stay consistent across iOS, Android, and web.

### Example palette

| Token | Example | Use |
| --- | --- | --- |
| `base` | `#F2F2F4` | Light gray page background |
| `card` | `#FFFFFF` | Cards and raised surfaces |
| `ink` | `#101319` | Primary text |
| `inkSoft` | `#5B606B` | Muted text |
| `accent` | `#0E78B8` | Primary actions and highlights |
| `accentSoft` | `#DCEEF9` | Subtle accent backgrounds |
| `teal` | `#1E6F5C` | Positive and success states |
| `amber` | `#E9B44C` | Caution and low-budget states |
| `red` | `#B3261E` | Destructive and over-budget states |

## Visual style

- Preserve the existing visual character: light page backgrounds, crisp white cards, soft restrained shadows, rounded surfaces, and calm accent use. Avoid gradients, heavy shadows, and broad saturated fills unless requested.

## Typography

- Use the shared `AppText` component and variants from `src/theme/typography.ts` for interface text. Avoid raw `Text` styling when a shared variant fits.
- The typeface is Nunito, with bundled files for weights 400, 500, 600, 700, and 800. Use the provided weight mapping; do not rely on the platform to synthesize missing font weights.
- Follow the shared hierarchy: `display` for standout numbers, `title` for screen titles, `heading` for section and row titles, `body` for supporting copy, `label` for controls, and `caption` for compact metadata.
- Preserve the established size, line-height, weight, and letter-spacing scale. Use `numeric` for changing amounts and statistics so digits stay aligned.
- Keep text readable on small screens: prefer short labels, avoid shrinking text to fit, and allow longer content to wrap where needed.

## Tone

- Keep the app’s voice warm, encouraging, and practical. PisoPouch should feel like a helpful companion for managing a small daily budget.
- Use plain, concise language that is easy to scan on a phone. Prefer familiar words and specific next steps.
- Be supportive and nonjudgmental about spending. Avoid shame, pressure, scolding, or alarmist language.
- Keep labels and buttons action-oriented. Use playful wording sparingly so important money information stays clear.

### What to avoid

- Avoid shaming or blaming people for spending, missed goals, or broken streaks.
- Avoid jargon, long explanations, vague instructions, and unnecessary exclamation marks.
- Avoid urgency or fear-based language for routine budget states. Make warnings calm and explain what the user can do next.
- Avoid jokes or playful copy that could make money totals, errors, or destructive actions harder to understand.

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
