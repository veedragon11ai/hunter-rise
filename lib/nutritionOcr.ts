import type { FoodCatalogItem } from './foodCatalog';
import { FOOD_CATALOG, searchFoodCatalog } from './foodCatalog';

export type NutritionEstimate = {
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  label: string;
  source: 'ocr' | 'catalog' | 'manual';
};

const KCAL_RE = /(?:kcal|calories|energy)[\s:]*(\d{2,4})/i;
const PROTEIN_RE = /protein[\s:]*(\d{1,3})\s*g/i;
const CARBS_RE = /(?:carbohydrate|carbs)[\s:]*(\d{1,3})\s*g/i;
const FAT_RE = /(?:fat|total fat)[\s:]*(\d{1,3})\s*g/i;

export function parseNutritionFromText(text: string): NutritionEstimate | null {
  const kcalM = text.match(KCAL_RE);
  if (!kcalM) return null;
  const kcal = Number(kcalM[1]);
  const proteinG = Number(PROTEIN_RE.exec(text)?.[1] ?? 0);
  const carbsG = Number(CARBS_RE.exec(text)?.[1] ?? 0);
  const fatG = Number(FAT_RE.exec(text)?.[1] ?? 0);
  if (!Number.isFinite(kcal)) return null;
  return {
    kcal,
    proteinG: Number.isFinite(proteinG) ? proteinG : 0,
    carbsG: Number.isFinite(carbsG) ? carbsG : 0,
    fatG: Number.isFinite(fatG) ? fatG : 0,
    label: 'Label scan',
    source: 'ocr',
  };
}

export function guessFoodFromText(text: string): FoodCatalogItem | null {
  const lower = text.toLowerCase();
  for (const item of FOOD_CATALOG) {
    if (item.keywords.some((k) => lower.includes(k))) return item;
  }
  return searchFoodCatalog(text.split(/\s+/)[0] ?? '')[0] ?? null;
}

export function catalogToEstimate(item: FoodCatalogItem): NutritionEstimate {
  return {
    kcal: item.kcal,
    proteinG: item.proteinG,
    carbsG: item.carbsG,
    fatG: item.fatG,
    label: item.name,
    source: 'catalog',
  };
}