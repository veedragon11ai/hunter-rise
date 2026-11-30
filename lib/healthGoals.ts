import { DEFAULT_HEALTH_GOALS, type HealthGoals } from './cuffHealth';
import { getMeta, setMeta } from './db';

const KEYS: Record<keyof HealthGoals | 'autoSyncStats', string> = {
  steps: 'goal_steps',
  sleepMinutes: 'goal_sleep_min',
  activeMinutesWeek: 'goal_active_week',
  autoSyncStats: 'goal_auto_sync_stats',
};

export type HealthGoalSettings = HealthGoals & { autoSyncStats: boolean };

export async function getHealthGoalSettings(): Promise<HealthGoalSettings> {
  const steps = Number((await getMeta(KEYS.steps)) ?? DEFAULT_HEALTH_GOALS.steps);
  const sleepMinutes = Number((await getMeta(KEYS.sleepMinutes)) ?? DEFAULT_HEALTH_GOALS.sleepMinutes);
  const activeMinutesWeek = Number(
    (await getMeta(KEYS.activeMinutesWeek)) ?? DEFAULT_HEALTH_GOALS.activeMinutesWeek
  );
  const autoRaw = await getMeta(KEYS.autoSyncStats);
  const autoSyncStats = autoRaw === null ? true : autoRaw === '1' || autoRaw === 'true';
  return {
    steps: Number.isFinite(steps) && steps > 0 ? steps : DEFAULT_HEALTH_GOALS.steps,
    sleepMinutes: Number.isFinite(sleepMinutes) && sleepMinutes > 0 ? sleepMinutes : DEFAULT_HEALTH_GOALS.sleepMinutes,
    activeMinutesWeek:
      Number.isFinite(activeMinutesWeek) && activeMinutesWeek > 0
        ? activeMinutesWeek
        : DEFAULT_HEALTH_GOALS.activeMinutesWeek,
    autoSyncStats,
  };
}

export async function saveHealthGoalSettings(
  patch: Partial<HealthGoalSettings>
): Promise<HealthGoalSettings> {
  const cur = await getHealthGoalSettings();
  const next = { ...cur, ...patch };
  await setMeta(KEYS.steps, String(next.steps));
  await setMeta(KEYS.sleepMinutes, String(next.sleepMinutes));
  await setMeta(KEYS.activeMinutesWeek, String(next.activeMinutesWeek));
  await setMeta(KEYS.autoSyncStats, next.autoSyncStats ? '1' : '0');
  return next;
}