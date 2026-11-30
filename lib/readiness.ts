/** Local readiness score (0–100) — not clinical, offline heuristic. */

export function computeReadiness(input: {
  sleepMin: number;
  sleepGoalMin: number;
  restingHr: number;
  stepsToday: number;
  stepGoal: number;
  activeMin: number;
}): { score: number; hint: string } {
  const { sleepMin, sleepGoalMin, restingHr, stepsToday, stepGoal, activeMin } = input;
  let sleepPts = 0;
  if (sleepGoalMin > 0) {
    const ratio = sleepMin / sleepGoalMin;
    sleepPts = Math.round(Math.min(1, ratio) * 40);
    if (ratio > 1.1) sleepPts = 36;
  }
  let loadPts = 0;
  if (stepGoal > 0) loadPts = Math.round(Math.min(1, stepsToday / stepGoal) * 25);
  let activePts = Math.round(Math.min(1, activeMin / 30) * 15);
  let hrPts = 15;
  if (restingHr > 0) {
    if (restingHr <= 58) hrPts = 20;
    else if (restingHr <= 65) hrPts = 18;
    else if (restingHr <= 72) hrPts = 15;
    else if (restingHr <= 80) hrPts = 10;
    else hrPts = 6;
  }
  const score = Math.max(0, Math.min(100, sleepPts + loadPts + activePts + hrPts));
  let hint = 'Balanced day — train if you feel fresh.';
  if (score < 40) hint = 'Low readiness — prioritize sleep and easy movement.';
  else if (score >= 75) hint = 'High readiness — good window for harder quests.';
  return { score, hint };
}