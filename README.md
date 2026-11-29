# Hunter Rise (personal)

RPG-style fitness tracker inspired by [ARISE SOLO](https://arisesolo.com/) — for personal training on Android (e.g. Galaxy S25) with Fitbit via Health Connect.

- XP, ranks (E→S), daily & weekly quests, streaks
- Tap-to-log bodyweight training + GPS runs
- **Hair protocol**: scalp massage, zone-2 cardio, protein & micronutrient checklist (research-informed, not medical advice)
- **Fitbit** data via **Health Connect** (steps, sleep, heart rate) + manual backup
- 100% local SQLite — no accounts, no ads, no cloud

## Install (release APK)

Pre-built APKs are **not** checked into this repo (see `.gitignore`). Either:

1. **Build locally** — follow [Build release APK](#build-release-apk-windows) below, then copy `app-release.apk` to your phone, or  
2. **GitHub Releases** — if a release APK is attached there, download it from the repo’s Releases tab.

On device: allow install from unknown sources if prompted → open **Hunter Rise** → Profile → **Sync Health Connect** → in Fitbit, share Steps / Heart Rate / Sleep to **Health Connect**.

### Download APK from GitHub Actions (no local Java needed)

1. Open [Actions](https://github.com/veedragon11ai/hunter-rise/actions) → **Build Android APK** → **Run workflow**.
2. When the run finishes, download artifact **hunter-rise-personal** (`app-release.apk`) and sideload to your S25.

## Health Connect setup (S25)

1. Install [Health Connect](https://play.google.com/store/apps/details?id=com.google.android.apps.healthdata) if missing.
2. Fitbit → Account → Health Connect → enable Steps, Heart Rate, Sleep.
3. Hunter Rise → Profile → grant the same read permissions → Sync.

## Develop

```bash
cd hunter-rise
npm install
npx expo run:android
```

## Build release APK (Windows)

**Path length:** If the project lives under `OneDrive\...\Desktop\GitHub\...`, CMake may fail with paths longer than 260 characters. Prefer the [GitHub Actions APK](#download-apk-from-github-actions-no-local-java-needed), or clone the repo to a short path such as `C:\dev\hunter-rise`, or run `subst H: .` from the project root and build from `H:\android`.

```bash
npx expo prebuild --platform android
cd android
.\gradlew.bat assembleRelease
```

Output: `android/app/build/outputs/apk/release/app-release.apk`

## Disclaimer

Hair and training tips are educational. Consult a dermatologist for hair loss treatment. This app is not affiliated with ARISE SOLO or Solo Leveling.