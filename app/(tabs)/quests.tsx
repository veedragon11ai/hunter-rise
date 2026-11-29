import { useEffect } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Panel } from '@/components/hunter/Panel';
import { HunterTheme } from '@/constants/theme';
import { DAILY_QUESTS, WEEKLY_QUESTS } from '@/lib/quests';
import { usePlayer } from '@/lib/usePlayer';

export default function QuestsScreen() {
  const { refresh, today, weekly, claimedDaily, claimedWeekly, tryClaimQuest, wearable } = usePlayer();

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function claim(q: (typeof DAILY_QUESTS)[0], period: 'daily' | 'weekly') {
    const err = await tryClaimQuest(q, period);
    if (err) {
      // simple inline feedback
      refresh();
    }
  }

  function progress(metric: string, weeklyMetric = false): number {
    if (weeklyMetric) return weekly[metric] ?? 0;
    if (metric === 'steps') return wearable?.steps ?? today.steps ?? 0;
    return today[metric] ?? 0;
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Daily quests</Text>
      {DAILY_QUESTS.map((q) => {
        const v = progress(q.metric, false);
        const done = v >= q.target;
        const claimed = claimedDaily.has(q.id);
        return (
          <Panel key={q.id}>
            <Text style={styles.title}>{q.title}</Text>
            <Text style={styles.desc}>{q.description}</Text>
            <Text style={styles.meta}>
              {v}/{q.target} · Reward {q.xpReward} XP
            </Text>
            <TouchableOpacity
              disabled={!done || claimed}
              style={[styles.btn, (!done || claimed) && styles.btnDisabled]}
              onPress={() => claim(q, 'daily')}>
              <Text style={styles.btnText}>{claimed ? 'Claimed' : done ? 'Claim reward' : 'In progress'}</Text>
            </TouchableOpacity>
          </Panel>
        );
      })}

      <Text style={[styles.heading, { marginTop: 16 }]}>Weekly raids</Text>
      {WEEKLY_QUESTS.map((q) => {
        const v = progress(q.metric, true);
        const done = v >= q.target;
        const claimed = claimedWeekly.has(q.id);
        return (
          <Panel key={q.id}>
            <Text style={styles.title}>{q.title}</Text>
            <Text style={styles.desc}>{q.description}</Text>
            <Text style={styles.meta}>
              {v}/{q.target} · Reward {q.xpReward} XP
            </Text>
            <TouchableOpacity
              disabled={!done || claimed}
              style={[styles.btn, (!done || claimed) && styles.btnDisabled]}
              onPress={() => claim(q, 'weekly')}>
              <Text style={styles.btnText}>{claimed ? 'Claimed' : done ? 'Claim reward' : 'In progress'}</Text>
            </TouchableOpacity>
          </Panel>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 40 },
  heading: { color: HunterTheme.text, fontSize: 18, fontWeight: '800', marginBottom: 8 },
  title: { color: HunterTheme.text, fontWeight: '700' },
  desc: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 4 },
  meta: { color: HunterTheme.accent, fontSize: 12, marginTop: 8 },
  btn: {
    marginTop: 12,
    backgroundColor: HunterTheme.xp,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.45 },
  btnText: { color: '#fff', fontWeight: '800' },
});