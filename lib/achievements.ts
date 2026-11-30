export type Achievement = {
  id: string;
  title: string;
  description: string;
  systemToast: string;
  tier: 'bronze' | 'silver' | 'gold' | 'mythic';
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
  {
    id: 'first_rep',
    title: 'Interface Ping',
    description: 'Log your first training rep',
    systemToast: 'Combat volume detected. Hunter license active.',
    tier: 'bronze',
    check: (c) => c.totalXp >= 1,
  },
  {
    id: 'streak_3',
    title: 'Chain III',
    description: '3-day streak',
    systemToast: 'Habit gate cleared. STA bonus (cosmetic).',
    tier: 'bronze',
    check: (c) => c.streak >= 3,
  },
  {
    id: 'streak_7',
    title: 'Unbroken Week',
    description: '7-day streak',
    systemToast: 'Weekly rhythm proven. Raid credit boosted.',
    tier: 'silver',
    check: (c) => c.streak >= 7,
  },
  {
    id: 'streak_21',
    title: 'Season Holder',
    description: '21-day streak',
    systemToast: 'Long-cycle discipline — elite behavior.',
    tier: 'gold',
    check: (c) => c.streak >= 21,
  },
  {
    id: 'level_10',
    title: 'D-Rank Promise',
    description: 'Reach level 10',
    systemToast: 'Promotion window: D-rank evaluation queued.',
    tier: 'silver',
    check: (c) => c.level >= 10,
  },
  {
    id: 'level_25',
    title: 'B-Rank Hunter',
    description: 'Reach level 25',
    systemToast: 'Strike-team clearance granted.',
    tier: 'gold',
    check: (c) => c.level >= 25,
  },
  {
    id: 'level_50',
    title: 'S-Rank Myth',
    description: 'Reach level 50',
    systemToast: 'Sovereign tier. The curve bows to volume.',
    tier: 'mythic',
    check: (c) => c.level >= 50,
  },
  {
    id: 'run_10',
    title: 'Gate Runner',
    description: '10 km run in a week',
    systemToast: 'Patrol routes exceed civilian range.',
    tier: 'silver',
    check: (c) => c.weekRunKm >= 10,
  },
  {
    id: 'run_25',
    title: 'Distance Raid',
    description: '25 km run in a week',
    systemToast: 'Endurance raid master — END spike logged.',
    tier: 'gold',
    check: (c) => c.weekRunKm >= 25,
  },
  {
    id: 'volume_1k',
    title: 'Rep Slayer',
    description: '1,000 reps in a week',
    systemToast: 'Output flood. Remember recovery gates.',
    tier: 'gold',
    check: (c) => c.repVolumeWeek >= 1000,
  },
  {
    id: 'volume_500',
    title: 'Volume Scout',
    description: '500 reps in a week',
    systemToast: 'Density acceptable for field license.',
    tier: 'bronze',
    check: (c) => c.repVolumeWeek >= 500,
  },
];

export function unlockedIds(ctx: AchievementContext): string[] {
  return ACHIEVEMENTS.filter((a) => a.check(ctx)).map((a) => a.id);
}