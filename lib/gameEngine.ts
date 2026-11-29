export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export function xpForLevel(level: number): number {
  return Math.floor(100 * Math.pow(level, 1.35));
}

export function totalXpToReachLevel(level: number): number {
  let total = 0;
  for (let l = 1; l < level; l++) {
    total += xpForLevel(l);
  }
  return total;
}

export function levelFromTotalXp(totalXp: number): { level: number; xpInLevel: number; xpNeeded: number } {
  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpForLevel(level) && level < 99) {
    remaining -= xpForLevel(level);
    level++;
  }
  return { level, xpInLevel: remaining, xpNeeded: xpForLevel(level) };
}

export function rankFromLevel(level: number): HunterRank {
  if (level >= 50) return 'S';
  if (level >= 35) return 'A';
  if (level >= 25) return 'B';
  if (level >= 15) return 'C';
  if (level >= 8) return 'D';
  return 'E';
}

export function xpForReps(exercise: string, reps: number): number {
  const mult: Record<string, number> = {
    pushups: 2,
    situps: 1.5,
    squats: 2,
    plank_seconds: 0.15,
    scalp_massage_min: 8,
    brisk_walk_min: 3,
    run_km: 25,
  };
  return Math.round((mult[exercise] ?? 1) * reps);
}

export function todayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function streakFromDates(activeDates: Set<string>): number {
  const sorted = [...activeDates].sort().reverse();
  if (sorted.length === 0) return 0;
  const today = todayKey();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  if (sorted[0] !== today && sorted[0] !== yKey) return 0;
  let streak = 1;
  for (let i = 1; i < sorted.length; i++) {
    const prev = new Date(sorted[i - 1] + 'T12:00:00');
    prev.setDate(prev.getDate() - 1);
    const prevKey = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}-${String(prev.getDate()).padStart(2, '0')}`;
    if (sorted[i] === prevKey) streak++;
    else break;
  }
  return streak;
}