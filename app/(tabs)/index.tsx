import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Panel } from '@/components/hunter/Panel';
import { XpBar } from '@/components/hunter/XpBar';
import { HunterTheme } from '@/constants/theme';
import { DAILY_QUESTS } from '@/lib/quests';
import { usePlayer } from '@/lib/usePlayer';

export default function SystemScreen() {
  const { ready, level, xpInLevel, xpNeeded, rank, streak, totalXp, today, refresh } = usePlayer();

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!ready) {
    return (
      <View style={styles.root}>
        <Text style={styles.loading}>Initializing hunter system…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.title}>HUNTER RISE</Text>
      <Text style={styles.sub}>Personal system · 100% on-device · no ads</Text>

      <Panel>
        <XpBar level={level} xpInLevel={xpInLevel} xpNeeded={xpNeeded} rank={rank} />
        <View style={styles.statRow}>
          <Stat label="Total XP" value={String(totalXp)} />
          <Stat label="Streak" value={`${streak}d`} highlight />
          <Stat label="Steps" value={String(today.steps ?? 0)} />
        </View>
      </Panel>

      <Text style={styles.section}>Daily mission progress</Text>
      {DAILY_QUESTS.slice(0, 4).map((q) => {
        const v = today[q.metric] ?? 0;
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
  loading: { color: HunterTheme.textMuted, margin: 24 },
  title: {
    color: HunterTheme.accent,
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 2,
  },
  sub: { color: HunterTheme.textMuted, marginBottom: 16, fontSize: 13 },
  section: {
    color: HunterTheme.text,
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 8,
  },
  statRow: { flexDirection: 'row', marginTop: 16, justifyContent: 'space-between' },
  stat: { alignItems: 'center', flex: 1 },
  statLabel: { color: HunterTheme.textMuted, fontSize: 11 },
  statValue: { color: HunterTheme.text, fontSize: 18, fontWeight: '800', marginTop: 2 },
  questTitle: { color: HunterTheme.text, fontWeight: '700', fontSize: 15 },
  questDesc: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 4 },
  track: {
    height: 6,
    backgroundColor: '#0d1220',
    borderRadius: 3,
    marginTop: 10,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: HunterTheme.success },
  questMeta: { color: HunterTheme.textMuted, fontSize: 11, marginTop: 6 },
});