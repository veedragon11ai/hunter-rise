import { create } from 'zustand';
import { unlockedIds, type AchievementContext } from './achievements';
import { EXERCISE_CATALOG } from './exercises';
import {
  addXp,
  claimQuest,
  getActiveDates,
  getMeta,
  getTotalXp,
  getUnlockedAchievements,
  getWearable,
  gymDaysWeek,
  hairFoodCount,
  hairNutritionDaysThisWeek,
  isQuestClaimed,
  logExercise,
  repVolumeWeek,
  setMeta,
  stepsWeek,
  sumExercise,
  sumExerciseWeek,
  unlockAchievement,
  weekRunKm,
} from './db';
import {
  hadTrainingYesterday,
  levelFromTotalXp,
  rankFromLevel,
  streakFromDates,
  todayKey,
  xpForReps,
} from './gameEngine';
import { GOAL_OPTIONS, PENALTY_LINES, questsForGoal, type HunterGoal } from './goals';
import type { QuestDef } from './quests';
import { computeStats, type HunterStats } from './stats';

type PlayerState = {
  ready: boolean;
  totalXp: number;
  level: number;
  xpInLevel: number;
  xpNeeded: number;
  rank: ReturnType<typeof rankFromLevel>;
  streak: number;
  goal: HunterGoal;
  className: string;
  today: Record<string, number>;
  stats: HunterStats;
  wearable: Awaited<ReturnType<typeof getWearable>>;
  claimedDaily: Set<string>;
  claimedWeekly: Set<string>;
  dailyQuests: QuestDef[];
  weeklyQuests: QuestDef[];
  weekly: Record<string, number>;
  penaltyText: string | null;
  achievements: string[];
  refresh: () => Promise<void>;
  setGoal: (goal: HunterGoal) => Promise<void>;
  tapExercise: (exercise: string, amount: number) => Promise<void>;
  tryClaimQuest: (quest: QuestDef, period: 'daily' | 'weekly') => Promise<string | null>;
};

function weekKey() {
  const d = new Date();
  const onejan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
}

const METRIC_KEYS = [
  ...new Set(EXERCISE_CATALOG.map((e) => e.metricKey)),
  'run_km',
  'situps',
];

async function questProgress(quest: QuestDef): Promise<number> {
  const today = todayKey();
  switch (quest.metric) {
    case 'steps': {
      const w = await getWearable(today);
      return w?.steps ?? 0;
    }
    case 'run_km_week':
      return weekRunKm();
    case 'run_km':
      return sumExercise(today, 'run_km');
    case 'hair_nutrition_days':
      return hairNutritionDaysThisWeek();
    case 'streak_days': {
      const dates = await getActiveDates();
      return streakFromDates(dates);
    }
    case 'rep_volume_week':
      return repVolumeWeek();
    case 'steps_week':
      return stepsWeek();
    case 'aerobic_week':
      return sumExerciseWeek('aerobic_min');
    case 'gym_days_week':
      return gymDaysWeek();
    case 'burpees_week':
      return sumExerciseWeek('burpees');
    default:
      return sumExercise(today, quest.metric);
  }
}

export const usePlayer = create<PlayerState>((set, get) => ({
  ready: false,
  totalXp: 0,
  level: 1,
  xpInLevel: 0,
  xpNeeded: 100,
  rank: 'E',
  streak: 0,
  goal: 'general_hunter',
  className: 'All-Rounder',
  today: {},
  stats: { str: 0, con: 0, end: 0, int: 0, sta: 0 },
  wearable: null,
  claimedDaily: new Set(),
  claimedWeekly: new Set(),
  dailyQuests: [],
  weeklyQuests: [],
  weekly: {},
  penaltyText: null,
  achievements: [],

  refresh: async () => {
    const totalXp = await getTotalXp();
    const { level, xpInLevel, xpNeeded } = levelFromTotalXp(totalXp);
    const rank = rankFromLevel(level);
    const dates = await getActiveDates();
    const streak = streakFromDates(dates);
    const today = todayKey();
    const todayMap: Record<string, number> = {};
    for (const m of METRIC_KEYS) {
      todayMap[m] = await sumExercise(today, m);
    }
    todayMap.hair_foods = await hairFoodCount(today);
    const wearable = await getWearable(today);
    const steps = wearable?.steps ?? 0;
    if (wearable) todayMap.steps = steps;

    const goalRaw = (await getMeta('hunter_goal')) as HunterGoal | null;
    const goal: HunterGoal = goalRaw && GOAL_OPTIONS.some((g) => g.id === goalRaw) ? goalRaw : 'general_hunter';
    const className = GOAL_OPTIONS.find((g) => g.id === goal)?.className ?? 'All-Rounder';
    const { daily, weekly } = questsForGoal(goal);

    const claimedDaily = new Set<string>();
    const claimedWeekly = new Set<string>();
    for (const q of daily) {
      if (await isQuestClaimed(q.id, today)) claimedDaily.add(q.id);
    }
    const wk = weekKey();
    for (const q of weekly) {
      if (await isQuestClaimed(q.id, wk)) claimedWeekly.add(q.id);
    }

    const weeklyMap: Record<string, number> = {
      run_km_week: await weekRunKm(),
      hair_nutrition_days: await hairNutritionDaysThisWeek(),
      streak_days: streak,
      rep_volume_week: await repVolumeWeek(),
      steps_week: await stepsWeek(),
      aerobic_week: await sumExerciseWeek('aerobic_min'),
      gym_days_week: await gymDaysWeek(),
      burpees_week: await sumExerciseWeek('burpees'),
    };

    const trainedToday = dates.has(today);
    let penaltyText: string | null = null;
    if (!trainedToday && !hadTrainingYesterday(dates) && streak > 0) {
      const idx = streak % PENALTY_LINES.length;
      penaltyText = PENALTY_LINES[idx];
    }

    const stats = computeStats(todayMap, steps);
    const achCtx: AchievementContext = {
      totalXp,
      level,
      streak,
      weekRunKm: weeklyMap.run_km_week,
      repVolumeWeek: weeklyMap.rep_volume_week,
    };
    for (const id of unlockedIds(achCtx)) {
      await unlockAchievement(id);
    }
    const achievements = await getUnlockedAchievements();

    set({
      ready: true,
      totalXp,
      level,
      xpInLevel,
      xpNeeded,
      rank,
      streak,
      goal,
      className,
      today: todayMap,
      stats,
      wearable,
      claimedDaily,
      claimedWeekly,
      dailyQuests: daily,
      weeklyQuests: weekly,
      weekly: weeklyMap,
      penaltyText,
      achievements,
    });
  },

  setGoal: async (goal) => {
    await setMeta('hunter_goal', goal);
    await get().refresh();
  },

  tapExercise: async (exercise, amount) => {
    const today = todayKey();
    await logExercise(today, exercise, amount);
    const xp = xpForReps(exercise, amount);
    if (xp > 0) await addXp(xp);
    await get().refresh();
  },

  tryClaimQuest: async (quest, period) => {
    const progress = await questProgress(quest);
    if (progress < quest.target) return `Need ${quest.target - progress} more`;
    const periodKey = period === 'daily' ? todayKey() : weekKey();
    const claimed = await claimQuest(quest.id, periodKey);
    if (!claimed) return 'Already claimed';
    await addXp(quest.xpReward);
    await get().refresh();
    return null;
  },
}));