import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Panel } from '@/components/hunter/Panel';
import { RankBadge } from '@/components/hunter/RankBadge';
import { StatGrid } from '@/components/hunter/StatGrid';
import { XpBar } from '@/components/hunter/XpBar';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import { usePlayer } from '@/lib/usePlayer';

export default function SystemScreen() {
  const {
    ready,
    level,
    xpInLevel,
    xpNeeded,
    rank,
    className,
    streak,
    totalXp,
    today,
    stats,
    wearable,
    dailyQuests,
    penaltyText,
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
      <Text style={styles.title}>HUNTER RISE</Text>
      <Text style={styles.sub}>Your system is awake · no servers · pure grind ⚔</Text>

      <View style={styles.badgeRow}>
        <RankBadge rank={rank} className={className} />
      </View>

      {penaltyText ? (
        <Panel style={{ borderColor: HunterTheme.danger }}>
          <Text style={styles.penalty}>{penaltyText}</Text>
        </Panel>
      ) : null}

      <Panel glow={rank as 'E' | 'D' | 'C' | 'B' | 'A' | 'S'}>
        <XpBar level={level} xpInLevel={xpInLevel} xpNeeded={xpNeeded} rank={rank} />
        <View style={styles.statRow}>
          <Stat label="XP" value={String(totalXp)} />
          <Stat label="Streak" value={`${streak}d`} highlight />
          <Stat label="Steps" value={String(wearable?.steps ?? today.steps ?? 0)} />
        </View>
      </Panel>

      <Text style={styles.section}>Hunter stats</Text>
      <Panel>
        <StatGrid stats={stats} />
      </Panel>

      <Text style={styles.section}>Daily quest board 🔔</Text>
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
  title: {
    color: HunterTheme.accent,
    fontSize: 32,
    fontFamily: Fonts.headline,
    letterSpacing: 3,
    textShadowColor: HunterTheme.accentGlow,
    textShadowRadius: 12,
  },
  sub: { color: HunterTheme.textMuted, marginBottom: 12, fontSize: 13, fontFamily: Fonts.body },
  badgeRow: { alignItems: 'flex-start', marginBottom: 12 },
  section: {
    color: HunterTheme.text,
    fontSize: 18,
    fontFamily: Fonts.headline,
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 8,
  },
  penalty: { color: HunterTheme.danger, fontFamily: Fonts.body, fontSize: 12, lineHeight: 18 },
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