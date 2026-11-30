import type { HunterRank } from './gameEngine';
import type { HunterGoal } from './goals';
import type { HunterStats } from './stats';

/** Offline “System” copy — original voice, gate-hunter tone (not franchise dialogue). */

export type CharacterStage = 'awakening' | 'initiate' | 'field' | 'elite' | 'legend';

export function stageFromLevel(level: number): CharacterStage {
  if (level >= 50) return 'legend';
  if (level >= 25) return 'elite';
  if (level >= 15) return 'field';
  if (level >= 8) return 'initiate';
  return 'awakening';
}

export const STAGE_LABEL: Record<CharacterStage, string> = {
  awakening: 'Day zero',
  initiate: 'Initiate',
  field: 'Field license',
  elite: 'Elite clearance',
  legend: 'Legend protocol',
};

export const RANK_LORE: Record<
  HunterRank,
  { epithet: string; systemBrief: string; evalLine: string }
> = {
  E: {
    epithet: 'Unregistered',
    systemBrief: 'Baseline human readings. Potential flagged — unproven.',
    evalLine: 'Association file opened. Complete daily orders to retain license.',
  },
  D: {
    epithet: 'Licensed',
    systemBrief: 'Survival criteria met. You can enter low-tier gates solo.',
    evalLine: 'Endurance and consistency logged. Promotion window unlocked.',
  },
  C: {
    epithet: 'Field Hunter',
    systemBrief: 'Combat metrics stable. Raid teams may request you.',
    evalLine: 'Stat spread widening — specialize or stay balanced.',
  },
  B: {
    epithet: 'Strike Team',
    systemBrief: 'Output exceeds civilian scale. Recovery discipline required.',
    evalLine: 'Weekly raids now define your public rank.',
  },
  A: {
    epithet: 'National Class',
    systemBrief: 'Elite band. One lapse costs weeks of momentum.',
    evalLine: 'The system tracks sleep and volume — do not ignore STA.',
  },
  S: {
    epithet: 'Sovereign Tier',
    systemBrief: 'Top percentile on-device. You write the meta now.',
    evalLine: 'Maintain the streak — legends fall to boredom, not fatigue.',
  },
};

export const GOAL_CHARACTER: Record<
  HunterGoal,
  { vow: string; arc: Record<CharacterStage, string>; trainWhisper: string }
> = {
  general_hunter: {
    vow: 'No single gate owns me. I level every stat.',
    arc: {
      awakening: 'The interface flickers on. You are a blank sheet — one rep writes the first line.',
      initiate: 'Quest board rotation learned. You show up on tired days anyway.',
      field: 'STR and END rise together. People ask what program you use — it is just logs and spite.',
      elite: 'You are the balanced build others copy before they specialize.',
      legend: 'Generalist myth: not the strongest punch, but never the weak link.',
    },
    trainWhisper: 'Log something in two categories today — the system rewards breadth.',
  },
  fat_loss: {
    vow: 'I outrun the version of me that quits after week two.',
    arc: {
      awakening: 'Steps feel heavy. The system marks you as Shadow Runner — cardio first, ego later.',
      initiate: 'Zone-2 minutes stack. Kitchen choices start matching the patrol routes.',
      field: 'Waistline lags the leaderboard — trust the weekly raid bar.',
      elite: 'You pace raids like a strategist, not a sprinter who flames out.',
      legend: 'The gate does not care about scale weight. It cares that you returned.',
    },
    trainWhisper: 'Patrol route before sunset. Steps are XP with extra steps.',
  },
  muscle: {
    vow: 'Iron answers doubt. Reps are my language.',
    arc: {
      awakening: 'Bars and floor drills only — Berserker path accepts no excuses.',
      initiate: 'Volume climbs. Protein logged like loot.',
      field: 'Gym rituals saved in Arsenal. Every set has a number, not a feeling.',
      elite: 'CON catches up to STR. You can train and still walk tomorrow.',
      legend: 'The raid team puts you on point — quiet, thick, immovable.',
    },
    trainWhisper: 'Push and pull in the same session — the sheet balances itself.',
  },
  endurance: {
    vow: 'Wind is a skill. I drill it daily.',
    arc: {
      awakening: 'Wind Strider unlocked. Lungs burn — the system calls it data.',
      initiate: 'Runs get names in your head: Gate 3K, Checkpoint 10K.',
      field: 'Active minutes from the band match the story on the quest board.',
      elite: 'You recover fast because you trained recovery, not just pace.',
      legend: 'Distance is morale. You carry it for people who still on E-rank.',
    },
    trainWhisper: 'One run or 45 zone-2 — pick the gate you can finish.',
  },
  vitality_restore: {
    vow: 'Rebuild quietly. Strength includes repair.',
    arc: {
      awakening: 'Vitality Knight: fuel, release, sleep — the boring boss fight.',
      initiate: 'Checklist days feel small. The system stacks them anyway.',
      field: 'Tension rituals become automatic. Cardio stays moderate on purpose.',
      elite: 'You train like someone who plans to stay in the game ten years.',
      legend: 'Recovery is your flex. Others burnout; you rank up.',
    },
    trainWhisper: 'Recovery & Fuel counts in the log — do not skip the ritual minutes.',
  },
  mma_skill: {
    vow: 'Hands up. Feet light. Ego down.',
    arc: {
      awakening: 'Close Quarters path — shadow rounds count as real reps here.',
      initiate: 'Burpees and bag work sync. Conditioning stops being optional.',
      field: 'Agility and END crossover. Fight camp energy without a camp.',
      elite: 'You move like a questline, not a montage.',
      legend: 'Ring general on the stat sheet — composure is your S-rank.',
    },
    trainWhisper: 'Shadow minutes and explosive sets — alternate rounds.',
  },
};

export const PENALTY_LINES = [
  'License warning: zero combat volume logged. STA may decay until you train today.',
  'The gate seals for the idle. Streak energy bleeding — one set reopens it.',
  'Rank evaluation paused. Return before the weekly raid timer hard-locks.',
  'System note: missed cycle recorded. Hunters who skip twice rarely reach B-rank.',
];

export const FOCUS_INT_LINES = [
  'INT rises when you finish a Focus module. Knowledge is a stat.',
  'A 30-minute module clears today. Basic mastery stacks offline.',
  'Study block complete — the System logs discipline as INT.',
];

export function levelUpLine(level: number): string {
  if (level === 2) return 'Level 2 confirmed. Interface unlocked: daily orders active.';
  if (level === 8) return 'Level 8 — D-rank threshold. Field clearance available.';
  if (level === 15) return 'Level 15 — C-rank band. Your build is visible on the stat sheet.';
  if (level === 25) return 'Level 25 — B-rank promotion. Weekly raids now matter.';
  if (level === 35) return 'Level 35 — A-rank pressure. Recovery is part of damage output.';
  if (level === 50) return 'Level 50 — S-rank sovereign. Maintain or slide.';
  return `Level ${level} reached. XP curve steepens — earn with volume, not luck.`;
}

export function rankPromotionLine(rank: HunterRank): string {
  const lore = RANK_LORE[rank];
  return `${rank}-RANK · ${lore.epithet}. ${lore.evalLine}`;
}

export function dailySystemWhisper(goal: HunterGoal, level: number, dateKey: string): string {
  const pool = [
    GOAL_CHARACTER[goal].trainWhisper,
    RANK_LORE[rankFromLevelStub(level)].systemBrief,
    'Every tap on Train is a quest trigger. No server validates you — only the log.',
    'Stats tab syncs wearables when you choose. The story still runs offline.',
    'Claim daily rewards on Quests. Unclaimed XP does not count toward pride.',
    'Arsenal stores rituals. Name them like dungeons you intend to clear.',
  ];
  let h = 0;
  for (let i = 0; i < dateKey.length; i++) h = (h * 31 + dateKey.charCodeAt(i)) >>> 0;
  h = (h + level * 17 + goal.length * 13) >>> 0;
  return pool[h % pool.length];
}

function rankFromLevelStub(level: number): HunterRank {
  if (level >= 50) return 'S';
  if (level >= 35) return 'A';
  if (level >= 25) return 'B';
  if (level >= 15) return 'C';
  if (level >= 8) return 'D';
  return 'E';
}

export const STAT_LORE: Record<
  'str' | 'con' | 'end' | 'int' | 'sta',
  { title: string; low: string; high: string }
> = {
  str: {
    title: 'Strength',
    low: 'Push volume low. The gate treats you as unarmed.',
    high: 'Strike damage online. Keep CON from lagging behind.',
  },
  con: {
    title: 'Constitution',
    low: 'Plank and squat minutes will fix this fastest.',
    high: 'Core stable. You can absorb training blocks back-to-back.',
  },
  end: {
    title: 'Endurance',
    low: 'Steps and zone-2 are your lowest-hanging gates.',
    high: 'Patrol forever. Recovery days still move the needle.',
  },
  int: {
    title: 'Intellect',
    low: 'Focus modules and technique drills raise INT.',
    high: 'Technique and study logged. You read fights before they start.',
  },
  sta: {
    title: 'Stamina',
    low: 'STA blends the other four. One skipped day shows here first.',
    high: 'Battery full. The system expects you to lead weekly raids.',
  },
};

export const QUEST_CLAIM_LINES = [
  'Order complete. XP transferred.',
  'Guild reward secured. Return tomorrow for the next rotation.',
  'Raid credit logged. The board remembers.',
];

export const AWAKENING_PROLOGUE =
  'You are registered in Monolith — a local system with no upload, no audience, only progression. Pick a path on Hunter. The interface responds to reps, steps, and honesty.';

/** Second job evolution at Lv 15 and Lv 25 — original titles per path */
export const JOB_CHANGE: Record<
  HunterGoal,
  { at15: { title: string; blurb: string }; at25: { title: string; blurb: string } }
> = {
  general_hunter: {
    at15: { title: 'Guild Ranger', blurb: 'Generalist license upgraded. You plug holes in any raid roster.' },
    at25: { title: 'Raid Captain', blurb: 'Command authority (local). Weekly volume proves you lead from the front.' },
  },
  fat_loss: {
    at15: { title: 'Smoke Runner', blurb: 'Patrol class unlocked. Calorie gates fear your step count.' },
    at25: { title: 'Phantom Pacer', blurb: 'You burn steady, not loud — the System flags you as hard to outlast.' },
  },
  muscle: {
    at15: { title: 'Forge Knight', blurb: 'Heavy contract. Rep density is your signature on the log.' },
    at25: { title: 'Colossus Vanguard', blurb: 'Front-line pressure role. STR reports read like siege weapons.' },
  },
  endurance: {
    at15: { title: 'Wind Courier', blurb: 'Distance license. Kilometers are your currency this cycle.' },
    at25: { title: 'Storm Strider', blurb: 'Long gates bow first. END is your primary threat stat.' },
  },
  vitality_restore: {
    at15: { title: 'Restoration Adept', blurb: 'Repair specialist. Fuel rituals count as combat prep here.' },
    at25: { title: 'Bastion Medic', blurb: 'You sustain raids — others spike; you endure seasons.' },
  },
  mma_skill: {
    at15: { title: 'Arena Cadet', blurb: 'Combo drills logged as certified fight volume.' },
    at25: { title: 'Cage Lieutenant', blurb: 'Conditioning officer path. Explosive reps + shadow time synced.' },
  },
};

export function resolveJobTitle(
  goal: HunterGoal,
  level: number,
  baseClass: string
): { title: string; jobTier: 0 | 15 | 25 } {
  if (level >= 25) return { title: JOB_CHANGE[goal].at25.title, jobTier: 25 };
  if (level >= 15) return { title: JOB_CHANGE[goal].at15.title, jobTier: 15 };
  return { title: baseClass, jobTier: 0 };
}

export function jobChangeLine(goal: HunterGoal, tier: 15 | 25): string {
  const block = tier === 15 ? JOB_CHANGE[goal].at15 : JOB_CHANGE[goal].at25;
  return `JOB CHANGE CONFIRMED · ${block.title}. ${block.blurb}`;
}

export type GateReportInput = {
  weekKey: string;
  callsign: string;
  goal: HunterGoal;
  level: number;
  rank: HunterRank;
  jobTitle: string;
  streak: number;
  activeDaysWeek: number;
  weeklyQuestsDone: number;
  weeklyQuestsTotal: number;
  weekly: {
    run_km_week: number;
    rep_volume_week: number;
    steps_week: number;
    aerobic_week: number;
    gym_days_week: number;
    burpees_week: number;
  };
  stats: HunterStats;
};

function dominantStat(stats: HunterStats): keyof HunterStats {
  const entries = Object.entries(stats) as [keyof HunterStats, number][];
  entries.sort((a, b) => b[1] - a[1]);
  return entries[0]?.[0] ?? 'sta';
}

function gateVerdict(input: GateReportInput, dom: keyof HunterStats): string {
  const { weekly, activeDaysWeek, streak } = input;
  if (activeDaysWeek === 0) {
    return 'Gate status: SEALED. Zero combat days this week — association file frozen.';
  }
  if (weekly.rep_volume_week >= 800 && weekly.run_km_week >= 10) {
    return 'Gate status: CLEARED WITH HONORS. Dual threat — volume and patrol both in range.';
  }
  if (weekly.steps_week >= 50000 && weekly.aerobic_week >= 120) {
    return 'Gate status: CLEARED. Civilian patrol index exceptional; raid eligibility renewed.';
  }
  if (dom === 'str' && weekly.rep_volume_week < 200) {
    return 'Gate status: CONTESTED. STR-heavy build but weekly reps lag — close the gap.';
  }
  if (streak >= 7 && activeDaysWeek >= 5) {
    return 'Gate status: CLEARED. Rhythm intact — maintain through next weekly reset.';
  }
  if (activeDaysWeek >= 3) {
    return 'Gate status: PARTIAL CLEAR. Presence logged; raise volume to unlock bonus raid tier.';
  }
  return 'Gate status: OPEN. Breach window narrow — one more training day steadies the report.';
}

/** Multi-page weekly scroll copy — swipe on System tab */
export function buildGateReport(input: GateReportInput): { label: string; body: string }[] {
  const dom = dominantStat(input.stats);
  const domLore = STAT_LORE[dom];
  const w = input.weekly;
  const questPct =
    input.weeklyQuestsTotal > 0
      ? Math.round((input.weeklyQuestsDone / input.weeklyQuestsTotal) * 100)
      : 0;

  return [
    {
      label: 'HEADER',
      body: [
        `GATE REPORT · ${input.weekKey}`,
        `Operator: ${input.callsign}`,
        `Job: ${input.jobTitle} · ${input.rank}-rank · Lv ${input.level}`,
        `Path: ${input.goal.replace(/_/g, ' ')}`,
        `Streak: ${input.streak}d · Active days this week: ${input.activeDaysWeek}/7`,
      ].join('\n'),
    },
    {
      label: 'COMBAT',
      body: [
        '— COMBAT TELEMETRY —',
        `Rep volume: ${w.rep_volume_week.toLocaleString()} (7d)`,
        `Gym days: ${w.gym_days_week} · Burpees: ${w.burpees_week}`,
        `Zone-2 / aerobic: ${w.aerobic_week} min`,
        `Dominant stat today: ${domLore.title} (${input.stats[dom]})`,
        input.stats[dom] >= 40 ? domLore.high : domLore.low,
      ].join('\n'),
    },
    {
      label: 'PATROL',
      body: [
        '— PATROL & MOBILITY —',
        `Run distance: ${w.run_km_week.toFixed(1)} km (7d)`,
        `Step index: ${w.steps_week.toLocaleString()}`,
        w.run_km_week >= 15
          ? 'Long-range clearance pattern detected.'
          : w.steps_week >= 35000
            ? 'Urban patrol saturation above hunter median.'
            : 'Patrol margin available — add a walk or run before reset.',
      ].join('\n'),
    },
    {
      label: 'VERDICT',
      body: [
        '— ASSOCIATION VERDICT —',
        `Weekly raids claimed: ${input.weeklyQuestsDone}/${input.weeklyQuestsTotal} (${questPct}%)`,
        gateVerdict(input, dom),
        'Swipe back to combat tab. Report regenerates on refresh.',
      ].join('\n'),
    },
  ];
}