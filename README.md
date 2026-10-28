# PisoPouch

*Every Piso Has a Purpose.*

A budgeting app for Filipino students living on a small daily allowance. This is the first build: the
onboarding flow, the neumorphic design system, and the budget math behind the daily number.

## Run it

```bash
npm install
npx expo start
```

Press `i` (iOS simulator), `a` (Android emulator), or scan the QR code with Expo Go.
`npm test` runs the unit tests and `npm run typecheck` runs TypeScript.

## What is in this build

**Onboarding (6 screens, 4 for a daily allowance)**

| Screen | Route | Purpose |
|---|---|---|
| Frequency | `/frequency` | Daily, weekly, monthly, or irregular allowance |
| Amount | `/amount` | How much, with a pinned keypad and quick amounts |
| Timing | `/timing` | Weekly: payday weekday. Monthly: payday date. Irregular: how many days it must last |
| School days | `/school-days` | Which days the money is spread across |
| Fixed costs | `/fixed-costs` | Money set aside first (fare, load). Quick-add chips scale to the period |
| Summary | `/summary` | The typical daily number, then saves settings |

After onboarding, `/home` is a placeholder that shows today's limit. The dashboard replaces it next.
Settings are saved on the device, so returning students skip onboarding.

**Neumorphic design system** (`src/components/neu`, `src/theme/neu.ts`)

- Raised surfaces use two shadows: a white highlight top-left and a soft dark shade bottom-right.
- Pressed and selected controls swap to inset shadows, so they sink in. `NeuPressable` also gives a light haptic tap.
- Everything shares one base color, so surfaces blend into the background without outlines.
- Shadows use React Native's `boxShadow` style (multiple and inset shadows). On web they fall back to a CSS string.

**Budget logic** (`src/features/budget`): daily, weekly, monthly, and irregular allowances become one number
for today. Whatever was spent earlier is subtracted and the rest is split across the school days left, so
underspending raises tomorrow's number and overspending lowers it. Amounts round down to whole pesos.

## Folder map

```
src/
├── app/                      # Expo Router screens
│   ├── _layout.tsx
│   ├── index.tsx             # routes new vs returning students
│   ├── home.tsx              # placeholder
│   └── (onboarding)/         # the six steps above
├── components/
│   ├── neu/                  # NeuPressable, NeuButton, NeuChip, NeuDayCell, NeuKeypad, NeuSurface, OptionCard
│   ├── onboarding/           # OnboardingScaffold, AmountDisplay
│   └── ui/AppText.tsx
├── features/
│   ├── budget/               # calcDailyBudget, periods, estimates, safe-to-spend (tested)
│   └── onboarding/           # step order, keypad logic, settings builder (tested)
├── store/                    # zustand: onboarding draft (memory), settings (saved)
├── theme/                    # colors, typography, spacing, neumorphic shadows
├── types/
└── utils/                    # currency, dates, haptics
```

## Good to know

- **Fixed costs and logged expenses.** Money set aside as a fixed cost should not also be logged as an expense,
  or it is counted twice. The expense log (next) will handle this.
- **Starting mid-period.** Onboarding assumes the whole allowance is still unspent. Starting on a Thursday with
  money already spent will show too high a number until the expense log exists.
- **Accessibility.** Neumorphism has low contrast between surface and background by nature, so text stays dark
  (11.6:1) and selected states never rely on shadow alone: radio marks, an accent bar, and labels back them up.
  The accent orange is used for fills and icons only, never small text.
- **Device testing.** The screens were checked in a browser render and the logic by unit tests. Check inset
  shadows on your own Android and iOS devices, since shadow rendering differs by platform and OS version.
- **Date logic.** Dates are plain `YYYY-MM-DD` strings in the device's local day, so timezone and daylight
  saving never shift a day.
