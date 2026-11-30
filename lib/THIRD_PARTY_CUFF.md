# Cuff (srineere/cuff) — adapted logic

Hunter Rise does **not** embed the Cuff APK or submodule. Offline-only ports:

| Cuff module | Hunter Rise file | What we use |
|---|---|---|
| `health/HealthGoals.kt` | `lib/cuffHealth.ts` | Default step/sleep/active-minute targets |
| `health/HealthZones.kt` | `lib/cuffHealth.ts` | HR zone fractions, zone-2 minute estimate from samples |
| `health/HealthReader.kt` (sleep/session ideas) | `lib/healthConnect.ts` | Richer HC read: exercise sessions, zone-2 hint in sync message |

Cuff's primary product is Fitbit Air call/notification bridging — irrelevant to Hunter Rise training UX.

License: Apache-2.0 (see cuff repository).