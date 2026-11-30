import { Platform } from 'react-native';
import { DEFAULT_HEALTH_GOALS, estimateZone2Minutes } from './cuffHealth';
import { setLastHealthSync, upsertWearable, type WearableDay } from './db';
import { todayKey } from './gameEngine';

export type HealthSyncResult = {
  ok: boolean;
  message: string;
  data?: WearableDay;
};

/** Optional read-only Health Connect sync — patterns informed by srineere/cuff HealthReader/Goals. */
export async function syncFromHealthConnect(): Promise<HealthSyncResult> {
  if (Platform.OS !== 'android') {
    return { ok: false, message: 'Health Connect is Android-only. Use manual entry in Hunter tab.' };
  }
  try {
    const HC = require('react-native-health-connect');
    const { initialize, requestPermission, readRecords } = HC;
    const isInitialized = await initialize();
    if (!isInitialized) {
      return {
        ok: false,
        message: 'Install Health Connect, link Fitbit, then grant read access.',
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
      { accessType: 'read', recordType: 'ExerciseSession' },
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
    const hrSamples: { at: number; bpm: number }[] = [];
    for (const r of hrRec.records ?? []) {
      for (const s of r.samples ?? []) {
        if (s.beatsPerMinute != null && s.time) {
          hrSamples.push({ at: new Date(s.time).getTime(), bpm: s.beatsPerMinute });
        }
      }
    }
    const restingHr =
      hrSamples.length > 0
        ? Math.round([...hrSamples].sort((a, b) => a.bpm - b.bpm)[0]?.bpm ?? 0)
        : 0;

    const zone2Est = estimateZone2Minutes(hrSamples);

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

    let activeMin = 0;
    try {
      const exRec = await readRecords('ExerciseSession', {
        timeRangeFilter: { operator: 'between', startTime: start.toISOString(), endTime: now.toISOString() },
      });
      for (const s of exRec.records ?? []) {
        const a = new Date(s.startTime).getTime();
        const b = new Date(s.endTime).getTime();
        activeMin += Math.round((b - a) / 60000);
      }
    } catch {
      activeMin = zone2Est;
    }

    const day: WearableDay = {
      date: todayKey(),
      steps,
      restingHr,
      sleepMin,
      activeMin: activeMin || zone2Est,
      source: 'health_connect',
    };
    await upsertWearable(day);
    await setLastHealthSync(new Date().toISOString());

    const goal = DEFAULT_HEALTH_GOALS.steps;
    const hit = steps >= goal ? 'Goal met' : `${goal - steps} steps to cuff-style goal`;
    return {
      ok: true,
      message: `Synced: ${steps} steps · ${sleepMin}m sleep · ~${zone2Est}m zone-2 est. ${hit}`,
      data: day,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      ok: false,
      message: `Health Connect unavailable (${msg}). Enter steps manually.`,
    };
  }
}