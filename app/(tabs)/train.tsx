import * as Location from 'expo-location';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Panel } from '@/components/hunter/Panel';
import { TapCounter } from '@/components/hunter/TapCounter';
import { HunterTheme } from '@/constants/theme';
import { logRun } from '@/lib/db';
import { ensureLocationPermission, haversineM } from '@/lib/runTracker';
import { usePlayer } from '@/lib/usePlayer';

export default function TrainScreen() {
  const { today, tapExercise, refresh } = usePlayer();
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

  async function startRun() {
    const ok = await ensureLocationPermission();
    if (!ok) {
      Alert.alert('Location needed', 'Allow location to track outdoor runs on your S25.');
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
      Alert.alert('Run saved', `${km.toFixed(2)} km · +${Math.round(km * 25)} XP`);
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
      <View style={styles.tabs}>
        <ModeBtn label="Bodyweight" active={mode === 'gym'} onPress={() => setMode('gym')} />
        <ModeBtn label="Run / Walk" active={mode === 'run'} onPress={() => setMode('run')} />
      </View>

      {mode === 'gym' ? (
        <Panel>
          <Text style={styles.hint}>Tap-to-log like Arise Solo — each tap grants XP instantly.</Text>
          <TapCounter label="Push-ups" value={today.pushups ?? 0} goal={50} onAdd={(n) => tapExercise('pushups', n)} />
          <TapCounter label="Squats" value={today.squats ?? 0} goal={80} onAdd={(n) => tapExercise('squats', n)} />
          <TapCounter
            label="Sit-ups"
            value={today.situps ?? 0}
            goal={50}
            onAdd={(n) => tapExercise('situps', n)}
            increments={[1, 5, 20]}
          />
          <TapCounter
            label="Plank (seconds)"
            value={today.plank_seconds ?? 0}
            onAdd={(n) => tapExercise('plank_seconds', n)}
            increments={[15, 30, 60]}
          />
        </Panel>
      ) : (
        <Panel>
          <Text style={styles.runStat}>{km.toFixed(2)} km</Text>
          <Text style={styles.runMeta}>
            {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')} · pace {pace ? `${pace.toFixed(1)} min/km` : '—'}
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
  modeText: { color: HunterTheme.textMuted, fontWeight: '700' },
  hint: { color: HunterTheme.textMuted, fontSize: 12, marginBottom: 12 },
  runStat: { color: HunterTheme.text, fontSize: 40, fontWeight: '800', textAlign: 'center' },
  runMeta: { color: HunterTheme.textMuted, textAlign: 'center', marginBottom: 16 },
  runBtn: { padding: 16, borderRadius: 10, alignItems: 'center' },
  start: { backgroundColor: HunterTheme.success },
  stop: { backgroundColor: HunterTheme.danger },
  runBtnText: { color: '#000', fontWeight: '800', fontSize: 16 },
  secondary: { marginTop: 12, padding: 12, alignItems: 'center' },
  secondaryText: { color: HunterTheme.accent },
  input: {
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 8,
    padding: 10,
    color: HunterTheme.text,
    marginTop: 8,
  },
});