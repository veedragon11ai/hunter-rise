export type Achievement = {
  id: string;
  title: string;
  description: string;
  check: (ctx: AchievementContext) => boolean;
};

export type AchievementContext = {
  totalXp: number;
  level: number;
  streak: number;
  weekRunKm: number;
  repVolumeWeek: number;
};

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_rep', title: 'Awakened', description: 'Log your first training rep', check: (c) => c.totalXp >= 1 },
  { id: 'streak_3', title: 'Chain III', description: '3-day streak', check: (c) => c.streak >= 3 },
  { id: 'streak_7', title: 'Unbroken', description: '7-day streak', check: (c) => c.streak >= 7 },
  { id: 'level_10', title: 'D-Rank Promise', description: 'Reach level 10', check: (c) => c.level >= 10 },
  { id: 'level_25', title: 'B-Rank Hunter', description: 'Reach level 25', check: (c) => c.level >= 25 },
  { id: 'run_10', title: 'Gate Runner', description: '10 km run in a week', check: (c) => c.weekRunKm >= 10 },
  { id: 'volume_1k', title: 'Rep Slayer', description: '1,000 reps in a week', check: (c) => c.repVolumeWeek >= 1000 },
];

export function unlockedIds(ctx: AchievementContext): string[] {
  return ACHIEVEMENTS.filter((a) => a.check(ctx)).map((a) => a.id);
}