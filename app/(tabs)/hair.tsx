import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Panel } from '@/components/hunter/Panel';
import { TapCounter } from '@/components/hunter/TapCounter';
import { HunterTheme } from '@/constants/theme';
import { getHairFoodsForDate, toggleHairFood } from '@/lib/db';
import { todayKey } from '@/lib/gameEngine';
import { HAIR_AVOID, HAIR_EXERCISES, HAIR_FOODS } from '@/lib/hairProgram';
import { usePlayer } from '@/lib/usePlayer';

export default function HairScreen() {
  const { today, tapExercise, refresh } = usePlayer();
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const date = todayKey();

  useEffect(() => {
    refresh();
    getHairFoodsForDate(date).then((ids) => setChecked(new Set(ids)));
  }, [refresh, date]);

  async function toggleFood(id: string) {
    const on = await toggleHairFood(date, id);
    setChecked((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
    await refresh();
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Hair & scalp protocol</Text>
      <Text style={styles.disclaimer}>
        Built for your personal goals. Not medical treatment — pairs moderate cardio, protein, micronutrients,
        and scalp massage with your Fitbit metrics.
      </Text>

      <Panel>
        <TapCounter
          label="Scalp massage (minutes)"
          value={today.scalp_massage_min ?? 0}
          goal={4}
          onAdd={(n) => tapExercise('scalp_massage_min', n)}
          increments={[1, 2, 4]}
        />
        <TapCounter
          label="Zone-2 cardio (minutes)"
          value={today.aerobic_min ?? 0}
          goal={45}
          onAdd={(n) => tapExercise('aerobic_min', n)}
          increments={[5, 15, 30]}
        />
        <TapCounter
          label="High-protein meals logged"
          value={today.protein_meals ?? 0}
          goal={2}
          onAdd={(n) => tapExercise('protein_meals', n)}
          increments={[1]}
        />
      </Panel>

      <Text style={styles.section}>Today's growth fuel checklist</Text>
      {HAIR_FOODS.map((f) => (
        <TouchableOpacity key={f.id} onPress={() => toggleFood(f.id)} activeOpacity={0.8}>
          <Panel style={{ opacity: checked.has(f.id) ? 1 : 0.85 }}>
            <View style={styles.foodRow}>
              <Text style={styles.foodName}>
                {checked.has(f.id) ? '✓ ' : ''}
                {f.name}
              </Text>
              <Text style={styles.nutrient}>{f.nutrient}</Text>
            </View>
            <Text style={styles.foodNote}>{f.note}</Text>
          </Panel>
        </TouchableOpacity>
      ))}

      <Text style={styles.section}>Recommended drills</Text>
      {HAIR_EXERCISES.map((e) => (
        <Panel key={e.id}>
          <Text style={styles.drillTitle}>{e.title}</Text>
          {e.durationMin > 0 && <Text style={styles.drillMeta}>{e.durationMin} min · +{e.xpPerSession} XP</Text>}
          <Text style={styles.drillNote}>{e.science}</Text>
          <Text style={styles.caution}>{e.cautions}</Text>
        </Panel>
      ))}

      <Text style={styles.section}>Limit when possible</Text>
      <Panel>
        {HAIR_AVOID.map((a) => (
          <Text key={a} style={styles.avoid}>
            · {a}
          </Text>
        ))}
      </Panel>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 48 },
  title: { color: HunterTheme.text, fontSize: 20, fontWeight: '800' },
  disclaimer: { color: HunterTheme.textMuted, fontSize: 11, marginVertical: 10, lineHeight: 16 },
  section: { color: HunterTheme.text, fontWeight: '700', marginTop: 8, marginBottom: 8 },
  foodRow: { flexDirection: 'row', justifyContent: 'space-between' },
  foodName: { color: HunterTheme.success, fontWeight: '700' },
  nutrient: { color: HunterTheme.textMuted, fontSize: 11 },
  foodNote: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 6 },
  drillTitle: { color: HunterTheme.text, fontWeight: '700' },
  drillMeta: { color: HunterTheme.accent, fontSize: 12, marginTop: 4 },
  drillNote: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 6 },
  caution: { color: HunterTheme.warning, fontSize: 11, marginTop: 4 },
  avoid: { color: HunterTheme.textMuted, fontSize: 13, marginBottom: 4 },
});