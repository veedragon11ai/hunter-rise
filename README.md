# Monolith (personal fitness RPG)

Formerly *Hunter Rise* in repo paths — user-facing name is **Monolith**.

Solo-leveling style **offline** fitness RPG for Android (e.g. Galaxy S25). Optional Fitbit via **Health Connect** — no accounts, no cloud, no runtime network.

## Seven tabs

| Tab | Purpose |
|---|---|
| **System** | Rank badge, XP bar, STR/CON/END/INT/STA stats, daily quest board, streak penalties (cosmetic) |
| **Train** | Category tap-to-log (calisthenics, MMA, cardio, flexibility, gym, **Recovery & Fuel**) + GPS runs |
| **Stats** | Cuff/Grafana-style vitals: step ring, sleep/active goals, HR, 30-day trends, optional Fitbit via Health Connect |
| **Pulse** | Hourly move + water nudges, call pulse, optional notification mirror for Fitbit buzz (via mirrored phone alerts) |
| **Focus** | One skill track at a time — **~30 min modules** (languages, coding, music, finance, etc.) — read/study offline, earn XP when you complete a module |
| **Quests** | Goal-driven daily quests + weekly raids |
| **Arsenal** | Searchable exercise library, recovery fuel checklist, **custom gym routines** (SQLite) |
| **Hunter** | Pick goal (fat loss, muscle, endurance, **Recovery & Build**, MMA, general), HC sync, achievements, export |

**Recovery & Fuel** (circulation drills, micronutrient checklist) lives under **Train → Recovery & Fuel** and **Arsenal** — benefits without medical labels.

## System voice & character arc (original fiction)

Gate-hunter tone lives in `lib/narrative.ts` — **not** franchise dialogue.

- **Callsign** on Hunter tab (local meta `hunter_callsign`)
- **Class vow + 5 story stages** per goal (`awakening` → `legend` by level)
- **Rank epithets** (E Unregistered … S Sovereign Tier) on System + Hunter
- **SystemPanel** blue boxes (Orbitron label + Montserrat body) on System, Train, Quests, Focus
- **Stat lore** lines under STR/CON/END/INT/STA on the System tab
- **Milestone toasts** on level-up / rank promotion (meta `last_seen_level`, `last_seen_rank`)
- **Job change titles** at **Lv 15** and **Lv 25** per goal (`JOB_CHANGE` in `lib/narrative.ts`) — badge shows current job
- **Weekly gate report** — horizontal swipe scroll on **System** and **Hunter**, built from 7-day reps, runs, steps, quests claimed, streak
- **Achievements** tiers + System toast text when unlocked

Edit copy in one place: `lib/narrative.ts`, `lib/achievements.ts`, `lib/goals.ts` (vows re-exported from narrative).

## Pulse tab (Fitbit buzz)

Fitbit does **not** expose a public “vibrate now” API to sideloaded apps. Monolith uses **phone notifications** with strong vibration; your **Fitbit app mirrors** selected apps to the watch.

1. **Pulse tab** — enable move (default 60 min), water (90 min), call pulse, optional notification mirror.
2. Grant **notification** + **phone state** + (for mirror) **notification listener access** for Monolith.
3. **Fitbit app** → notifications **on** for **Monolith** (and Phone calls if you want native call buzz too).

`plugins/withMonolithPulse` adds native Android receivers (rebuild APK after pull).

## Focus tab

Pick a track from the horizontal catalog (10 tracks shipped; more can be added in `lib/skills/catalog.ts`). Each module is designed for one focused day (~30 minutes). Progress and completions stay in local SQLite; completing a module grants XP on **System**.

## Goals (local rules engine)

On **Hunter**, choose a goal. `lib/goals.ts` selects daily/weekly quest IDs and Train category emphasis — all on-device, no API.

## Cuff integration

Health sync and default targets borrow read-only patterns from [srineere/cuff](https://github.com/srineere/cuff) (Apache-2.0). See `lib/THIRD_PARTY_CUFF.md`.

## Typography & theme

**Bebas Neue** headlines, **Montserrat** body, **Rajdhani** stat numbers, **Orbitron** HR readouts (`constants/typography.ts`). Dark glow panels in `constants/theme.ts`.

## Install (release APK)

**Latest:** [Releases](https://github.com/veedragon11ai/hunter-rise/releases/latest) → download `hunter-rise-personal.apk`. Uninstall older builds if the update fails.

Or build from [Actions](https://github.com/veedragon11ai/hunter-rise/actions) artifact **hunter-rise-personal**.

### Health Connect (optional)

1. Install [Health Connect](https://play.google.com/store/apps/details?id=com.google.android.healthdata)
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

Training, nutrition, and study content is educational. Not medical advice. Not affiliated with ARISE SOLO or Solo Leveling IP.