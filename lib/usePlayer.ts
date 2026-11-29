import { create } from 'zustand';
import {
  addXp,
  claimQuest,
  getActiveDates,
  getTotalXp,
  getWearable,
  hairFoodCount,
  hairNutritionDaysThisWeek,
  isQuestClaimed,
  logExercise,
  sumExercise,
  weekRunKm,
} from './db';
import {
  levelFromTotalXp,
  rankFromLevel,
  streakFromDates,
  todayKey,
  xpForReps,
} from './gameEngine';
import { DAILY_QUESTS, WEEKLY_QUESTS, type QuestDef } from './quests';

type PlayerState = {
  ready: boolean;
  totalXp: number;
  level: number;
  xpInLevel: number;
  xpNeeded: number;
  rank: ReturnType<typeof rankFromLevel>;
  streak: number;
  today: Record<string, number>;
  wearable: Awaited<ReturnType<typeof getWearable>>;
  claimedDaily: Set<string>;
  claimedWeekly: Set<string>;
  weekly: Record<string, number>;
  refresh: () => Promise<void>;
  tapExercise: (exercise: string, amount: number) => Promise<void>;
  tryClaimQuest: (quest: QuestDef, period: 'daily' | 'weekly') => Promise<string | null>;
};

function weekKey() {
  const d = new Date();
  const onejan = new Date(d.getFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - onejan.getTime()) / 86400000 + onejan.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${week}`;
}

async function questProgress(quest: QuestDef): Promise<number> {
  const today = todayKey();
  switch (quest.metric) {
    case 'pushups':
    case 'squats':
    case 'situps':
    case 'scalp_massage_min':
    case 'aerobic_min':
    case 'protein_meals':
      return sumExercise(today, quest.metric);
    case 'steps': {
      const w = await getWearable(today);
      return w?.steps ?? 0;
    }
    case 'run_km_week':
      return weekRunKm();
    case 'hair_nutrition_days':
      return hairNutritionDaysThisWeek();
    case 'streak_days': {
      const dates = await getActiveDates();
      return streakFromDates(dates);
    }
    default:
      return 0;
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
  today: {},
  wearable: null,
  claimedDaily: new Set(),
  claimedWeekly: new Set(),
  weekly: {},

  refresh: async () => {
    const totalXp = await getTotalXp();
    const { level, xpInLevel, xpNeeded } = levelFromTotalXp(totalXp);
    const rank = rankFromLevel(level);
    const dates = await getActiveDates();
    const streak = streakFromDates(dates);
    const today = todayKey();
    const metrics = ['pushups', 'squats', 'situps', 'scalp_massage_min', 'aerobic_min', 'protein_meals', 'run_km'];
    const todayMap: Record<string, number> = {};
    for (const m of metrics) {
      todayMap[m] = await sumExercise(today, m);
    }
    todayMap.hair_foods = await hairFoodCount(today);
    const wearable = await getWearable(today);
    if (wearable) todayMap.steps = wearable.steps;

    const claimedDaily = new Set<string>();
    const claimedWeekly = new Set<string>();
    for (const q of DAILY_QUESTS) {
      if (await isQuestClaimed(q.id, today)) claimedDaily.add(q.id);
    }
    const wk = weekKey();
    for (const q of WEEKLY_QUESTS) {
      if (await isQuestClaimed(q.id, wk)) claimedWeekly.add(q.id);
    }

    const weekly: Record<string, number> = {
      run_km_week: await weekRunKm(),
      hair_nutrition_days: await hairNutritionDaysThisWeek(),
      streak_days: streak,
    };

    set({
      ready: true,
      totalXp,
      level,
      xpInLevel,
      xpNeeded,
      rank,
      streak,
      today: todayMap,
      wearable,
      claimedDaily,
      claimedWeekly,
      weekly,
    });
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