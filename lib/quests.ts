export type QuestDef = {
  id: string;
  title: string;
  description: string;
  metric: string;
  target: number;
  xpReward: number;
  category: 'core' | 'hair' | 'cardio' | 'habit';
};

export const DAILY_QUESTS: QuestDef[] = [
  {
    id: 'pushups_50',
    title: 'Iron Chest',
    description: 'Complete 50 push-ups (any sets)',
    metric: 'pushups',
    target: 50,
    xpReward: 80,
    category: 'core',
  },
  {
    id: 'squats_80',
    title: 'Leg Forge',
    description: '80 squats total',
    metric: 'squats',
    target: 80,
    xpReward: 90,
    category: 'core',
  },
  {
    id: 'steps_8k',
    title: 'Patrol Route',
    description: '8,000 steps (Fitbit / Health Connect)',
    metric: 'steps',
    target: 8000,
    xpReward: 70,
    category: 'cardio',
  },
  {
    id: 'scalp_4',
    title: 'Scalp Protocol',
    description: '4 minutes gentle scalp massage',
    metric: 'scalp_massage_min',
    target: 4,
    xpReward: 60,
    category: 'hair',
  },
  {
    id: 'protein_meal',
    title: 'Growth Fuel',
    description: 'Log a high-protein meal (≥25g protein)',
    metric: 'protein_meals',
    target: 1,
    xpReward: 40,
    category: 'hair',
  },
  {
    id: 'aerobic_45',
    title: 'Bloodflow Quest',
    description: '45+ min moderate cardio (walk / jog zone 2)',
    metric: 'aerobic_min',
    target: 45,
    xpReward: 120,
    category: 'hair',
  },
];

export const WEEKLY_QUESTS: QuestDef[] = [
  {
    id: 'run_15km',
    title: 'Distance Hunter',
    description: 'Run or brisk-walk 15 km total this week',
    metric: 'run_km_week',
    target: 15,
    xpReward: 250,
    category: 'cardio',
  },
  {
    id: 'hair_foods_5',
    title: 'Micronutrient Week',
    description: '5 days: iron + zinc + vit D foods checked',
    metric: 'hair_nutrition_days',
    target: 5,
    xpReward: 200,
    category: 'hair',
  },
  {
    id: 'streak_7',
    title: 'Unbroken Chain',
    description: 'Train at least one rep on 7 consecutive days',
    metric: 'streak_days',
    target: 7,
    xpReward: 300,
    category: 'habit',
  },
];