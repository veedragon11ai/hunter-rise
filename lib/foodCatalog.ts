/** Offline common foods for photo fallback + search (kcal per typical serving). */

export type FoodCatalogItem = {
  id: string;
  name: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  keywords: string[];
};

export const FOOD_CATALOG: FoodCatalogItem[] = [
  { id: 'rice_bowl', name: 'Rice bowl (1 plate)', kcal: 350, proteinG: 7, carbsG: 72, fatG: 4, keywords: ['rice', 'biryani', 'pulao'] },
  { id: 'roti_2', name: 'Roti ×2', kcal: 240, proteinG: 8, carbsG: 48, fatG: 4, keywords: ['roti', 'chapati'] },
  { id: 'dal', name: 'Dal (1 cup)', kcal: 180, proteinG: 12, carbsG: 28, fatG: 3, keywords: ['dal', 'lentil'] },
  { id: 'chicken', name: 'Chicken curry (1 cup)', kcal: 280, proteinG: 28, carbsG: 6, fatG: 16, keywords: ['chicken'] },
  { id: 'egg_2', name: 'Eggs ×2', kcal: 156, proteinG: 12, carbsG: 1, fatG: 11, keywords: ['egg', 'omelette'] },
  { id: 'maggi', name: 'Instant noodles (pack)', kcal: 385, proteinG: 8, carbsG: 54, fatG: 14, keywords: ['maggi', 'noodle', 'ramen'] },
  { id: 'milk', name: 'Milk glass', kcal: 200, proteinG: 8, carbsG: 24, fatG: 8, keywords: ['milk', 'bournvita', 'horlicks'] },
  { id: 'salad', name: 'Mixed salad bowl', kcal: 120, proteinG: 4, carbsG: 18, fatG: 4, keywords: ['salad'] },
  { id: 'paneer', name: 'Paneer dish (1 cup)', kcal: 320, proteinG: 18, carbsG: 12, fatG: 22, keywords: ['paneer'] },
  { id: 'fruit', name: 'Fruit portion', kcal: 95, proteinG: 1, carbsG: 24, fatG: 0, keywords: ['apple', 'banana', 'fruit'] },
  { id: 'coffee', name: 'Coffee (black/small milk)', kcal: 40, proteinG: 2, carbsG: 4, fatG: 1, keywords: ['coffee', 'chai'] },
  { id: 'protein_shake', name: 'Protein shake', kcal: 220, proteinG: 30, carbsG: 12, fatG: 4, keywords: ['whey', 'protein'] },
];

export function searchFoodCatalog(q: string, limit = 8): FoodCatalogItem[] {
  const t = q.trim().toLowerCase();
  if (!t) return FOOD_CATALOG.slice(0, limit);
  return FOOD_CATALOG.filter(
    (f) => f.name.toLowerCase().includes(t) || f.keywords.some((k) => k.includes(t) || t.includes(k))
  ).slice(0, limit);
}