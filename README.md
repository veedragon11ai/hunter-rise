# Hunter Rise (personal)

Solo-leveling style **offline** fitness RPG for Android (e.g. Galaxy S25). Optional Fitbit via **Health Connect** — no accounts, no cloud, no runtime network.

## Six tabs

| Tab | Purpose |
|---|---|
| **System** | Rank badge, XP bar, STR/CON/END/INT/STA stats, daily quest board, streak penalties (cosmetic) |
| **Train** | Category tap-to-log (calisthenics, MMA, cardio, flexibility, gym, hair_support) + GPS runs |
| **Stats** | Cuff-style vitals: step ring, sleep/active goals, HR, 7-day trends, optional Fitbit via Health Connect |
| **Quests** | Goal-driven daily quests + weekly raids |
| **Arsenal** | Searchable exercise library, hair-support checklist, **custom gym routines** (SQLite) |
| **Hunter** | Pick goal (fat loss, muscle, endurance, hair health, MMA, general), HC sync, achievements, export |

Hair/scalp protocol lives in **Arsenal** and **Train → hair_support** — no dedicated Hair tab.

## Goals (local rules engine)

On **Hunter**, choose a goal. `lib/goals.ts` selects daily/weekly quest IDs and Train category emphasis — all on-device, no API.

## Cuff integration

Health sync and default targets borrow read-only patterns from [srineere/cuff](https://github.com/srineere/cuff) (Apache-2.0). See `lib/THIRD_PARTY_CUFF.md`.

## Typography & theme

**Bebas Neue** headlines, **Montserrat** body, **Rajdhani** stat numbers, **Orbitron** HR readouts (`constants/typography.ts`). Dark glow panels in `constants/theme.ts`.

## Install (release APK)

**Latest:** [Release v2.2.0](https://github.com/veedragon11ai/hunter-rise/releases/latest) → download `hunter-rise-personal.apk` (Stats tab + crest icon). Uninstall older builds if the update fails.

Or build from [Actions](https://github.com/veedragon11ai/hunter-rise/actions) artifact **hunter-rise-personal**.

### Health Connect (optional)

1. Install [Health Connect](https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata)
2. Fitbit → Health Connect → Steps, Heart Rate, Sleep
3. **Stats** or **Hunter** → **Sync Health Connect**

## Develop

```bash
cd hunter-rise
npm install
npx expo run:android
npx tsc --noEmit
```

## Build release APK (Windows)

Short paths help CMake (`C:\dev\hunter-rise` or `subst`).

```bash
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
```

Output: `android/app/build/outputs/apk/release/app-release.apk`

## Disclaimer

Hair and training tips are educational. Not medical advice. Not affiliated with ARISE SOLO or Solo Leveling IP.