import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BouncyPress } from '@/components/hunter/BouncyPress';
import { Panel } from '@/components/hunter/Panel';
import { Type, Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import { addXp, completeFocusModule, isFocusModuleDone } from '@/lib/db';
import { getModule, getTrack } from '@/lib/skills/catalog';
import { usePlayer } from '@/lib/usePlayer';

export default function FocusModuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const module = id ? getModule(String(id)) : undefined;
  const track = module ? getTrack(module.trackId) : undefined;
  const [done, setDone] = useState(false);
  const { refresh } = usePlayer();

  useEffect(() => {
    if (module) {
      isFocusModuleDone(module.id).then(setDone);
    }
  }, [module]);

  if (!module || !track) {
    return (
      <View style={styles.root}>
        <Text style={Type.caption}>Module not found.</Text>
      </View>
    );
  }

  const mod = module;
  const trk = track;

  async function onComplete() {
    if (done) {
      Alert.alert('Already mastered', 'This module is logged.');
      return;
    }
    const ok = await completeFocusModule(mod.id, mod.trackId);
    if (!ok) return;
    await addXp(mod.xpReward);
    await refresh();
    setDone(true);
    Alert.alert('Module clear', `+${mod.xpReward} XP · ${trk.title} progress saved locally.`, [
      { text: 'OK', onPress: () => router.back() },
    ]);
  }

  return (
  <>
      <Stack.Screen options={{ title: module.title, headerBackTitle: 'Focus' }} />
      <ScrollView style={styles.root} contentContainerStyle={styles.content}>
        <Text style={styles.badge}>
          {track.emoji} {track.title} · {module.durationMin} min · {module.difficulty}
        </Text>
        <Text style={styles.objective}>{module.objective}</Text>

        {module.sections.map((s) => (
          <Panel key={s.heading}>
            <Text style={styles.heading}>{s.heading}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </Panel>
        ))}

        <Text style={Type.section}>Practice block</Text>
        <Panel glow="C">
          {module.practice.map((p) => (
            <Text key={p} style={styles.practice}>
              · {p}
            </Text>
          ))}
        </Panel>

        <Panel glow="A">
          <Text style={styles.heading}>Mastery check</Text>
          <Text style={styles.body}>{module.masteryCheck}</Text>
        </Panel>

        <BouncyPress style={styles.completeBtn} onPress={onComplete}>
          <Text style={styles.completeText}>{done ? 'Completed' : `Complete module (+${module.xpReward} XP)`}</Text>
        </BouncyPress>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 40 },
  badge: { fontFamily: Fonts.bodyBold, color: HunterTheme.accent, marginBottom: 8 },
  objective: { fontFamily: Fonts.body, color: HunterTheme.text, fontSize: 15, lineHeight: 22, marginBottom: 16 },
  heading: { fontFamily: Fonts.bodyBold, fontSize: 14, color: HunterTheme.text, marginBottom: 8 },
  body: { fontFamily: Fonts.body, fontSize: 14, color: HunterTheme.textMuted, lineHeight: 21 },
  practice: { fontFamily: Fonts.body, color: HunterTheme.text, fontSize: 14, marginBottom: 8, lineHeight: 20 },
  completeBtn: {
    marginTop: 16,
    backgroundColor: HunterTheme.xp,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  completeText: { color: '#fff', fontFamily: Fonts.bodyBold, fontSize: 16 },
});