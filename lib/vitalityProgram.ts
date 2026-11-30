/** Recovery & micronutrient support — neutral labels, same evidence-informed habits. */

export type VitalityFood = {
  id: string;
  name: string;
  nutrient: string;
  note: string;
};

export const VITALITY_FOODS: VitalityFood[] = [
  { id: 'eggs', name: 'Eggs', nutrient: 'Protein + biotin', note: 'Easy anchor for daily protein' },
  { id: 'lentils', name: 'Lentils / dal', nutrient: 'Iron + protein', note: 'Pair with vitamin C for absorption' },
  { id: 'spinach', name: 'Greens', nutrient: 'Iron, folate', note: 'Rotate cooked greens' },
  { id: 'pumpkin', name: 'Pumpkin seeds', nutrient: 'Zinc', note: 'Small handful' },
  { id: 'yogurt', name: 'Curd / yogurt', nutrient: 'Protein, B vitamins', note: 'Post-workout snack' },
  { id: 'fish', name: 'Fish or omega-3', nutrient: 'Omega-3, protein', note: '2×/week if you eat fish' },
  { id: 'soy', name: 'Soy / tofu', nutrient: 'Plant protein', note: 'Variety in rotation' },
  { id: 'cruciferous', name: 'Broccoli / cauliflower', nutrient: 'Micronutrients', note: 'Cruciferous rotation' },
  { id: 'sun', name: 'Morning sun 15 min', nutrient: 'Vitamin D', note: 'Safe exposure; supplement if low' },
  { id: 'water', name: '2–3 L water', nutrient: 'Hydration', note: 'Limit sugary drinks' },
];

export const VITALITY_DRILLS = [
  {
    id: 'scalp_massage',
    title: '4-min tension release',
    durationMin: 4,
    xpPerSession: 32,
    cautions: 'Light pressure, fingertips.',
    science: 'Gentle massage may support circulation and recovery.',
  },
  {
    id: 'zone2_cardio',
    title: 'Zone 2 cardio',
    durationMin: 45,
    xpPerSession: 135,
    cautions: 'Conversational pace.',
    science: 'Moderate aerobic supports endurance and recovery.',
  },
  {
    id: 'neck_release',
    title: 'Neck & shoulder release',
    durationMin: 8,
    xpPerSession: 24,
    cautions: 'Slow circles, no pain.',
    science: 'Mobility supports sleep and posture.',
  },
];

export const VITALITY_LIMITS = [
  'Heavy alcohol',
  'Sugary sodas / energy drinks',
  'Back-to-back max-strength days without recovery',
  'Skipping protein after hard training',
];

/** @deprecated use VITALITY_* — kept for imports during migration */
export const HAIR_FOODS = VITALITY_FOODS;
export const HAIR_EXERCISES = VITALITY_DRILLS;
export const HAIR_AVOID = VITALITY_LIMITS;