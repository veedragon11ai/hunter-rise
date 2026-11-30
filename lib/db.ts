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

export type WearableExtra = {
  date: string;
  calories: number;
  distanceM: number;
  avgHr: number;
  maxHr: number;
  minHr: number;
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
    CREATE TABLE IF NOT EXISTS gym_routines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS gym_routine_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      routine_id INTEGER NOT NULL,
      exercise_name TEXT NOT NULL,
      sets INTEGER NOT NULL DEFAULT 3,
      reps INTEGER NOT NULL DEFAULT 10,
      weight_kg REAL,
      FOREIGN KEY (routine_id) REFERENCES gym_routines(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS achievements_unlocked (
      achievement_id TEXT PRIMARY KEY,
      unlocked_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS wearable_hourly (
      date TEXT NOT NULL,
      hour INTEGER NOT NULL,
      steps INTEGER DEFAULT 0,
      PRIMARY KEY (date, hour)
    );
    CREATE TABLE IF NOT EXISTS wearable_daily_extra (
      date TEXT PRIMARY KEY,
      calories INTEGER DEFAULT 0,
      distance_m REAL DEFAULT 0,
      avg_hr INTEGER DEFAULT 0,
      max_hr INTEGER DEFAULT 0,
      min_hr INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS hr_samples (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      recorded_at TEXT NOT NULL,
      bpm INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_hr_samples_date ON hr_samples(date);
    CREATE TABLE IF NOT EXISTS focus_module_done (
      module_id TEXT PRIMARY KEY,
      track_id TEXT NOT NULL,
      completed_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS meal_photo_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      photo_uri TEXT NOT NULL,
      kcal INTEGER NOT NULL,
      protein_g REAL DEFAULT 0,
      carbs_g REAL DEFAULT 0,
      fat_g REAL DEFAULT 0,
      label TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS vo2_max_log (
      date TEXT PRIMARY KEY,
      vo2 REAL NOT NULL,
      source TEXT DEFAULT 'health_connect'
    );
    CREATE TABLE IF NOT EXISTS sleep_stages (
      date TEXT PRIMARY KEY,
      deep_min INTEGER DEFAULT 0,
      rem_min INTEGER DEFAULT 0,
      light_min INTEGER DEFAULT 0,
      awake_min INTEGER DEFAULT 0
    );
  `);
  const row = await db.getFirstAsync<{ value: string }>(
    `SELECT value FROM meta WHERE key = 'total_xp'`
  );
  if (!row) {
    await db.runAsync(`INSERT INTO meta (key, value) VALUES ('total_xp', '0')`);
  }
  if (!(await getMeta('hunter_goal'))) {
    await setMeta('hunter_goal', 'general_hunter');
  }
  const goal = await getMeta('hunter_goal');
  if (goal === 'hair_health') {
    await setMeta('hunter_goal', 'vitality_restore');
  }
  if (!(await getMeta('active_focus_track'))) {
    await setMeta('active_focus_track', 'spanish_a1');
  }
  return db;
}

export async function getActiveFocusTrack(): Promise<string> {
  return (await getMeta('active_focus_track')) ?? 'spanish_a1';
}

export async function setActiveFocusTrack(trackId: string): Promise<void> {
  await setMeta('active_focus_track', trackId);
}

export async function completeFocusModule(moduleId: string, trackId: string): Promise<boolean> {
  const database = await getDb();
  try {
    await database.runAsync(
      `INSERT INTO focus_module_done (module_id, track_id, completed_at) VALUES (?, ?, datetime('now'))`,
      moduleId,
      trackId
    );
    return true;
  } catch {
    return false;
  }
}

export async function isFocusModuleDone(moduleId: string): Promise<boolean> {
  const database = await getDb();
  const row = await database.getFirstAsync(`SELECT 1 FROM focus_module_done WHERE module_id = ?`, moduleId);
  return !!row;
}

export async function listCompletedModules(trackId: string): Promise<string[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ module_id: string }>(
    `SELECT module_id FROM focus_module_done WHERE track_id = ?`,
    trackId
  );
  return rows.map((r) => r.module_id);
}

export async function getMeta(key: string): Promise<string | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ value: string }>(`SELECT value FROM meta WHERE key = ?`, key);
  return row?.value ?? null;
}

export async function setMeta(key: string, value: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    key,
    value
  );
}

export type GymRoutine = { id: number; name: string };
export type GymRoutineItem = {
  id: number;
  routine_id: number;
  exercise_name: string;
  sets: number;
  reps: number;
  weight_kg: number | null;
};

export async function listGymRoutines(): Promise<GymRoutine[]> {
  const database = await getDb();
  return database.getAllAsync(`SELECT id, name FROM gym_routines ORDER BY id DESC`);
}

export async function createGymRoutine(
  name: string,
  items: { exercise_name: string; sets: number; reps: number; weight_kg: number | null }[]
): Promise<number> {
  const database = await getDb();
  const res = await database.runAsync(`INSERT INTO gym_routines (name) VALUES (?)`, name);
  const routineId = res.lastInsertRowId;
  for (const it of items) {
    await database.runAsync(
      `INSERT INTO gym_routine_items (routine_id, exercise_name, sets, reps, weight_kg) VALUES (?, ?, ?, ?, ?)`,
      routineId,
      it.exercise_name,
      it.sets,
      it.reps,
      it.weight_kg
    );
  }
  return routineId;
}

export async function getRoutineItems(routineId: number): Promise<GymRoutineItem[]> {
  const database = await getDb();
  return database.getAllAsync(
    `SELECT id, routine_id, exercise_name, sets, reps, weight_kg FROM gym_routine_items WHERE routine_id = ? ORDER BY id`,
    routineId
  );
}

export async function deleteGymRoutine(id: number): Promise<void> {
  const database = await getDb();
  await database.runAsync(`DELETE FROM gym_routine_items WHERE routine_id = ?`, id);
  await database.runAsync(`DELETE FROM gym_routines WHERE id = ?`, id);
}

export async function sumExerciseWeek(metric: string): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0) as total FROM exercise_log
     WHERE exercise = ? AND date >= date('now', '-7 days')`,
    metric
  );
  return row?.total ?? 0;
}

export async function repVolumeWeek(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(amount), 0) as total FROM exercise_log
     WHERE date >= date('now', '-7 days')
     AND exercise NOT LIKE '%_min' AND exercise NOT IN ('run_km')`
  );
  return row?.total ?? 0;
}

export async function stepsWeek(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(steps), 0) as total FROM wearable WHERE date >= date('now', '-7 days')`
  );
  return row?.total ?? 0;
}

export async function gymDaysWeek(): Promise<number> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ date: string }>(
    `SELECT DISTINCT date FROM exercise_log WHERE date >= date('now', '-7 days')
     AND (exercise LIKE '%_sets' OR exercise IN ('bench_sets','deadlift_sets'))`
  );
  return rows.length;
}

export async function unlockAchievement(id: string): Promise<void> {
  const database = await getDb();
  try {
    await database.runAsync(`INSERT INTO achievements_unlocked (achievement_id) VALUES (?)`, id);
  } catch {
    /* already */
  }
}

export async function getUnlockedAchievements(): Promise<string[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ achievement_id: string }>(
    `SELECT achievement_id FROM achievements_unlocked`
  );
  return rows.map((r) => r.achievement_id);
}

export async function exportLocalSnapshot(): Promise<string> {
  const database = await getDb();
  const meta = await database.getAllAsync(`SELECT key, value FROM meta`);
  const logs = await database.getAllAsync(
    `SELECT date, exercise, amount FROM exercise_log ORDER BY date DESC LIMIT 500`
  );
  const runs = await database.getAllAsync(
    `SELECT date, distance_km, duration_sec FROM runs ORDER BY date DESC LIMIT 100`
  );
  return JSON.stringify({ meta, logs, runs, exportedAt: new Date().toISOString() }, null, 2);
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

function addDays(isoDate: string, delta: number): string {
  const d = new Date(isoDate + 'T12:00:00');
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

/** Last 7 calendar days (today included), zero-filled from local DB only. */
export async function getWearableHistory7Days(): Promise<WearableDay[]> {
  const database = await getDb();
  const today = new Date().toISOString().slice(0, 10);
  const start = addDays(today, -6);
  const rows = await database.getAllAsync<{
    date: string;
    steps: number;
    resting_hr: number;
    sleep_min: number;
    active_min: number;
    source: string;
  }>(
    `SELECT date, steps, resting_hr, sleep_min, active_min, source FROM wearable
     WHERE date >= ? AND date <= ? ORDER BY date ASC`,
    start,
    today
  );
  const byDate = new Map(rows.map((r) => [r.date, r]));
  const out: WearableDay[] = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(start, i);
    const r = byDate.get(date);
    out.push(
      r
        ? {
            date: r.date,
            steps: r.steps,
            restingHr: r.resting_hr,
            sleepMin: r.sleep_min,
            activeMin: r.active_min,
            source: r.source,
          }
        : { date, steps: 0, restingHr: 0, sleepMin: 0, activeMin: 0, source: 'none' }
    );
  }
  return out;
}

export async function getLastHealthSync(): Promise<string | null> {
  return getMeta('last_health_sync');
}

export async function setLastHealthSync(iso: string): Promise<void> {
  await setMeta('last_health_sync', iso);
}

/** Sum active minutes over rolling 7 days (wearable table). */
export async function activeMinutesWeek(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ total: number }>(
    `SELECT COALESCE(SUM(active_min), 0) as total FROM wearable WHERE date >= date('now', '-7 days')`
  );
  return row?.total ?? 0;
}

export async function clearHrSamplesForDate(date: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(`DELETE FROM hr_samples WHERE date = ?`, date);
}

export async function insertHrSamples(date: string, samples: { recordedAt: string; bpm: number }[]): Promise<void> {
  const database = await getDb();
  await clearHrSamplesForDate(date);
  for (const s of samples) {
    await database.runAsync(
      `INSERT INTO hr_samples (date, recorded_at, bpm) VALUES (?, ?, ?)`,
      date,
      s.recordedAt,
      s.bpm
    );
  }
}

export async function getHrSamplesForDate(date: string): Promise<{ recordedAt: string; bpm: number }[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ recorded_at: string; bpm: number }>(
    `SELECT recorded_at, bpm FROM hr_samples WHERE date = ? ORDER BY recorded_at ASC`,
    date
  );
  return rows.map((r) => ({ recordedAt: r.recorded_at, bpm: r.bpm }));
}

export async function upsertHourlySteps(
  date: string,
  hourly: { hour: number; steps: number }[]
): Promise<void> {
  const database = await getDb();
  await database.runAsync(`DELETE FROM wearable_hourly WHERE date = ?`, date);
  for (const h of hourly) {
    await database.runAsync(
      `INSERT INTO wearable_hourly (date, hour, steps) VALUES (?, ?, ?)`,
      date,
      h.hour,
      h.steps
    );
  }
}

export async function getHourlyStepsForDate(date: string): Promise<number[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{ hour: number; steps: number }>(
    `SELECT hour, steps FROM wearable_hourly WHERE date = ? ORDER BY hour ASC`,
    date
  );
  const arr = new Array(24).fill(0);
  for (const r of rows) {
    if (r.hour >= 0 && r.hour < 24) arr[r.hour] = r.steps;
  }
  return arr;
}

export async function upsertWearableExtra(extra: WearableExtra): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO wearable_daily_extra (date, calories, distance_m, avg_hr, max_hr, min_hr)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET
       calories = excluded.calories,
       distance_m = excluded.distance_m,
       avg_hr = excluded.avg_hr,
       max_hr = excluded.max_hr,
       min_hr = excluded.min_hr`,
    extra.date,
    extra.calories,
    extra.distanceM,
    extra.avgHr,
    extra.maxHr,
    extra.minHr
  );
}

export async function getWearableExtra(date: string): Promise<WearableExtra | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{
    date: string;
    calories: number;
    distance_m: number;
    avg_hr: number;
    max_hr: number;
    min_hr: number;
  }>(`SELECT * FROM wearable_daily_extra WHERE date = ?`, date);
  if (!row) return null;
  return {
    date: row.date,
    calories: row.calories,
    distanceM: row.distance_m,
    avgHr: row.avg_hr,
    maxHr: row.max_hr,
    minHr: row.min_hr,
  };
}

/** 30-day history (today included) for Grafana-style trend panels. */
export async function getWearableHistory30Days(): Promise<WearableDay[]> {
  const database = await getDb();
  const today = new Date().toISOString().slice(0, 10);
  const start = addDays(today, -29);
  const rows = await database.getAllAsync<{
    date: string;
    steps: number;
    resting_hr: number;
    sleep_min: number;
    active_min: number;
    source: string;
  }>(
    `SELECT date, steps, resting_hr, sleep_min, active_min, source FROM wearable
     WHERE date >= ? AND date <= ? ORDER BY date ASC`,
    start,
    today
  );
  const byDate = new Map(rows.map((r) => [r.date, r]));
  const out: WearableDay[] = [];
  for (let i = 0; i < 30; i++) {
    const date = addDays(start, i);
    const r = byDate.get(date);
    out.push(
      r
        ? {
            date: r.date,
            steps: r.steps,
            restingHr: r.resting_hr,
            sleepMin: r.sleep_min,
            activeMin: r.active_min,
            source: r.source,
          }
        : { date, steps: 0, restingHr: 0, sleepMin: 0, activeMin: 0, source: 'none' }
    );
  }
  return out;
}

export async function avgStepsLast7(): Promise<number> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ avg: number }>(
    `SELECT COALESCE(AVG(steps), 0) as avg FROM wearable WHERE date >= date('now', '-7 days')`
  );
  return Math.round(row?.avg ?? 0);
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

export type MealLog = {
  id: number;
  date: string;
  photoUri: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  label: string | null;
  createdAt: string;
};

export async function logMeal(entry: Omit<MealLog, 'id' | 'createdAt'> & { createdAt?: string }): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO meal_photo_log (date, photo_uri, kcal, protein_g, carbs_g, fat_g, label) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    entry.date,
    entry.photoUri,
    entry.kcal,
    entry.proteinG,
    entry.carbsG,
    entry.fatG,
    entry.label ?? ''
  );
}

export async function listMealsForDate(date: string): Promise<MealLog[]> {
  const database = await getDb();
  const rows = await database.getAllAsync<{
    id: number;
    date: string;
    photo_uri: string;
    kcal: number;
    protein_g: number;
    carbs_g: number;
    fat_g: number;
    label: string | null;
    created_at: string;
  }>(
    `SELECT id, date, photo_uri, kcal, protein_g, carbs_g, fat_g, label, created_at
     FROM meal_photo_log WHERE date = ? ORDER BY id DESC`,
    date
  );
  return rows.map((r) => ({
    id: r.id,
    date: r.date,
    photoUri: r.photo_uri,
    kcal: r.kcal,
    proteinG: r.protein_g,
    carbsG: r.carbs_g,
    fatG: r.fat_g,
    label: r.label,
    createdAt: r.created_at,
  }));
}

export async function sumMealsForDate(date: string): Promise<{ kcal: number; proteinG: number }> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ kcal: number; protein: number }>(
    `SELECT COALESCE(SUM(kcal), 0) as kcal, COALESCE(SUM(protein_g), 0) as protein FROM meal_photo_log WHERE date = ?`,
    date
  );
  return { kcal: row?.kcal ?? 0, proteinG: row?.protein ?? 0 };
}

export async function deleteMeal(id: number): Promise<void> {
  const database = await getDb();
  await database.runAsync(`DELETE FROM meal_photo_log WHERE id = ?`, id);
}

export async function upsertVo2(date: string, vo2: number, source = 'health_connect'): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO vo2_max_log (date, vo2, source) VALUES (?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET vo2 = excluded.vo2, source = excluded.source`,
    date,
    vo2,
    source
  );
}

export async function getLatestVo2(): Promise<{ date: string; vo2: number } | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{ date: string; vo2: number }>(
    `SELECT date, vo2 FROM vo2_max_log ORDER BY date DESC LIMIT 1`
  );
  return row ?? null;
}

export type SleepStages = {
  date: string;
  deepMin: number;
  remMin: number;
  lightMin: number;
  awakeMin: number;
};

export async function upsertSleepStages(stages: SleepStages): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO sleep_stages (date, deep_min, rem_min, light_min, awake_min) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(date) DO UPDATE SET
       deep_min = excluded.deep_min,
       rem_min = excluded.rem_min,
       light_min = excluded.light_min,
       awake_min = excluded.awake_min`,
    stages.date,
    stages.deepMin,
    stages.remMin,
    stages.lightMin,
    stages.awakeMin
  );
}

export async function getSleepStages(date: string): Promise<SleepStages | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<{
    date: string;
    deep_min: number;
    rem_min: number;
    light_min: number;
    awake_min: number;
  }>(`SELECT * FROM sleep_stages WHERE date = ?`, date);
  if (!row) return null;
  return {
    date: row.date,
    deepMin: row.deep_min,
    remMin: row.rem_min,
    lightMin: row.light_min,
    awakeMin: row.awake_min,
  };
}
