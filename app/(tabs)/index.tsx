import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Panel } from '@/components/hunter/Panel';
import { RankBadge } from '@/components/hunter/RankBadge';
import { StatGrid } from '@/components/hunter/StatGrid';
import { GateReportScroll } from '@/components/hunter/GateReportScroll';
import { SystemPanel } from '@/components/hunter/SystemPanel';
import { XpBar } from '@/components/hunter/XpBar';
import { Type, Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import { AWAKENING_PROLOGUE, RANK_LORE } from '@/lib/narrative';
import { usePlayer } from '@/lib/usePlayer';

export default function SystemScreen() {
  const {
    ready,
    level,
    xpInLevel,
    xpNeeded,
    rank,
    className,
    callsign,
    rankEpithet,
    stageLabel,
    arcLine,
    dailyWhisper,
    milestoneText,
    streak,
    totalXp,
    today,
    stats,
    wearable,
    dailyQuests,
    penaltyText,
    jobTitle,
    jobTier,
    gateReport,
    refresh,
  } = usePlayer();

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!ready) {
    return (
      <View style={styles.root}>
        <Text style={styles.loading}>Awakening hunter system…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={Type.screenTitle}>MONOLITH</Text>
      <Text style={Type.sectionFlair}>{AWAKENING_PROLOGUE.slice(0, 88)}…</Text>

      <View style={styles.badgeRow}>
        <RankBadge rank={rank} className={className} callsign={callsign} epithet={rankEpithet} />
      </View>

      <SystemPanel label="DAILY BRIEF">{dailyWhisper}</SystemPanel>

      {milestoneText ? (
        <SystemPanel label={milestoneText.startsWith('JOB CHANGE') ? 'JOB CHANGE' : 'PROMOTION'} tone="success">
          {milestoneText}
        </SystemPanel>
      ) : null}

      {jobTier > 0 ? (
        <SystemPanel label="LICENSED JOB">
          {`${jobTitle}${jobTier === 15 ? ' (first evolution · Lv 15+)' : ' (master evolution · Lv 25+)'}`}
        </SystemPanel>
      ) : null}

      {gateReport.length > 0 ? <GateReportScroll pages={gateReport} /> : null}

      {penaltyText ? (
        <SystemPanel label="WARNING" tone="warn">
          {penaltyText}
        </SystemPanel>
      ) : null}

      <Panel glow={rank as 'E' | 'D' | 'C' | 'B' | 'A' | 'S'}>
        <Text style={styles.arcStage}>
          {stageLabel} · Lv {level}
        </Text>
        <Text style={Type.systemQuote}>{arcLine}</Text>
        <Text style={styles.rankBrief}>{RANK_LORE[rank].systemBrief}</Text>
        <XpBar level={level} xpInLevel={xpInLevel} xpNeeded={xpNeeded} rank={rank} />
        <View style={styles.statRow}>
          <Stat label="XP" value={String(totalXp)} />
          <Stat label="Streak" value={`${streak}d`} highlight />
          <Stat label="Steps" value={String(wearable?.steps ?? today.steps ?? 0)} />
        </View>
      </Panel>

      <Text style={Type.section}>Stat sheet</Text>
      <Panel>
        <StatGrid stats={stats} />
      </Panel>

      <Text style={Type.section}>Daily orders</Text>
      {dailyQuests.map((q) => {
        const v =
          q.metric === 'steps'
            ? wearable?.steps ?? today.steps ?? 0
            : today[q.metric] ?? 0;
        const pct = Math.min(100, Math.round((v / q.target) * 100));
        return (
          <Panel key={q.id}>
            <Text style={styles.questTitle}>{q.title}</Text>
            <Text style={styles.questDesc}>{q.description}</Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${pct}%` }]} />
            </View>
            <Text style={styles.questMeta}>
              {v} / {q.target} · +{q.xpReward} XP
            </Text>
          </Panel>
        );
      })}
    </ScrollView>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, highlight && { color: HunterTheme.success }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 40 },
  loading: { color: HunterTheme.textMuted, margin: 24, fontFamily: Fonts.body },
  badgeRow: { alignItems: 'flex-start', marginBottom: 4 },
  arcStage: { ...Type.systemLabel, marginBottom: 8, color: HunterTheme.textMuted },
  rankBrief: { ...Type.caption, marginTop: 8, marginBottom: 4 },
  statRow: { flexDirection: 'row', marginTop: 16, justifyContent: 'space-between' },
  stat: { alignItems: 'center', flex: 1 },
  statLabel: { color: HunterTheme.textMuted, fontSize: 11, fontFamily: Fonts.body },
  statValue: { color: HunterTheme.text, fontSize: 18, fontFamily: Fonts.bodyBold, marginTop: 2 },
  questTitle: { color: HunterTheme.text, fontFamily: Fonts.bodyBold, fontSize: 15 },
  questDesc: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 4, fontFamily: Fonts.body },
  track: {
    height: 6,
    backgroundColor: '#0d1220',
    borderRadius: 3,
    marginTop: 10,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: HunterTheme.success },
  questMeta: { color: HunterTheme.textMuted, fontSize: 11, marginTop: 6, fontFamily: Fonts.body },
});