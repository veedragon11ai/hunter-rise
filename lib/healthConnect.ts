import { Platform } from 'react-native';
import { estimateZone2Minutes } from './cuffHealth';
import { getHealthGoalSettings } from './healthGoals';
import {
  insertHrSamples,
  setLastHealthSync,
  upsertHourlySteps,
  upsertSleepStages,
  upsertVo2,
  upsertWearable,
  upsertWearableExtra,
  type WearableDay,
} from './db';
import { todayKey } from './gameEngine';

export type HealthSyncResult = {
  ok: boolean;
  message: string;
  data?: WearableDay;
  daysBackfilled?: number;
};

function dateKey(iso: string): string {
  return iso.slice(0, 10);
}

function aggregateStepsByDayAndHour(
  records: { startTime?: string; endTime?: string; count?: number }[]
): {
  byDay: Map<string, number>;
  byDayHour: Map<string, Map<number, number>>;
} {
  const byDay = new Map<string, number>();
  const byDayHour = new Map<string, Map<number, number>>();
  for (const r of records) {
    if (!r.startTime || r.count == null) continue;
    const d = dateKey(r.startTime);
    byDay.set(d, (byDay.get(d) ?? 0) + r.count);
    const hour = new Date(r.startTime).getHours();
    if (!byDayHour.has(d)) byDayHour.set(d, new Map());
    const hm = byDayHour.get(d)!;
    hm.set(hour, (hm.get(hour) ?? 0) + r.count);
  }
  return { byDay, byDayHour };
}

type SleepRecord = {
  startTime?: string;
  endTime?: string;
  stages?: { startTime?: string; endTime?: string; stage?: number }[];
};

const STAGE_DEEP = 5;
const STAGE_REM = 6;
const STAGE_LIGHT = 4;
const STAGE_AWAKE = 1;

function aggregateSleepByDay(records: SleepRecord[]): Map<string, number> {
  const byDay = new Map<string, number>();
  for (const s of records) {
    if (!s.startTime || !s.endTime) continue;
    const endDate = dateKey(s.endTime);
    const mins = Math.round((new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) / 60000);
    byDay.set(endDate, (byDay.get(endDate) ?? 0) + mins);
  }
  return byDay;
}

function aggregateSleepStagesByDay(records: SleepRecord[]): Map<
  string,
  { deep: number; rem: number; light: number; awake: number }
> {
  const map = new Map<string, { deep: number; rem: number; light: number; awake: number }>();
  const add = (d: string, bucket: 'deep' | 'rem' | 'light' | 'awake', mins: number) => {
    if (!map.has(d)) map.set(d, { deep: 0, rem: 0, light: 0, awake: 0 });
    map.get(d)![bucket] += mins;
  };
  for (const s of records) {
    for (const st of s.stages ?? []) {
      if (!st.startTime || !st.endTime || st.stage == null) continue;
      const d = dateKey(st.endTime);
      const mins = Math.round((new Date(st.endTime).getTime() - new Date(st.startTime).getTime()) / 60000);
      if (st.stage === STAGE_DEEP) add(d, 'deep', mins);
      else if (st.stage === STAGE_REM) add(d, 'rem', mins);
      else if (st.stage === STAGE_LIGHT) add(d, 'light', mins);
      else if (st.stage === STAGE_AWAKE) add(d, 'awake', mins);
    }
  }
  return map;
}

function aggregateCaloriesByDay(
  records: { startTime?: string; endTime?: string; energy?: { inKilocalories?: number } }[]
): Map<string, number> {
  const byDay = new Map<string, number>();
  for (const r of records) {
    if (!r.startTime) continue;
    const d = dateKey(r.startTime);
    const kcal = r.energy?.inKilocalories ?? 0;
    byDay.set(d, (byDay.get(d) ?? 0) + Math.round(kcal));
  }
  return byDay;
}

function aggregateDistanceByDay(
  records: { startTime?: string; distance?: { inMeters?: number } }[]
): Map<string, number> {
  const byDay = new Map<string, number>();
  for (const r of records) {
    if (!r.startTime) continue;
    const d = dateKey(r.startTime);
    const m = r.distance?.inMeters ?? 0;
    byDay.set(d, (byDay.get(d) ?? 0) + m);
  }
  return byDay;
}

/** Optional read-only Health Connect — Grafana-style backfill (30d) stored locally only. */
export async function syncFromHealthConnect(): Promise<HealthSyncResult> {
  if (Platform.OS !== 'android') {
    return { ok: false, message: 'Health Connect is Android-only. Use manual entry in Stats.' };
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
    const rangeStart = new Date(now);
    rangeStart.setDate(rangeStart.getDate() - 29);
    rangeStart.setHours(0, 0, 0, 0);
    const sleepStart = new Date(rangeStart);
    sleepStart.setHours(0, 0, 0, 0);
    sleepStart.setDate(sleepStart.getDate() - 1);

    const timeRange = {
      operator: 'between' as const,
      startTime: rangeStart.toISOString(),
      endTime: now.toISOString(),
    };

    await requestPermission([
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'HeartRate' },
      { accessType: 'read', recordType: 'SleepSession' },
      { accessType: 'read', recordType: 'ActiveCaloriesBurned' },
      { accessType: 'read', recordType: 'ExerciseSession' },
      { accessType: 'read', recordType: 'Distance' },
      { accessType: 'read', recordType: 'Vo2Max' },
    ]);

    const stepsRec = await readRecords('Steps', { timeRangeFilter: timeRange });
    const { byDay: stepsByDay, byDayHour } = aggregateStepsByDayAndHour(stepsRec.records ?? []);

    const sleepRec = await readRecords('SleepSession', {
      timeRangeFilter: {
        operator: 'between',
        startTime: sleepStart.toISOString(),
        endTime: now.toISOString(),
      },
    });
    const sleepByDay = aggregateSleepByDay(sleepRec.records ?? []);
    const stagesByDay = aggregateSleepStagesByDay(sleepRec.records ?? []);

    let vo2ByDay = new Map<string, number>();
    try {
      const vo2Rec = await readRecords('Vo2Max', { timeRangeFilter: timeRange });
      for (const r of vo2Rec.records ?? []) {
        const vo2 = r.vo2MillilitersPerMinuteKilogram ?? r.vo2 ?? r.value;
        const at = r.time ?? r.startTime ?? r.endTime;
        if (vo2 == null || !at) continue;
        vo2ByDay.set(dateKey(at), Number(vo2));
      }
    } catch {
      vo2ByDay = new Map();
    }

    let caloriesByDay = new Map<string, number>();
    try {
      const calRec = await readRecords('ActiveCaloriesBurned', { timeRangeFilter: timeRange });
      caloriesByDay = aggregateCaloriesByDay(calRec.records ?? []);
    } catch {
      /* optional metric */
    }

    let distanceByDay = new Map<string, number>();
    try {
      const distRec = await readRecords('Distance', { timeRangeFilter: timeRange });
      distanceByDay = aggregateDistanceByDay(distRec.records ?? []);
    } catch {
      /* optional metric */
    }

    const hrRec = await readRecords('HeartRate', { timeRangeFilter: timeRange });
    const hrByDay = new Map<string, { bpm: number; at: string }[]>();
    for (const r of hrRec.records ?? []) {
      for (const s of r.samples ?? []) {
        if (s.beatsPerMinute == null || !s.time) continue;
        const d = dateKey(s.time);
        if (!hrByDay.has(d)) hrByDay.set(d, []);
        hrByDay.get(d)!.push({ bpm: s.beatsPerMinute, at: s.time });
      }
    }

    let activeByDay = new Map<string, number>();
    try {
      const exRec = await readRecords('ExerciseSession', { timeRangeFilter: timeRange });
      for (const s of exRec.records ?? []) {
        if (!s.startTime || !s.endTime) continue;
        const d = dateKey(s.startTime);
        const mins = Math.round((new Date(s.endTime).getTime() - new Date(s.startTime).getTime()) / 60000);
        activeByDay.set(d, (activeByDay.get(d) ?? 0) + mins);
      }
    } catch {
      activeByDay = new Map();
    }

    let daysWritten = 0;
    const cursor = new Date(rangeStart);
    while (cursor <= now) {
      const d = cursor.toISOString().slice(0, 10);
      const steps = stepsByDay.get(d) ?? 0;
      const sleepMin = sleepByDay.get(d) ?? 0;
      const samples = hrByDay.get(d) ?? [];
      const bpms = samples.map((s) => s.bpm);
      const restingHr = bpms.length ? Math.min(...bpms) : 0;
      const avgHr = bpms.length ? Math.round(bpms.reduce((a, b) => a + b, 0) / bpms.length) : 0;
      const maxHr = bpms.length ? Math.max(...bpms) : 0;
      const minHr = restingHr;
      let activeMin = activeByDay.get(d) ?? 0;
      if (!activeMin && samples.length > 1) {
        activeMin = estimateZone2Minutes(
          samples.map((s) => ({ at: new Date(s.at).getTime(), bpm: s.bpm }))
        );
      }

      if (steps > 0 || sleepMin > 0 || samples.length > 0 || activeMin > 0) {
        daysWritten++;
      }

      await upsertWearable({
        date: d,
        steps,
        restingHr,
        sleepMin,
        activeMin,
        source: 'health_connect',
      });

      const hourMap = byDayHour.get(d);
      if (hourMap) {
        const hourly = [...hourMap.entries()].map(([hour, count]) => ({ hour, steps: count }));
        await upsertHourlySteps(d, hourly);
      }

      if (d === todayKey() && samples.length > 0) {
        await insertHrSamples(
          d,
          samples.map((s) => ({ recordedAt: s.at, bpm: s.bpm }))
        );
      }

      await upsertWearableExtra({
        date: d,
        calories: caloriesByDay.get(d) ?? 0,
        distanceM: distanceByDay.get(d) ?? 0,
        avgHr,
        maxHr,
        minHr,
      });

      const st = stagesByDay.get(d);
      if (st) {
        await upsertSleepStages({
          date: d,
          deepMin: st.deep,
          remMin: st.rem,
          lightMin: st.light,
          awakeMin: st.awake,
        });
      }

      const vo2 = vo2ByDay.get(d);
      if (vo2 != null && vo2 > 0) await upsertVo2(d, vo2);

      cursor.setDate(cursor.getDate() + 1);
    }

    const today = todayKey();
    const todaySteps = stepsByDay.get(today) ?? 0;
    const todayHr = hrByDay.get(today) ?? [];

    await setLastHealthSync(new Date().toISOString());

    const settings = await getHealthGoalSettings();
    const goal = settings.steps;
    const hit = todaySteps >= goal ? 'Goal met' : `${Math.max(0, goal - todaySteps)} steps to goal`;
    return {
      ok: true,
      message: `Backfilled ${daysWritten} days (30d window). Today: ${todaySteps} steps · ${hit}. Open heatmaps below.`,
      data: {
        date: today,
        steps: todaySteps,
        restingHr: todayHr.length ? Math.min(...todayHr.map((s) => s.bpm)) : 0,
        sleepMin: sleepByDay.get(today) ?? 0,
        activeMin: activeByDay.get(today) ?? 0,
        source: 'health_connect',
      },
      daysBackfilled: daysWritten,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return {
      ok: false,
      message: `Health Connect unavailable (${msg}). Fitbit → HC sharing must be on.`,
    };
  }
}