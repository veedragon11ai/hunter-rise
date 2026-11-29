import * as SQLite from 'expo-sqlite';

export type ExerciseLog = { date: string; exercise: string; amount: number };
export type RunLog = {
  id: number;
  date: string;
  distanceKm: number;
  durationSec: number;
  notes: string;
};
export type WearableDay = {
  date: string;
  steps: number;
  restingHr: number;
  sleepMin: number;
  activeMin: number;
  source: string;
};

let db: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('hunter_rise.db');
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS exercise_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      exercise TEXT NOT NULL,
      amount REAL NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS quest_claims (
      quest_id TEXT NOT NULL,
      period_key TEXT NOT NULL,
      claimed_at TEXT NOT NULL,
      PRIMARY KEY (quest_id, period_key)
    );
    CREATE TABLE IF NOT EXISTS runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      distance_km REAL NOT NULL,
      duration_sec INTEGER NOT NULL,
      notes TEXT
    );
    CREATE TABLE IF NOT EXISTS wearable (
      date TEXT PRIMARY KEY,
      steps INTEGER DEFAULT 0,
      resting_hr INTEGER DEFAULT 0,
      sleep_min INTEGER DEFAULT 0,
      active_min INTEGER DEFAULT 0,
      source TEXT DEFAULT 'manual'
    );
    CREATE TABLE IF NOT EXISTS hair_food_log (
      date TEXT NOT NULL,
      food_id TEXT NOT NULL,
      PRIMARY KEY (date, food_id)
    );
    CREATE TABLE IF NOT EXISTS weight_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      kg REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS progress_photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      uri TEXT NOT NULL
    );
  `);
  const row = await db.getFirstAsync<{ value: string }>(
    `SELECT value FROM meta WHERE key = 'total_xp'`
  );
  if (!row) {
    await db.runAsync(`INSERT INTO meta (key, value) VALUES ('total_xp', '0')`);
  }
  return db;
}

export async function getTotalXp(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ value: string }>(
    `SELECT value FROM meta WHERE key = 'total_xp'`
  );
  return row ? Number(row.value) : 0;
}

export async function addXp(amount: number): Promise<number> {
  const database = await getDb();
  const current = await getTotalXp();
  const next = current + amount;
  await database.runAsync(`UPDATE meta SET value = ? WHERE key = 'total_xp'`, String(next));
  return next;
}

export async function logExercise(date: string, exercise: string, delta: number): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO exercise_log (date, exercise, amount) VALUES (?, ?, ?)`,
    date,
    exercise,
    delta
  );
}

export async function sumExercise(date: string, exercise: string): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0) as total FROM exercise_log WHERE date = ? AND exercise = ?`,
    date,
    exercise
  );
  return row?.total ?? 0;
}

export async function sumExerciseAllTime(exercise: string): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0) as total FROM exercise_log WHERE exercise = ?`,
    exercise
  );
  return row?.total ?? 0;
}

export async function getActiveDates(): Promise<Set<string>> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ date: string }>(
    `SELECT DISTINCT date FROM exercise_log`
  );
  return new Set(rows.map((r) => r.date));
}

export async function claimQuest(questId: string, periodKey: string): Promise<boolean> {
  const database = await getDb();
  try {
    await database.runAsync(
      `INSERT INTO quest_claims (quest_id, period_key, claimed_at) VALUES (?, ?, datetime('now'))`,
      questId,
      periodKey
    );
    return true;
  } catch {
    return false;
  }
}

export async function isQuestClaimed(questId: string, periodKey: string): Promise<boolean> {
  const database = await getDb();
  const row = await database.getFirstAsync(
    `SELECT 1 FROM quest_claims WHERE quest_id = ? AND period_key = ?`,
    questId,
    periodKey
  );
  return !!row;
}

export async function upsertWearable(day: WearableDay): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO wearable (date, steps, resting_hr, sleep_min, active_min, source)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET
       steps = excluded.steps,
       resting_hr = COALESCE(excluded.resting_hr, wearable.resting_hr),
       sleep_min = COALESCE(excluded.sleep_min, wearable.sleep_min),
       active_min = COALESCE(excluded.active_min, wearable.active_min),
       source = excluded.source`,
    day.date,
    day.steps,
    day.restingHr,
    day.sleepMin,
    day.activeMin,
    day.source
  );
}

export async function getWearable(date: string): Promise<WearableDay | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{
    date: string;
    steps: number;
    resting_hr: number;
    sleep_min: number;
    active_min: number;
    source: string;
  }>(`SELECT * FROM wearable WHERE date = ?`, date);
  if (!row) return null;
  return {
    date: row.date,
    steps: row.steps,
    restingHr: row.resting_hr,
    sleepMin: row.sleep_min,
    activeMin: row.active_min,
    source: row.source,
  };
}

export async function logRun(distanceKm: number, durationSec: number, notes = ''): Promise<void> {
  const database = await getDb();
  const date = new Date().toISOString().slice(0, 10);
  await database.runAsync(
    `INSERT INTO runs (date, distance_km, duration_sec, notes) VALUES (?, ?, ?, ?)`,
    date,
    distanceKm,
    durationSec,
    notes
  );
  await logExercise(date, 'run_km', distanceKm);
}

export async function weekRunKm(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(distance_km), 0) as total FROM runs
     WHERE date >= date('now', '-7 days')`
  );
  return row?.total ?? 0;
}

export async function getHairFoodsForDate(date: string): Promise<string[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ food_id: string }>(
    `SELECT food_id FROM hair_food_log WHERE date = ?`,
    date
  );
  return rows.map((r) => r.food_id);
}

export async function toggleHairFood(date: string, foodId: string): Promise<boolean> {
  const database = await getDb();
  const exists = await database.getFirstAsync(
    `SELECT 1 FROM hair_food_log WHERE date = ? AND food_id = ?`,
    date,
    foodId
  );
  if (exists) {
    await database.runAsync(`DELETE FROM hair_food_log WHERE date = ? AND food_id = ?`, date, foodId);
    return false;
  }
  await database.runAsync(`INSERT INTO hair_food_log (date, food_id) VALUES (?, ?)`, date, foodId);
  return true;
}

export async function hairFoodCount(date: string): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ c: number }>(
    `SELECT COUNT(*) as c FROM hair_food_log WHERE date = ?`,
    date
  );
  return row?.c ?? 0;
}

export async function hairNutritionDaysThisWeek(): Promise<number> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ date: string; c: number }>(
    `SELECT date, COUNT(*) as c FROM hair_food_log
     WHERE date >= date('now', '-7 days')
     GROUP BY date
     HAVING c >= 3`
  );
  return rows.length;
}

export async function logWeight(kg: number): Promise<void> {
  const database = await getDb();
  const date = new Date().toISOString().slice(0, 10);
  await database.runAsync(`INSERT INTO weight_log (date, kg) VALUES (?, ?)`, date, kg);
}

export async function getWeights(): Promise<{ date: string; kg: number }[]> {
  const database = await getDb();
  return database.getAllAsync(`SELECT date, kg FROM weight_log ORDER BY date DESC LIMIT 30`);
}

export async function savePhoto(uri: string): Promise<void> {
  const database = await getDb();
  const date = new Date().toISOString().slice(0, 10);
  await database.runAsync(`INSERT INTO progress_photos (date, uri) VALUES (?, ?)`, date, uri);
}

export async function getPhotos(): Promise<{ date: string; uri: string }[]> {
  const database = await getDb();
  return database.getAllAsync(`SELECT date, uri FROM progress_photos ORDER BY id DESC LIMIT 20`);
}
