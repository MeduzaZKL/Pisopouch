# PisoPouch — actual app promo

1080 × 1920 · 30 fps · 900 frames / 30 seconds. Ranges include the first frame and exclude the final frame.

| Frames | Scene | Action |
| --- | --- | --- |
| 0–120 | Hook | Heavy spring title, swinging thread, Kuwi and floating expense stickers |
| 120–300 | Plan | Actual Expo amount-entry screen: 1 → 10 → 100 → 1000; actual Summary screen shows ₱160 per school day |
| 300–480 | Log | Camera closes in on the actual Home screen; tap cue at frame 360; real budget engine drives ₱160 → ₱145 |
| 480–660 | Notice | More spending drives ₱145 → ₱35 in the real app; app status becomes Running low; promo border turns #FF3B30 |
| 660–900 | Purpose | Actual Streak screen with seven check-ins, moving phone, tagline, fire, Kuwi, confetti and Download Free |

## Run

From this folder:

1. `npm install`
2. `npm run build:app` (bundles the repository's actual Expo application)
3. `npm run build:audio` (recreates the original synth score and interaction sounds)
4. `npm run dev -- --no-open`

Select **PisoPouch** for the video. Select **TryTheApp** to use the real application in Studio: log an expense, undo it, open Stats, change the allowance or use the keypad. Paused video screens are also live; scrubbing restores their scripted demo state. The final Download Free element is a video CTA, not a store URL.

## How the real app is used

`LiveApp.tsx` embeds a compiled Expo web build. It contains the real Router screens, fonts, components, Zustand stores, leather pouch, quick-log buttons, and budget calculations. No user screenshots, captured screen images or handwritten replacements of app screens are used.

`src/features/video/useVideoDemo.ts` in the parent application is enabled only for `EXPO_PUBLIC_VIDEO_DEMO=1`. It sets in-memory demo fixtures for each requested frame and acknowledges navigation, loaded route content, fonts and images. Normal builds do not mount the controller. Demo persistence is replaced with in-memory storage so video interactions never write to saved app data. The sample uses a ₱15 Jeepney fare, ₱1,000 weekly allowance minus ₱200 fixed costs over five school days, and a ₱160 daily allowance for the Home demonstration. The warning's outer red border is an editorial callout; the inner status is the app's own budget feedback.

Expo's exported base URL tokens are relocated by `scripts/build-app.mjs` so resources and navigation work under Remotion's generated static-asset path. The generated `public/live-app` directory is ignored by Git and should be rebuilt after changing application code.

Shared design tokens and output scaling are in `src/design.tsx`; camera, tap cues and stickers are in `src/motion.tsx`. The frame-driven motion and original synth score work without internet access after dependencies and the app bundle have been built. Native decorative animations inside the live application retain their app behavior; balance count-ups and route entrances are made frame-compatible only in demo builds.

## Validate / export

`npm run lint` checks the video with ESLint and TypeScript. Run `npm run lint` and `npm run typecheck` at the parent app root too.

To export when requested: `npx remotion render src/index.ts PisoPouch out/pisopouch.mp4`.
