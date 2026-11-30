import { GOAL_CHARACTER } from './narrative';
import { DAILY_QUESTS, QUEST_POOL, WEEKLY_QUESTS, type QuestDef } from './quests';

export type HunterGoal =
  | 'fat_loss'
  | 'muscle'
  | 'endurance'
  | 'vitality_restore'
  | 'general_hunter'
  | 'mma_skill';

export const GOAL_OPTIONS: { id: HunterGoal; label: string; className: string; blurb: string }[] = [
  {
    id: 'general_hunter',
    label: 'General Hunter',
    className: 'All-Rounder',
    blurb: GOAL_CHARACTER.general_hunter.vow,
  },
  { id: 'fat_loss', label: 'Fat Loss', className: 'Shadow Runner', blurb: GOAL_CHARACTER.fat_loss.vow },
  { id: 'muscle', label: 'Muscle Build', className: 'Iron Berserker', blurb: GOAL_CHARACTER.muscle.vow },
  { id: 'endurance', label: 'Endurance', className: 'Wind Strider', blurb: GOAL_CHARACTER.endurance.vow },
  {
    id: 'vitality_restore',
    label: 'Recovery & Build',
    className: 'Vitality Knight',
    blurb: GOAL_CHARACTER.vitality_restore.vow,
  },
  { id: 'mma_skill', label: 'MMA Skill', className: 'Close Quarters', blurb: GOAL_CHARACTER.mma_skill.vow },
];

const DAILY_BY_GOAL: Record<HunterGoal, string[]> = {
  general_hunter: ['pushups_50', 'squats_80', 'steps_8k', 'plank_120'],
  fat_loss: ['steps_10k', 'aerobic_45', 'squats_60', 'burpees_30'],
  muscle: ['pushups_60', 'pullups_15', 'squats_100', 'protein_meal'],
  endurance: ['run_3k', 'steps_10k', 'aerobic_45', 'jump_rope_500'],
  vitality_restore: ['scalp_4', 'aerobic_45', 'protein_meal', 'neck_release_8'],
  mma_skill: ['shadow_15', 'burpees_40', 'squats_80', 'plank_180'],
};

const WEEKLY_BY_GOAL: Record<HunterGoal, string[]> = {
  general_hunter: ['run_15km', 'streak_7', 'volume_500'],
  fat_loss: ['run_20km', 'steps_60k', 'streak_7'],
  muscle: ['volume_800', 'streak_7', 'gym_4'],
  endurance: ['run_25km', 'cardio_300', 'streak_7'],
  vitality_restore: ['hair_foods_5', 'aerobic_250', 'streak_7'],
  mma_skill: ['volume_600', 'burpees_200', 'streak_7'],
};

export function questsForGoal(goal: HunterGoal): { daily: QuestDef[]; weekly: QuestDef[] } {
  const pool = new Map(QUEST_POOL.map((q) => [q.id, q]));
  const dailyIds = DAILY_BY_GOAL[goal] ?? DAILY_BY_GOAL.general_hunter;
  const weeklyIds = WEEKLY_BY_GOAL[goal] ?? WEEKLY_BY_GOAL.general_hunter;
  const daily = dailyIds.map((id) => pool.get(id)).filter(Boolean) as QuestDef[];
  const weekly = weeklyIds.map((id) => pool.get(id)).filter(Boolean) as QuestDef[];
  return {
    daily: daily.length ? daily : DAILY_QUESTS,
    weekly: weekly.length ? weekly : WEEKLY_QUESTS,
  };
}

export function trainingEmphasis(goal: HunterGoal): string[] {
  switch (goal) {
    case 'fat_loss':
      return ['cardio', 'calisthenics', 'vitality'];
    case 'muscle':
      return ['calisthenics', 'gym', 'flexibility'];
    case 'endurance':
      return ['cardio', 'calisthenics', 'flexibility'];
    case 'vitality_restore':
      return ['vitality', 'cardio', 'flexibility'];
    case 'mma_skill':
      return ['mma', 'calisthenics', 'cardio'];
    default:
      return ['calisthenics', 'cardio', 'mma', 'gym', 'flexibility', 'vitality'];
  }
}

export { PENALTY_LINES } from './narrative';