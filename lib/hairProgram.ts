/** Evidence-informed habits — not medical advice; supports your training system. */

export type HairFood = {
  id: string;
  name: string;
  nutrient: string;
  note: string;
};

export const HAIR_FOODS: HairFood[] = [
  { id: 'eggs', name: 'Eggs', nutrient: 'Protein + biotin', note: 'Breakfast anchor for keratin support' },
  { id: 'lentils', name: 'Lentils / dal', nutrient: 'Iron + protein', note: 'Pair with vitamin C (lemon) for absorption' },
  { id: 'spinach', name: 'Spinach / greens', nutrient: 'Iron, folate', note: 'Cooked greens improve mineral uptake' },
  { id: 'pumpkin', name: 'Pumpkin seeds', nutrient: 'Zinc', note: 'Small handful is enough' },
  { id: 'yogurt', name: 'Curd / yogurt', nutrient: 'Protein, B vitamins', note: 'Easy post-workout snack' },
  { id: 'fish', name: 'Fish or omega-3', nutrient: 'Omega-3, protein', note: '2×/week if you eat fish' },
  { id: 'soy', name: 'Soy / tofu', nutrient: 'Plant protein', note: 'Linked to lower hair loss in observational data' },
  { id: 'cruciferous', name: 'Broccoli / cauliflower', nutrient: 'Micronutrients', note: 'Cruciferous veg in rotation' },
  { id: 'sun', name: 'Morning sun 15 min', nutrient: 'Vitamin D', note: 'Safe exposure; supplement if deficient' },
  { id: 'water', name: '2–3 L water', nutrient: 'Hydration', note: 'Skip sugary drinks — linked to more shedding' },
];

export const HAIR_EXERCISES = [
  {
    id: 'scalp_massage',
    title: 'Scalp massage',
    durationMin: 4,
    xpPerSession: 32,
    cautions: 'Light pressure, fingertips — not nails.',
    science: 'Small study: standardized 4 min/day → thicker hair at 24 weeks.',
  },
  {
    id: 'zone2_cardio',
    title: 'Zone 2 cardio',
    durationMin: 45,
    xpPerSession: 135,
    cautions: 'Aim for conversational pace — supports circulation without heavy androgen spike.',
    science: 'Literature suggests >60 min moderate aerobic may help AGA context vs heavy lifting only.',
  },
  {
    id: 'neck_release',
    title: 'Neck & shoulder release',
    durationMin: 8,
    xpPerSession: 24,
    cautions: 'Reduces tension headaches; better sleep → less stress shedding.',
    science: 'Stress and poor sleep worsen telogen effluvium.',
  },
  {
    id: 'avoid_heavy_lift',
    title: 'Swap max-lift day',
    durationMin: 0,
    xpPerSession: 50,
    cautions: 'On hair-focus days, prefer bodyweight + cardio over PR deadlifts.',
    science: 'Very heavy anaerobic blocks may raise androgens — personalize with your dermatologist.',
  },
];

export const HAIR_AVOID = [
  'Heavy alcohol',
  'Sugary sodas / energy drinks',
  'Back-to-back max-strength days without recovery',
  'Skipping protein after hard training',
];