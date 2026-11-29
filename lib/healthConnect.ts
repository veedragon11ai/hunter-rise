import { Platform } from 'react-native';
import { upsertWearable, type WearableDay } from './db';
import { todayKey } from './gameEngine';

export type HealthSyncResult = {
  ok: boolean;
  message: string;
  data?: WearableDay;
};

/** Samsung S25 + Fitbit: enable Fitbit → Settings → Health Connect sharing, then grant this app read access. */
export async function syncFromHealthConnect(): Promise<HealthSyncResult> {
  if (Platform.OS !== 'android') {
    return { ok: false, message: 'Health Connect is Android-only. Use manual entry on other platforms.' };
  }
  try {
    const HC = require('react-native-health-connect');
    const { initialize, requestPermission, readRecords } = HC;
    const isInitialized = await initialize();
    if (!isInitialized) {
      return {
        ok: false,
        message: 'Install Health Connect from Play Store, then link Fitbit app to share steps/sleep/heart rate.',
      };
    }
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    await requestPermission([
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'HeartRate' },
      { accessType: 'read', recordType: 'SleepSession' },
      { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
    ]);

    const stepsRec = await readRecords('Steps', {
      timeRangeFilter: { operator: 'between', startTime: start.toISOString(), endTime: now.toISOString() },
    });
    let steps = 0;
    for (const r of stepsRec.records ?? []) {
      steps += r.count ?? 0;
    }

    const hrRec = await readRecords('HeartRate', {
      timeRangeFilter: { operator: 'between', startTime: start.toISOString(), endTime: now.toISOString() },
    });
    const hrSamples = (hrRec.records ?? []).flatMap((r: { samples?: { beatsPerMinute?: number }[] }) => r.samples ?? []);
    const restingHr =
      hrSamples.length > 0
        ? Math.round(
            [...hrSamples].sort((a, b) => (a.beatsPerMinute ?? 999) - (b.beatsPerMinute ?? 999))[0]?.beatsPerMinute ?? 0
          )
        : 0;

    const sleepRec = await readRecords('SleepSession', {
      timeRangeFilter: {
        operator: 'between',
        startTime: new Date(start.getTime() - 12 * 3600000).toISOString(),
        endTime: now.toISOString(),
      },
    });
    let sleepMin = 0;
    for (const s of sleepRec.records ?? []) {
      const a = new Date(s.startTime).getTime();
      const b = new Date(s.endTime).getTime();
      sleepMin += Math.round((b - a) / 60000);
    }

    const day: WearableDay = {
      date: todayKey(),
      steps,
      restingHr,
      sleepMin,
      activeMin: 0,
      source: 'health_connect',
    };
    await upsertWearable(day);
    return { ok: true, message: `Synced from Fitbit / Health Connect: ${steps} steps`, data: day };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      ok: false,
      message: `Health Connect unavailable (${msg}). Enter steps manually in Profile.`,
    };
  }
}