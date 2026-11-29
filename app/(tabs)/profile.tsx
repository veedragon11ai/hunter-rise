import * as ImagePicker from 'expo-image-picker';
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
import { HunterTheme } from '@/constants/theme';
import { getWeights, logWeight, savePhoto, upsertWearable } from '@/lib/db';
import { syncFromHealthConnect } from '@/lib/healthConnect';
import { todayKey } from '@/lib/gameEngine';
import { usePlayer } from '@/lib/usePlayer';

export default function ProfileScreen() {
  const { refresh, wearable, level, rank, streak } = usePlayer();
  const [weight, setWeight] = useState('');
  const [stepsManual, setStepsManual] = useState('');
  const [syncMsg, setSyncMsg] = useState('');
  const [weights, setWeights] = useState<{ date: string; kg: number }[]>([]);

  useEffect(() => {
    refresh();
    getWeights().then(setWeights);
  }, [refresh]);

  async function onSync() {
    const res = await syncFromHealthConnect();
    setSyncMsg(res.message);
    await refresh();
  }

  async function saveSteps() {
    const steps = Number(stepsManual);
    if (!Number.isFinite(steps)) return;
    await upsertWearable({
      date: todayKey(),
      steps,
      restingHr: wearable?.restingHr ?? 0,
      sleepMin: wearable?.sleepMin ?? 0,
      activeMin: wearable?.activeMin ?? 0,
      source: 'manual',
    });
    setStepsManual('');
    await refresh();
    setSyncMsg('Steps saved manually');
  }

  async function addWeight() {
    const kg = Number(weight);
    if (!Number.isFinite(kg) || kg < 30) return;
    await logWeight(kg);
    setWeight('');
    setWeights(await getWeights());
  }

  async function addPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission', 'Allow photos to track body progress privately on device.');
      return;
    }
    const pick = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!pick.canceled && pick.assets[0]) {
      await savePhoto(pick.assets[0].uri);
      Alert.alert('Saved', 'Progress photo stored locally only.');
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Panel>
        <Text style={styles.hero}>
          Rank {rank} · Level {level} · Streak {streak}d
        </Text>
        <Text style={styles.note}>Data never leaves your phone. No accounts, no cloud, no fees.</Text>
      </Panel>

      <Text style={styles.section}>Fitbit via Health Connect (S25)</Text>
      <Panel>
        <Text style={styles.steps}>
          Today: {wearable?.steps ?? 0} steps · {wearable?.sleepMin ?? 0} min sleep · HR{' '}
          {wearable?.restingHr ?? '—'}
        </Text>
        <Text style={styles.hint}>
          Fitbit app → Health Connect → allow Steps, Heart Rate, Sleep. Samsung Health can bridge too.
        </Text>
        <TouchableOpacity style={styles.primary} onPress={onSync}>
          <Text style={styles.primaryText}>Sync Health Connect</Text>
        </TouchableOpacity>
        {syncMsg ? <Text style={styles.syncMsg}>{syncMsg}</Text> : null}
        <TextInput
          style={styles.input}
          placeholder="Manual steps (backup)"
          placeholderTextColor={HunterTheme.textMuted}
          keyboardType="number-pad"
          value={stepsManual}
          onChangeText={setStepsManual}
        />
        <TouchableOpacity style={styles.secondary} onPress={saveSteps}>
          <Text style={styles.secondaryText}>Save steps</Text>
        </TouchableOpacity>
      </Panel>

      <Text style={styles.section}>Body analytics</Text>
      <Panel>
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="Weight (kg)"
            placeholderTextColor={HunterTheme.textMuted}
            keyboardType="decimal-pad"
            value={weight}
            onChangeText={setWeight}
          />
          <TouchableOpacity style={styles.smallBtn} onPress={addWeight}>
            <Text style={styles.primaryText}>Log</Text>
          </TouchableOpacity>
        </View>
        {weights.slice(0, 5).map((w) => (
          <Text key={w.date} style={styles.weightRow}>
            {w.date}: {w.kg} kg
          </Text>
        ))}
        <TouchableOpacity style={styles.secondary} onPress={addPhoto}>
          <Text style={styles.secondaryText}>Add progress photo (local)</Text>
        </TouchableOpacity>
      </Panel>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 40 },
  hero: { color: HunterTheme.text, fontSize: 18, fontWeight: '800' },
  note: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 6 },
  section: { color: HunterTheme.text, fontWeight: '700', marginBottom: 8, marginTop: 8 },
  steps: { color: HunterTheme.accent, fontWeight: '700' },
  hint: { color: HunterTheme.textMuted, fontSize: 11, marginVertical: 8, lineHeight: 16 },
  primary: {
    backgroundColor: HunterTheme.accentGlow,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontWeight: '800' },
  secondary: { padding: 12, alignItems: 'center' },
  secondaryText: { color: HunterTheme.accent },
  syncMsg: { color: HunterTheme.success, fontSize: 12, marginTop: 8 },
  input: {
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 8,
    padding: 10,
    color: HunterTheme.text,
    marginTop: 10,
  },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  smallBtn: {
    backgroundColor: HunterTheme.accentGlow,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  weightRow: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 6 },
});