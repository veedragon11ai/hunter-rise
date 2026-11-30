import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Panel } from '@/components/hunter/Panel';
import { TapCounter } from '@/components/hunter/TapCounter';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import {
  createGymRoutine,
  deleteGymRoutine,
  getHairFoodsForDate,
  getRoutineItems,
  listGymRoutines,
  type GymRoutine,
} from '@/lib/db';
import { CATEGORY_LABELS, searchExercises, type ExerciseCategory } from '@/lib/exercises';
import { todayKey } from '@/lib/gameEngine';
import { VITALITY_FOODS, VITALITY_LIMITS } from '@/lib/vitalityProgram';
import { toggleHairFood } from '@/lib/db';
import { usePlayer } from '@/lib/usePlayer';

export default function ArsenalScreen() {
  const { today, tapExercise, refresh } = usePlayer();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ExerciseCategory | undefined>();
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [routines, setRoutines] = useState<GymRoutine[]>([]);
  const [routineName, setRoutineName] = useState('');
  const [builderRows, setBuilderRows] = useState([{ name: 'Bench press', sets: 3, reps: 10, weight: '' }]);
  const date = todayKey();

  useEffect(() => {
    refresh();
    getHairFoodsForDate(date).then((ids) => setChecked(new Set(ids)));
    listGymRoutines().then(setRoutines);
  }, [refresh, date]);

  const library = searchExercises(query, category);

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

  async function saveRoutine() {
    if (!routineName.trim()) {
      Alert.alert('Name required', 'Give your gym ritual a name.');
      return;
    }
    await createGymRoutine(
      routineName.trim(),
      builderRows.map((r) => ({
        exercise_name: r.name,
        sets: r.sets,
        reps: r.reps,
        weight_kg: r.weight ? Number(r.weight) : null,
      }))
    );
    setRoutineName('');
    setRoutines(await listGymRoutines());
    Alert.alert('Saved', 'Routine stored in SQLite — log anytime.');
  }

  async function quickLogRoutine(id: number) {
    const items = await getRoutineItems(id);
    for (const it of items) {
      await tapExercise('bench_sets', it.sets);
    }
    Alert.alert('Logged', `${items.length} exercises quick-logged (sets as reps).`);
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Exercise library</Text>
      <TextInput
        style={styles.input}
        placeholder="Search drills…"
        placeholderTextColor={HunterTheme.textMuted}
        value={query}
        onChangeText={setQuery}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 10 }}>
        <Chip label="All" active={!category} onPress={() => setCategory(undefined)} />
        {(Object.keys(CATEGORY_LABELS) as ExerciseCategory[]).map((c) => (
          <Chip key={c} label={CATEGORY_LABELS[c]} active={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      {library.map((e) => (
        <Panel key={e.id}>
          <Text style={styles.exName}>{e.name}</Text>
          <Text style={styles.exMeta}>
            {CATEGORY_LABELS[e.category]} · {e.tags.join(', ')}
          </Text>
          {e.note ? <Text style={styles.exNote}>{e.note}</Text> : null}
          <TapCounter
            label="Log"
            value={today[e.metricKey] ?? 0}
            goal={e.defaultGoal}
            onAdd={(n) => tapExercise(e.metricKey, n)}
            increments={e.defaultIncrements}
          />
        </Panel>
      ))}

      <Text style={styles.section}>Recovery fuel checklist</Text>
      <Text style={styles.disclaimer}>Micronutrient radar — educational only.</Text>
      {VITALITY_FOODS.map((f) => (
        <TouchableOpacity key={f.id} onPress={() => toggleFood(f.id)}>
          <Panel>
            <Text style={styles.foodName}>{checked.has(f.id) ? '✓ ' : ''}{f.name}</Text>
            <Text style={styles.foodNote}>{f.nutrient} · {f.note}</Text>
          </Panel>
        </TouchableOpacity>
      ))}
      <Panel>
        {VITALITY_LIMITS.map((a) => (
          <Text key={a} style={styles.avoid}>· {a}</Text>
        ))}
      </Panel>

      <Text style={styles.section}>Custom gym routine</Text>
      <Panel>
        <TextInput
          style={styles.input}
          placeholder="Routine name"
          placeholderTextColor={HunterTheme.textMuted}
          value={routineName}
          onChangeText={setRoutineName}
        />
        {builderRows.map((row, idx) => (
          <View key={idx} style={styles.row}>
            <TextInput
              style={[styles.input, { flex: 2 }]}
              placeholder="Exercise"
              placeholderTextColor={HunterTheme.textMuted}
              value={row.name}
              onChangeText={(t) => {
                const next = [...builderRows];
                next[idx].name = t;
                setBuilderRows(next);
              }}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Sets"
              keyboardType="number-pad"
              value={String(row.sets)}
              onChangeText={(t) => {
                const next = [...builderRows];
                next[idx].sets = Number(t) || 0;
                setBuilderRows(next);
              }}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Reps"
              keyboardType="number-pad"
              value={String(row.reps)}
              onChangeText={(t) => {
                const next = [...builderRows];
                next[idx].reps = Number(t) || 0;
                setBuilderRows(next);
              }}
            />
          </View>
        ))}
        <TouchableOpacity
          style={styles.link}
          onPress={() => setBuilderRows([...builderRows, { name: '', sets: 3, reps: 10, weight: '' }])}>
          <Text style={styles.linkText}>+ Add exercise</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.primary} onPress={saveRoutine}>
          <Text style={styles.primaryText}>Save routine</Text>
        </TouchableOpacity>
      </Panel>

      {routines.map((r) => (
        <Panel key={r.id}>
          <Text style={styles.exName}>{r.name}</Text>
          <View style={styles.row}>
            <TouchableOpacity style={styles.primary} onPress={() => quickLogRoutine(r.id)}>
              <Text style={styles.primaryText}>Quick log</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.dangerBtn}
              onPress={async () => {
                await deleteGymRoutine(r.id);
                setRoutines(await listGymRoutines());
              }}>
              <Text style={styles.primaryText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </Panel>
      ))}
    </ScrollView>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity style={[styles.chip, active && styles.chipActive]} onPress={onPress}>
      <Text style={[styles.chipText, active && { color: '#fff' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 48 },
  title: { fontFamily: Fonts.headline, fontSize: 22, color: HunterTheme.text, letterSpacing: 1, marginBottom: 8 },
  section: { fontFamily: Fonts.headline, fontSize: 20, color: HunterTheme.text, marginTop: 16, marginBottom: 8 },
  disclaimer: { color: HunterTheme.textMuted, fontSize: 11, marginBottom: 8, fontFamily: Fonts.body },
  input: {
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 8,
    padding: 10,
    color: HunterTheme.text,
    marginBottom: 8,
    fontFamily: Fonts.body,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    marginRight: 8,
  },
  chipActive: { backgroundColor: HunterTheme.accentGlow },
  chipText: { color: HunterTheme.textMuted, fontSize: 12, fontFamily: Fonts.bodyBold },
  exName: { color: HunterTheme.text, fontFamily: Fonts.bodyBold, fontSize: 15 },
  exMeta: { color: HunterTheme.accent, fontSize: 11, marginBottom: 6, fontFamily: Fonts.body },
  exNote: { color: HunterTheme.textMuted, fontSize: 11, marginBottom: 8, fontFamily: Fonts.body },
  foodName: { color: HunterTheme.success, fontFamily: Fonts.bodyBold },
  foodNote: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 4, fontFamily: Fonts.body },
  avoid: { color: HunterTheme.textMuted, fontSize: 12, marginBottom: 4, fontFamily: Fonts.body },
  row: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  link: { padding: 8, alignItems: 'center' },
  linkText: { color: HunterTheme.accent, fontFamily: Fonts.bodyBold },
  primary: {
    backgroundColor: HunterTheme.accentGlow,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginTop: 8,
  },
  dangerBtn: {
    backgroundColor: HunterTheme.danger,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginTop: 8,
  },
  primaryText: { color: '#fff', fontFamily: Fonts.bodyBold },
});