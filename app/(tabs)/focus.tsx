import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BouncyPress } from '@/components/hunter/BouncyPress';
import { Panel } from '@/components/hunter/Panel';
import { Type, Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import {
  getActiveFocusTrack,
  listCompletedModules,
  setActiveFocusTrack,
} from '@/lib/db';
import { SystemPanel } from '@/components/hunter/SystemPanel';
import { FOCUS_INT_LINES } from '@/lib/narrative';
import { SKILL_TRACKS, getTrack, modulesForTrack, type SkillTrack } from '@/lib/skills/catalog';

export default function FocusScreen() {
  const [activeId, setActiveId] = useState('spanish_a1');
  const [done, setDone] = useState<Set<string>>(new Set());

  const load = useCallback(async () => {
    const id = await getActiveFocusTrack();
    setActiveId(id);
    const completed = await listCompletedModules(id);
    setDone(new Set(completed));
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function pickTrack(t: SkillTrack) {
    await setActiveFocusTrack(t.id);
    setActiveId(t.id);
    const completed = await listCompletedModules(t.id);
    setDone(new Set(completed));
  }

  const track = getTrack(activeId);
  const modules = modulesForTrack(activeId);
  const completedCount = modules.filter((m) => done.has(m.id)).length;
  const pct = modules.length ? Math.round((completedCount / modules.length) * 100) : 0;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={Type.screenTitle}>FOCUS</Text>
      <SystemPanel label="INT STAT">{FOCUS_INT_LINES[0]}</SystemPanel>
      <Text style={Type.sectionFlair}>
        One skill at a time · ~30 min modules · master basics offline · +XP on complete
      </Text>

      <Text style={Type.section}>Choose your track</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
        {SKILL_TRACKS.map((t) => (
          <TouchableOpacity key={t.id} onPress={() => pickTrack(t)} activeOpacity={0.85}>
            <View style={[styles.trackChip, activeId === t.id && styles.trackChipActive]}>
              <Text style={styles.trackEmoji}>{t.emoji}</Text>
              <Text style={[styles.trackTitle, activeId === t.id && styles.trackTitleActive]}>{t.title}</Text>
              <Text style={styles.trackSub}>{t.subtitle}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {track ? (
        <Panel glow="B">
          <Text style={styles.activeHead}>
            {track.emoji} {track.title} — {track.subtitle}
          </Text>
          <Text style={Type.caption}>{track.description}</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>
          <Text style={styles.progressLabel}>
            {completedCount}/{modules.length} modules · {pct}% toward basic mastery
          </Text>
        </Panel>
      ) : null}

      <Text style={Type.section}>Module path</Text>
      {modules.map((m) => {
        const complete = done.has(m.id);
        return (
          <Link key={m.id} href={{ pathname: '/focus-module', params: { id: m.id } }} asChild>
            <BouncyPress>
              <Panel style={complete ? styles.donePanel : undefined}>
                <View style={styles.moduleRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.moduleOrder}>Module {m.order}</Text>
                    <Text style={styles.moduleTitle}>{complete ? '✓ ' : ''}{m.title}</Text>
                    <Text style={Type.caption}>
                      {m.durationMin} min · {m.difficulty} · +{m.xpReward} XP
                    </Text>
                  </View>
                  <Text style={styles.chevron}>›</Text>
                </View>
              </Panel>
            </BouncyPress>
          </Link>
        );
      })}

      <Text style={Type.caption}>
        {SKILL_TRACKS.length} tracks in catalog — more added over time. All text lives on-device.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 48 },
  trackChip: {
    width: 120,
    marginRight: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    backgroundColor: HunterTheme.panel,
  },
  trackChipActive: {
    borderColor: HunterTheme.accent,
    backgroundColor: 'rgba(91, 141, 239, 0.12)',
  },
  trackEmoji: { fontSize: 22, marginBottom: 4 },
  trackTitle: { fontFamily: Fonts.bodyBold, fontSize: 13, color: HunterTheme.textMuted },
  trackTitleActive: { color: HunterTheme.text },
  trackSub: { fontFamily: Fonts.body, fontSize: 10, color: HunterTheme.textMuted, marginTop: 2 },
  activeHead: { fontFamily: Fonts.headline, fontSize: 20, color: HunterTheme.text, letterSpacing: 1 },
  progressTrack: {
    height: 8,
    backgroundColor: '#0c1220',
    borderRadius: 4,
    marginTop: 12,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: HunterTheme.success },
  progressLabel: { ...Type.caption, marginTop: 8 },
  moduleRow: { flexDirection: 'row', alignItems: 'center' },
  moduleOrder: { fontFamily: Fonts.body, fontSize: 10, color: HunterTheme.accent, letterSpacing: 1 },
  moduleTitle: { fontFamily: Fonts.bodyBold, fontSize: 16, color: HunterTheme.text, marginTop: 2 },
  chevron: { fontSize: 28, color: HunterTheme.textMuted, paddingLeft: 8 },
  donePanel: { opacity: 0.88, borderColor: HunterTheme.success },
});