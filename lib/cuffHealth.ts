/**
 * Health patterns adapted from srineere/cuff (Apache-2.0) — goals, HR zones, richer HC read.
 * Cuff itself is a Fitbit Air companion; Hunter Rise only ports offline health logic.
 */

export type HealthGoals = {
  steps: number;
  sleepMinutes: number;
  activeMinutesWeek: number;
};

export const DEFAULT_HEALTH_GOALS: HealthGoals = {
  steps: 10_000,
  sleepMinutes: 450,
  activeMinutesWeek: 150,
};

export type HrZone = 'light' | 'moderate' | 'vigorous' | 'peak';

const ZONES: { id: HrZone; low: number; high: number }[] = [
  { id: 'light', low: 0.5, high: 0.6 },
  { id: 'moderate', low: 0.6, high: 0.7 },
  { id: 'vigorous', low: 0.7, high: 0.85 },
  { id: 'peak', low: 0.85, high: 1.2 },
];

export const ASSUMED_MAX_HR = 185;

export function zoneForBpm(bpm: number, maxHr = ASSUMED_MAX_HR): HrZone | null {
  const frac = bpm / maxHr;
  for (let i = ZONES.length - 1; i >= 0; i--) {
    if (frac >= ZONES[i].low) return ZONES[i].id;
  }
  return null;
}

/** Credit time between HR samples to the earlier reading (cuff HealthZones pattern). */
export function estimateZone2Minutes(
  samples: { at: number; bpm: number }[],
  maxGapSec = 300,
  maxHr = ASSUMED_MAX_HR
): number {
  if (samples.length < 2) return 0;
  const ordered = [...samples].sort((a, b) => a.at - b.at);
  let moderateMin = 0;
  for (let i = 0; i < ordered.length - 1; i++) {
    const gapSec = (ordered[i + 1].at - ordered[i].at) / 1000;
    if (gapSec <= 0 || gapSec > maxGapSec) continue;
    const z = zoneForBpm(ordered[i].bpm, maxHr);
    if (z === 'moderate' || z === 'light') moderateMin += gapSec / 60;
  }
  return Math.round(moderateMin);
}

export function proteinGoalGrams(weightKg: number): number {
  return Math.round(weightKg * 1.6);
}