# PisoPouch

*Every Piso Has a Purpose.*

A budgeting app for Filipino students living on a small daily allowance. This build has the onboarding flow,
the home dashboard with one-tap expense logging, the design system, and the budget math.

[![App version](https://img.shields.io/github/package-json/v/MeduzaZKL/Pisopouch?filename=package.json&label=app%20version)](https://github.com/MeduzaZKL/Pisopouch/releases)
[![Encrypted APK downloads](https://img.shields.io/github/downloads/MeduzaZKL/Pisopouch/Pisopouch/Pisopouch-1.0.0-encrypted.apk?label=APK%20downloads)](https://github.com/MeduzaZKL/Pisopouch/releases/tag/Pisopouch)
[![Platform: Android](https://img.shields.io/badge/platform-Android-3DDC84?logo=android&logoColor=white)](https://github.com/MeduzaZKL/Pisopouch/releases)
[![iOS: not available](https://img.shields.io/badge/iOS-not%20available-lightgrey)](https://github.com/MeduzaZKL/Pisopouch#android-download)
[![License: MIT](https://img.shields.io/github/license/MeduzaZKL/Pisopouch)](LICENSE)

Created and vibe-coded by [MeduzaZKL](https://github.com/MeduzaZKL), with AI assistance.

Have a suggestion to improve PisoPouch, or want to talk about supporting the project? Please open a [public issue](https://github.com/MeduzaZKL/Pisopouch/issues/new). Issues are public, so don’t include personal or payment information.

## Screenshots

Here’s a look at the app’s home dashboard, spending streak, and settings screens:

<p align="center">
  <img src="assets/screenshots/home-dashboard-screen.png" alt="PisoPouch updated home dashboard showing today's budget and quick expense logging" width="220" height="471">
  <img src="assets/screenshots/streak.png" alt="PisoPouch spending streak and activity calendar" width="220" height="471">
  <img src="assets/screenshots/settings-screen.png" alt="PisoPouch updated profile and settings screen" width="220" height="471">
</p>

## Promotion website

A responsive landing page is in [docs/](docs/). To preview it from the repository root, run `python -m http.server 8000` and open <http://localhost:8000/docs/>. See [docs/README.md](docs/README.md) for GitHub Pages publishing steps.

## How to use the app

1. **Set up your allowance.** On first launch, follow the setup screens to choose how often you receive money, enter the amount and timing, select your school days, add fixed costs, and record any money already spent this period. Review the daily budget summary to finish setup.
2. **Check Home before spending.** The dashboard shows what is left to spend today, how much you have spent, and your daily limit.
3. **Log expenses.** Tap a quick-log tile such as Jeepney, Meal, or Drink to record its displayed price. Tap **Other** to enter a custom amount. Use **Edit prices** to change the quick-log amounts.
4. **Correct a log.** Tap **Undo** in the confirmation message shortly after logging. Later, swipe an expense row left in the feed to delete it.
5. **Track your streak.** Open **Streak** to see checked-in days and your activity calendar. Log an expense to count the day, or use the no-spending check-in on a day you spent nothing.
6. **Explore the other tabs.** **Wallet** shows allowance remaining and lets you add a top-up. **Stats** summarizes your spending. **Settings** lets you edit your profile, allowance, savings goal, and preferences.

## Privacy and saved data

PisoPouch stores your records on your device and does not sync them to a cloud service.

### Encrypted data on Android

Allowance settings, expenses, wallet entries, and profile data are encrypted with AES-GCM before they are saved.
The encryption key is kept in the phone's secure storage, and the app decrypts records on the device when it
needs to use or display them. Existing records are encrypted the first time you open this version.

### Unencrypted data on web and other preferences

The web version does not use this device-key encryption. Other saved preferences outside the four data groups
listed above also use regular app storage. In regular storage, values are not transformed into ciphertext, so
someone who can read that storage may be able to read them.

Encryption protects saved data while it is stored on a supported phone. It does not hide data while the app is
open or protect a device that has already been compromised. There is no cloud backup or recovery for encrypted
records; if the device's encryption key is lost, those records cannot be decrypted. Keep the original device
and its app data if you need them.

## Android download

PisoPouch is currently not available for iOS devices; no iOS version has been released yet.

Download the latest Android APK with encrypted local data from the [PisoPouch GitHub Release](https://github.com/MeduzaZKL/Pisopouch/releases/download/Pisopouch/Pisopouch-1.0.0-encrypted.apk).

## Clone and run locally

You need Git and Node.js with npm installed. This repository is public, so anyone can clone and run the app.

1. Clone the repository and enter its folder:

   ```bash
   git clone https://github.com/MeduzaZKL/Pisopouch.git
   cd Pisopouch
   ```

2. Install the project dependencies:

   ```bash
   npm ci
   ```

3. Start Expo:

   ```bash
   npx expo start
   ```

4. Choose how to open the app: press `w` for the browser, `i` for the iOS simulator, or `a` for the Android
   emulator. You can also scan the QR code with Expo Go on your phone while both devices are on the same Wi-Fi.
   If the network blocks the connection, run `npx expo start --tunnel`.

`npm test` runs the unit tests and `npm run typecheck` runs TypeScript.

## Promo video

<p align="center">
  <img src="https://github.com/MeduzaZKL/Pisopouch/releases/download/Pisopouch/pisopouch-promo.gif" alt="PisoPouch promo video (animated GIF)" width="220">
</p>

The [`pisopouch-video`](pisopouch-video) workspace contains a 30-second, 1080x1920 Remotion promo that embeds the
actual Expo web application. Its generated app bundle is ignored and should be rebuilt whenever app code changes.

```bash
cd pisopouch-video
npm install
npm run build:app
npm run build:audio
npm run dev -- --no-open
```

Open **PisoPouch** in Remotion Studio for the video or **TryTheApp** for the interactive app preview. Run
`npm run lint` in the video workspace to check its TypeScript and ESLint rules. See
[`pisopouch-video/SCENES.md`](pisopouch-video/SCENES.md) for the timeline and export command.

## What is in this build

**Onboarding (6 screens, 4 for a daily allowance)**: frequency, amount, payday / how many days it lasts, school
days, fixed costs, and a summary with your typical daily number. Settings are saved on the device, so returning
students go straight to the dashboard.

**Dashboard (`/home`)**

- **Hero card:** what is left to spend today, a gauge, and a status (On track, Running low, Almost out, Over).
  Anything spent on earlier days of the period is already taken out, so underspending raises tomorrow's number.
- **Quick log:** one tap logs the expense immediately. No confirmation popup. The tile dims and shrinks slightly
  with a light haptic tap while pressed. "Other" opens a keypad sheet for any amount.
- **Undo toast:** a bottom-right toast for 3 seconds after every log, with an Undo button.
  Change `UNDO_MS` in `src/components/dashboard/UndoToast.tsx` to adjust it.
- **Today's feed:** swipe a row left to delete it. Screen readers get a "Delete" action instead of the swipe.
- **Reset app data** at the bottom clears settings and logged expenses (handy while developing).

**Design system** (`src/components/neu`, `src/theme`). Follows a flat, light finance-app style: gray page, white rounded cards.
(The folder and helper names still say "neu" from an earlier direction. Nothing is neumorphic now.)

- Cards are white with a very soft shadow. Nested tiles and selected states use a thin ring (blue when selected).
- Pressed controls dim and scale to 0.98. `NeuPressable` also gives the haptic tap.
- The hero is a dark leather pouch with a card tucked in it. Navigation is a floating dark pill tab bar.
- Shadows use React Native's `boxShadow` style. On web they fall back to a CSS string.

**Budget logic** (`src/features/budget`, `src/features/expenses`): daily, weekly, monthly, and irregular
allowances become one number for today. Amounts round down to whole pesos.

## Folder map

```
pisopouch-video/                  # Remotion promo-video workspace
src/
├── app/                      # Expo Router screens
│   ├── _layout.tsx
│   ├── index.tsx             # routes new vs returning students
│   ├── home.tsx              # the dashboard
│   └── (onboarding)/         # the six steps
├── components/
│   ├── dashboard/            # HeroBudgetCard, PresetGrid, ActivityFeed, UndoToast, CustomAmountSheet
│   ├── neu/                  # NeuPressable, NeuButton, NeuChip, NeuDayCell, NeuKeypad, NeuSurface, OptionCard
│   ├── onboarding/           # OnboardingScaffold, AmountDisplay
│   └── ui/                   # AppText, SwipeToDeleteRow
├── features/
│   ├── budget/               # calcDailyBudget, periods, estimates, safe-to-spend (tested)
│   ├── expenses/             # presets, dashboard numbers and hero wording (tested)
│   └── onboarding/           # step order, keypad logic, settings builder (tested)
├── store/                    # zustand: onboarding draft (memory), settings and expenses (saved)
├── theme/                    # colors, typography, spacing, card shadows
├── types/
└── utils/                    # currency, dates, haptics, useToday
```

## Good to know

- **One toast at a time.** If you tap several tiles quickly, Undo only reverses the latest one. Older ones can be
  swiped away in the feed.
- **Three seconds is short.** It keeps micro-logging fast, but it is brief for people who need more time to react.
  Swipe-to-delete stays available as the longer-lived way to fix a mistake.
- **Fixed costs and logged expenses.** Money set aside as a fixed cost should not also be logged as an expense,
  or it is counted twice.
- **Starting mid-period.** Weekly and monthly setup asks how much of this period's allowance is already spent.
  That amount counts against the current period only; the next payday starts clean.
- **Accessibility.** Text is near-black on white (17:1). Selected states never rely on color alone: radio marks,
  a ring, and labels back them up. Status colors always come with a word.
- **Device testing.** The screens and gestures were checked in a browser and the logic by unit tests. Check the
  haptics and swipe feel on your own Android and iOS devices.
- **Date logic.** Dates are plain `YYYY-MM-DD` strings in the device's local day, so timezone and daylight
  saving never shift a day.
