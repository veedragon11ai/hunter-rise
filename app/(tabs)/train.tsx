import * as Location from 'expo-location';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Panel } from '@/components/hunter/Panel';
import { TapCounter } from '@/components/hunter/TapCounter';
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import { CATEGORY_LABELS, EXERCISE_CATALOG, type ExerciseCategory } from '@/lib/exercises';
import { trainingEmphasis } from '@/lib/goals';
import { logRun } from '@/lib/db';
import { ensureLocationPermission, haversineM } from '@/lib/runTracker';
import { SystemPanel } from '@/components/hunter/SystemPanel';
import { Type } from '@/constants/typography';
import { usePlayer } from '@/lib/usePlayer';

const CATEGORIES: ExerciseCategory[] = ['calisthenics', 'mma', 'cardio', 'flexibility', 'gym', 'vitality'];

export default function TrainScreen() {
  const { today, tapExercise, refresh, goal, dailyWhisper } = usePlayer();
  const emphasis = useMemo(() => new Set(trainingEmphasis(goal)), [goal]);
  const [category, setCategory] = useState<ExerciseCategory>('calisthenics');
  const [mode, setMode] = useState<'gym' | 'run'>('gym');
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [distanceM, setDistanceM] = useState(0);
  const [manualKm, setManualKm] = useState('');
  const watchRef = useRef<Location.LocationSubscription | null>(null);
  const lastCoord = useRef<{ lat: number; lon: number } | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      watchRef.current?.remove();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const exercises = EXERCISE_CATALOG.filter((e) => e.category === category);

  async function startRun() {
    const ok = await ensureLocationPermission();
    if (!ok) {
      Alert.alert('Location needed', 'Allow location to track outdoor runs.');
      return;
    }
    setRunning(true);
    setElapsed(0);
    setDistanceM(0);
    lastCoord.current = null;
    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    watchRef.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, distanceInterval: 5 },
      (loc) => {
        const c = { lat: loc.coords.latitude, lon: loc.coords.longitude };
        if (lastCoord.current) {
          setDistanceM((d) => d + haversineM(lastCoord.current!, c));
        }
        lastCoord.current = c;
      }
    );
  }

  async function stopRun() {
    watchRef.current?.remove();
    watchRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
    setRunning(false);
    const km = distanceM / 1000;
    if (km > 0.05) {
      await logRun(km, elapsed, 'gps');
      await refresh();
      Alert.alert('Run saved', `${km.toFixed(2)} km logged`);
    }
  }

  async function manualTreadmill() {
    const km = Number(manualKm);
    if (!Number.isFinite(km) || km <= 0) {
      Alert.alert('Enter distance', 'Type km for treadmill / indoor walk.');
      return;
    }
    await logRun(km, Math.round(km * 360), 'manual');
    setManualKm('');
    await refresh();
    Alert.alert('Logged', `${km} km saved`);
  }

  const km = distanceM / 1000;
  const pace = elapsed > 0 && km > 0 ? elapsed / 60 / km : 0;

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={Type.screenTitle}>TRAIN</Text>
      <SystemPanel label="COMBAT">{dailyWhisper}</SystemPanel>
      <View style={styles.tabs}>
        <ModeBtn label="Train" active={mode === 'gym'} onPress={() => setMode('gym')} />
        <ModeBtn label="Run / GPS" active={mode === 'run'} onPress={() => setMode('run')} />
      </View>

      {mode === 'gym' ? (
        <>
          <Text style={styles.hint}>Goal focus: {emphasis.size} categories prioritized for your hunter class.</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {CATEGORIES.map((c) => {
              const chipColor = HunterTheme.chip[c];
              return (
                <TouchableOpacity
                  key={c}
                  style={[
                    styles.catChip,
                    { borderColor: chipColor },
                    category === c && { backgroundColor: chipColor },
                    emphasis.has(c) && styles.catEmphasis,
                  ]}
                  onPress={() => setCategory(c)}>
                  <Text style={[styles.catText, category === c && { color: '#0a0e17' }]}>
                    {CATEGORY_LABELS[c]}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <Panel>
            {exercises.map((e) => (
              <TapCounter
                key={e.id}
                label={e.name}
                value={today[e.metricKey] ?? 0}
                goal={e.defaultGoal}
                onAdd={(n) => tapExercise(e.metricKey, n)}
                increments={e.defaultIncrements}
              />
            ))}
          </Panel>
        </>
      ) : (
        <Panel>
          <Text style={styles.runStat}>{km.toFixed(2)} km</Text>
          <Text style={styles.runMeta}>
            {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')} · pace{' '}
            {pace ? `${pace.toFixed(1)} min/km` : '—'}
          </Text>
          <TouchableOpacity
            style={[styles.runBtn, running ? styles.stop : styles.start]}
            onPress={running ? stopRun : startRun}>
            <Text style={styles.runBtnText}>{running ? 'End run' : 'Start GPS run'}</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Indoor km"
            placeholderTextColor={HunterTheme.textMuted}
            keyboardType="decimal-pad"
            value={manualKm}
            onChangeText={setManualKm}
          />
          <TouchableOpacity style={styles.secondary} onPress={manualTreadmill}>
            <Text style={styles.secondaryText}>Log treadmill / indoor</Text>
          </TouchableOpacity>
        </Panel>
      )}
    </ScrollView>
  );
}

function ModeBtn({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      style={[styles.modeBtn, active && { backgroundColor: HunterTheme.accentGlow }]}
      onPress={onPress}>
      <Text style={[styles.modeText, active && { color: '#fff' }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16 },
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    alignItems: 'center',
  },
  modeText: { color: HunterTheme.textMuted, fontFamily: Fonts.bodyBold },
  hint: { color: HunterTheme.textMuted, fontSize: 12, marginBottom: 8, fontFamily: Fonts.body },
  catScroll: { marginBottom: 10, maxHeight: 44 },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    marginRight: 8,
  },
  catEmphasis: { borderWidth: 2, shadowColor: HunterTheme.success, shadowOpacity: 0.35, shadowRadius: 6 },
  catText: { color: HunterTheme.textMuted, fontSize: 12, fontFamily: Fonts.bodyBold },
  runStat: { color: HunterTheme.text, fontSize: 40, fontFamily: Fonts.headline, textAlign: 'center' },
  runMeta: { color: HunterTheme.textMuted, textAlign: 'center', marginBottom: 16, fontFamily: Fonts.body },
  runBtn: { padding: 16, borderRadius: 10, alignItems: 'center' },
  start: { backgroundColor: HunterTheme.success },
  stop: { backgroundColor: HunterTheme.danger },
  runBtnText: { color: '#000', fontFamily: Fonts.bodyBold, fontSize: 16 },
  secondary: { marginTop: 12, padding: 12, alignItems: 'center' },
  secondaryText: { color: HunterTheme.accent, fontFamily: Fonts.bodyBold },
  input: {
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 8,
    padding: 10,
    color: HunterTheme.text,
    marginTop: 8,
    fontFamily: Fonts.body,
  },
});