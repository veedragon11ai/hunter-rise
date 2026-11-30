/** Five-stat RPG sheet — derived locally from today's logs (Ascend-style). */

export type HunterStats = {
  str: number;
  con: number;
  end: number;
  int: number;
  sta: number;
};

export function computeStats(today: Record<string, number>, steps: number): HunterStats {
  const push = today.pushups ?? 0;
  const pull = today.pullups ?? 0;
  const squat = today.squats ?? 0;
  const burpee = today.burpees ?? 0;
  const plank = today.plank_seconds ?? 0;
  const aerobic = today.aerobic_min ?? 0;
  const run = today.run_km ?? 0;
  const shadow = today.shadow_box_min ?? 0;
  const scalp = today.scalp_massage_min ?? 0;
  const gym =
    (today.bench_sets ?? 0) +
    (today.deadlift_sets ?? 0) +
    (today.ohp_sets ?? 0) +
    (today.row_sets ?? 0);

  const str = clamp(Math.round(push * 0.4 + pull * 1.2 + squat * 0.25 + gym * 8 + burpee * 0.5));
  const con = clamp(Math.round(plank * 0.08 + squat * 0.15 + gym * 5));
  const end = clamp(Math.round(aerobic * 0.6 + run * 25 + steps / 800 + (today.jump_rope ?? 0) * 0.05));
  const int = clamp(Math.round(shadow * 4 + (today.jab_cross ?? 0) * 0.2 + scalp * 2 + (today.protein_meals ?? 0) * 15));
  const sta = clamp(Math.round(end * 0.3 + con * 0.4 + str * 0.3));

  return { str, con, end, int, sta };
}

function clamp(n: number) {
  return Math.max(0, Math.min(100, n));
}

export const STAT_LABELS: { key: keyof HunterStats; label: string; color: string }[] = [
  { key: 'str', label: 'STR', color: '#ff6b6b' },
  { key: 'con', label: 'CON', color: '#4ecdc4' },
  { key: 'end', label: 'END', color: '#45b7d1' },
  { key: 'int', label: 'INT', color: '#a78bfa' },
  { key: 'sta', label: 'STA', color: '#ffd93d' },
];