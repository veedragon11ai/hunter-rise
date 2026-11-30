import * as FileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';
import { catalogToEstimate, guessFoodFromText, parseNutritionFromText, type NutritionEstimate } from './nutritionOcr';
import { FOOD_CATALOG } from './foodCatalog';

async function recognizeTextFromUri(uri: string): Promise<string> {
  if (Platform.OS !== 'android') return '';
  try {
    const TextRecognition = require('@react-native-ml-kit/text-recognition');
    const path = uri.replace('file://', '');
    const result = await TextRecognition.recognize(path);
    if (typeof result === 'string') return result;
    if (result?.text) return result.text;
    if (Array.isArray(result?.blocks)) {
      return result.blocks.map((b: { text: string }) => b.text).join('\n');
    }
  } catch {
    /* ML Kit optional at runtime */
  }
  return '';
}

/** Photo → OCR label or catalog guess (offline). */
export async function analyzeFoodPhoto(localUri: string): Promise<{ text: string; estimate: NutritionEstimate }> {
  const text = await recognizeTextFromUri(localUri);
  const fromLabel = text ? parseNutritionFromText(text) : null;
  if (fromLabel) return { text, estimate: fromLabel };

  const guess = text ? guessFoodFromText(text) : null;
  if (guess) return { text, estimate: catalogToEstimate(guess) };

  return {
    text,
    estimate: catalogToEstimate(FOOD_CATALOG[0]),
  };
}

export async function persistFoodPhoto(tempUri: string): Promise<string> {
  const dir = `${FileSystem.documentDirectory}meal_photos/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const dest = `${dir}meal_${Date.now()}.jpg`;
  await FileSystem.copyAsync({ from: tempUri, to: dest });
  return dest;
}