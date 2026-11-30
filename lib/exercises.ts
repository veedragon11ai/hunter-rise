import { VITALITY_DRILLS, VITALITY_FOODS } from './vitalityProgram';

export type ExerciseCategory =
  | 'calisthenics'
  | 'mma'
  | 'cardio'
  | 'flexibility'
  | 'gym'
  | 'vitality';

/** @deprecated internal key */
export type LegacyCategory = 'hair_support';

export type ExerciseDef = {
  id: string;
  name: string;
  category: ExerciseCategory;
  tags: string[];
  metricKey: string;
  unit: 'reps' | 'sec' | 'min' | 'km';
  defaultIncrements: number[];
  defaultGoal?: number;
  xpPerUnit: number;
  note?: string;
};

const BASE: ExerciseDef[] = [
  { id: 'pushups', name: 'Push-ups', category: 'calisthenics', tags: ['chest', 'str'], metricKey: 'pushups', unit: 'reps', defaultIncrements: [1, 5, 10], defaultGoal: 50, xpPerUnit: 2 },
  { id: 'pullups', name: 'Pull-ups', category: 'calisthenics', tags: ['back', 'str'], metricKey: 'pullups', unit: 'reps', defaultIncrements: [1, 3, 5], defaultGoal: 15, xpPerUnit: 4 },
  { id: 'squats', name: 'Squats', category: 'calisthenics', tags: ['legs', 'str'], metricKey: 'squats', unit: 'reps', defaultIncrements: [1, 5, 20], defaultGoal: 80, xpPerUnit: 2 },
  { id: 'situps', name: 'Sit-ups', category: 'calisthenics', tags: ['core'], metricKey: 'situps', unit: 'reps', defaultIncrements: [1, 5, 20], defaultGoal: 50, xpPerUnit: 1.5 },
  { id: 'dips', name: 'Dips', category: 'calisthenics', tags: ['triceps'], metricKey: 'dips', unit: 'reps', defaultIncrements: [1, 5, 10], xpPerUnit: 2.5 },
  { id: 'lunges', name: 'Lunges', category: 'calisthenics', tags: ['legs'], metricKey: 'lunges', unit: 'reps', defaultIncrements: [5, 10, 20], xpPerUnit: 1.5 },
  { id: 'burpees', name: 'Burpees', category: 'cardio', tags: ['full_body', 'mma'], metricKey: 'burpees', unit: 'reps', defaultIncrements: [1, 5, 10], xpPerUnit: 3 },
  { id: 'jump_rope', name: 'Jump rope', category: 'cardio', tags: ['endurance'], metricKey: 'jump_rope', unit: 'reps', defaultIncrements: [50, 100, 200], xpPerUnit: 0.2 },
  { id: 'plank', name: 'Plank', category: 'calisthenics', tags: ['core', 'con'], metricKey: 'plank_seconds', unit: 'sec', defaultIncrements: [15, 30, 60], defaultGoal: 120, xpPerUnit: 0.15 },
  { id: 'mountain_climbers', name: 'Mountain climbers', category: 'cardio', tags: ['core'], metricKey: 'mountain_climbers', unit: 'reps', defaultIncrements: [10, 20, 50], xpPerUnit: 0.5 },
  { id: 'brisk_walk', name: 'Brisk walk', category: 'cardio', tags: ['zone2'], metricKey: 'brisk_walk_min', unit: 'min', defaultIncrements: [5, 15, 30], xpPerUnit: 3 },
  { id: 'aerobic', name: 'Zone-2 cardio', category: 'cardio', tags: ['zone2', 'endurance'], metricKey: 'aerobic_min', unit: 'min', defaultIncrements: [5, 15, 30], defaultGoal: 45, xpPerUnit: 2.5 },
  { id: 'shadow_box', name: 'Shadow boxing', category: 'mma', tags: ['skill'], metricKey: 'shadow_box_min', unit: 'min', defaultIncrements: [3, 5, 10], xpPerUnit: 6 },
  { id: 'jab_cross_drill', name: 'Jab-cross drill', category: 'mma', tags: ['combo'], metricKey: 'jab_cross', unit: 'reps', defaultIncrements: [20, 50, 100], xpPerUnit: 0.3 },
  { id: 'teep_kicks', name: 'Teep / front kicks', category: 'mma', tags: ['muay_thai'], metricKey: 'teep_kicks', unit: 'reps', defaultIncrements: [10, 20, 50], xpPerUnit: 0.4 },
  { id: 'sprawl', name: 'Sprawls', category: 'mma', tags: ['wrestling'], metricKey: 'sprawls', unit: 'reps', defaultIncrements: [5, 10, 20], xpPerUnit: 2 },
  { id: 'hip_openers', name: 'Hip openers', category: 'flexibility', tags: ['mobility'], metricKey: 'hip_open_min', unit: 'min', defaultIncrements: [3, 5, 10], xpPerUnit: 2 },
  { id: 'yoga_flow', name: 'Yoga flow', category: 'flexibility', tags: ['recovery'], metricKey: 'yoga_min', unit: 'min', defaultIncrements: [5, 10, 20], xpPerUnit: 2 },
  { id: 'neck_release', name: 'Neck release', category: 'flexibility', tags: ['vitality', 'recovery'], metricKey: 'neck_release_min', unit: 'min', defaultIncrements: [2, 4, 8], xpPerUnit: 3 },
  { id: 'scalp_massage', name: '4-min tension release', category: 'vitality', tags: ['recovery', 'circulation'], metricKey: 'scalp_massage_min', unit: 'min', defaultIncrements: [1, 2, 4], defaultGoal: 4, xpPerUnit: 8 },
  { id: 'protein_meal', name: 'High-protein meal', category: 'vitality', tags: ['nutrition'], metricKey: 'protein_meals', unit: 'reps', defaultIncrements: [1], defaultGoal: 2, xpPerUnit: 40 },
  { id: 'bench_press', name: 'Bench press (sets logged)', category: 'gym', tags: ['chest', 'gym'], metricKey: 'bench_sets', unit: 'reps', defaultIncrements: [1, 3, 5], xpPerUnit: 8, note: 'Log completed working sets' },
  { id: 'deadlift', name: 'Deadlift (sets logged)', category: 'gym', tags: ['back', 'gym'], metricKey: 'deadlift_sets', unit: 'reps', defaultIncrements: [1, 3, 5], xpPerUnit: 10 },
  { id: 'ohp', name: 'Overhead press (sets)', category: 'gym', tags: ['shoulders', 'gym'], metricKey: 'ohp_sets', unit: 'reps', defaultIncrements: [1, 3, 5], xpPerUnit: 8 },
  { id: 'row', name: 'Barbell row (sets)', category: 'gym', tags: ['back', 'gym'], metricKey: 'row_sets', unit: 'reps', defaultIncrements: [1, 3, 5], xpPerUnit: 8 },
  { id: 'lat_pulldown', name: 'Lat pulldown (sets)', category: 'gym', tags: ['back', 'gym'], metricKey: 'lat_sets', unit: 'reps', defaultIncrements: [1, 3, 5], xpPerUnit: 7 },
  { id: 'leg_press', name: 'Leg press (sets)', category: 'gym', tags: ['legs', 'gym'], metricKey: 'leg_press_sets', unit: 'reps', defaultIncrements: [1, 3, 5], xpPerUnit: 7 },
];

export const EXERCISE_CATALOG: ExerciseDef[] = [
  ...BASE,
  ...VITALITY_DRILLS.filter((h) => !BASE.some((b) => b.id === h.id)).map((h) => ({
    id: h.id,
    name: h.title,
    category: 'vitality' as ExerciseCategory,
    tags: ['vitality', 'protocol'],
    metricKey: h.id === 'zone2_cardio' ? 'aerobic_min' : h.id === 'scalp_massage' ? 'scalp_massage_min' : 'neck_release_min',
    unit: 'min' as const,
    defaultIncrements: [h.durationMin > 0 ? h.durationMin : 1],
    xpPerUnit: h.xpPerSession / Math.max(1, h.durationMin),
    note: h.science,
  })),
];

export const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  calisthenics: 'Calisthenics',
  mma: 'MMA Drills',
  cardio: 'Cardio',
  flexibility: 'Flexibility',
  gym: 'Gym Lifts',
  vitality: 'Recovery & Fuel',
};

export { VITALITY_FOODS as HAIR_FOODS };

export function searchExercises(query: string, category?: ExerciseCategory): ExerciseDef[] {
  const q = query.trim().toLowerCase();
  return EXERCISE_CATALOG.filter((e) => {
    if (category && e.category !== category) return false;
    if (!q) return true;
    return (
      e.name.toLowerCase().includes(q) ||
      e.tags.some((t) => t.includes(q)) ||
      e.category.includes(q)
    );
  });
}