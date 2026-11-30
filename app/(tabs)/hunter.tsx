import * as FileSystem from 'expo-file-system/legacy';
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
import { Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { exportLocalSnapshot, getWeights, logWeight, savePhoto, upsertWearable } from '@/lib/db';
import { GateReportScroll } from '@/components/hunter/GateReportScroll';
import { SystemPanel } from '@/components/hunter/SystemPanel';
import { JOB_CHANGE } from '@/lib/narrative';
import { Type } from '@/constants/typography';
import { GOAL_CHARACTER } from '@/lib/narrative';
import { GOAL_OPTIONS, type HunterGoal } from '@/lib/goals';
import { syncFromHealthConnect } from '@/lib/healthConnect';
import { todayKey } from '@/lib/gameEngine';
import { usePlayer } from '@/lib/usePlayer';

export default function HunterScreen() {
  const {
    refresh,
    wearable,
    level,
    rank,
    streak,
    goal,
    setGoal,
    setCallsign,
    achievements,
    callsign,
    stageLabel,
    arcLine,
    rankEpithet,
    jobTitle,
    jobTier,
    gateReport,
  } = usePlayer();
  const [callsignDraft, setCallsignDraft] = useState(callsign);
  const [weight, setWeight] = useState('');
  const [stepsManual, setStepsManual] = useState('');
  const [syncMsg, setSyncMsg] = useState('');
  const [weights, setWeights] = useState<{ date: string; kg: number }[]>([]);
  const [exportPath, setExportPath] = useState('');

  useEffect(() => {
    refresh();
    getWeights().then(setWeights);
  }, [refresh]);

  useEffect(() => {
    setCallsignDraft(callsign);
  }, [callsign]);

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
      Alert.alert('Permission', 'Allow photos to track progress on device only.');
      return;
    }
    const pick = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!pick.canceled && pick.assets[0]) {
      await savePhoto(pick.assets[0].uri);
      Alert.alert('Saved', 'Progress photo stored locally.');
    }
  }

  async function doExport() {
    const json = await exportLocalSnapshot();
    const path = `${FileSystem.documentDirectory}hunter-rise-export.json`;
    await FileSystem.writeAsStringAsync(path, json);
    setExportPath(path);
    Alert.alert('Exported', `Saved to ${path}`);
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Panel>
        <Text style={styles.hero}>
          {callsign} · {rank}-RANK ({rankEpithet}) · Lv {level}
        </Text>
        <Text style={styles.note}>
          {stageLabel} — {arcLine}
        </Text>
        <Text style={Type.caption}>Streak {streak}d · local profile only</Text>
      </Panel>

      <Text style={styles.section}>Callsign</Text>
      <Panel>
        <Text style={Type.caption}>How the System addresses you (stored on device).</Text>
        <TextInput
          style={styles.input}
          placeholder="Hunter"
          placeholderTextColor={HunterTheme.textMuted}
          value={callsignDraft}
          onChangeText={setCallsignDraft}
          maxLength={24}
        />
        <TouchableOpacity
          style={styles.primary}
          onPress={() => setCallsign(callsignDraft)}>
          <Text style={styles.primaryText}>Save callsign</Text>
        </TouchableOpacity>
      </Panel>

      <Text style={styles.section}>Job license</Text>
      <Panel>
        <Text style={styles.goalLabel}>Current job: {jobTitle}</Text>
        <Text style={Type.caption}>
          Lv 15 → {JOB_CHANGE[goal].at15.title} · Lv 25 → {JOB_CHANGE[goal].at25.title}
        </Text>
        {jobTier >= 15 ? (
          <Text style={styles.goalBlurb}>{JOB_CHANGE[goal].at15.blurb}</Text>
        ) : (
          <Text style={styles.goalBlurb}>Reach Lv 15 for first job change on your path.</Text>
        )}
        {jobTier >= 25 ? <Text style={styles.goalBlurb}>{JOB_CHANGE[goal].at25.blurb}</Text> : null}
      </Panel>

      {gateReport.length > 0 ? <GateReportScroll pages={gateReport} /> : null}

      <Text style={styles.section}>Class vow</Text>
      <SystemPanel label="PATH">{GOAL_CHARACTER[goal].vow}</SystemPanel>

      <Text style={styles.section}>Hunter goal</Text>
      <Panel>
        {GOAL_OPTIONS.map((g) => (
          <TouchableOpacity
            key={g.id}
            style={[styles.goalRow, goal === g.id && styles.goalActive]}
            onPress={() => setGoal(g.id as HunterGoal)}>
            <View>
              <Text style={styles.goalLabel}>{g.label}</Text>
              <Text style={styles.goalClass}>{g.className}</Text>
              <Text style={styles.goalBlurb}>{g.blurb}</Text>
            </View>
            {goal === g.id ? <Text style={styles.selected}>★</Text> : null}
          </TouchableOpacity>
        ))}
      </Panel>

      <Text style={styles.section}>Health Connect (optional)</Text>
      <Panel>
        <Text style={styles.steps}>
          Today: {wearable?.steps ?? 0} steps · {wearable?.sleepMin ?? 0} min sleep · HR {wearable?.restingHr ?? '—'}
        </Text>
        <Text style={styles.hint}>
          Full cuff-style dashboard lives on the Stats tab. Fitbit → Health Connect → Sync here or there.
        </Text>
        <TouchableOpacity style={styles.primary} onPress={onSync}>
          <Text style={styles.primaryText}>Sync Health Connect</Text>
        </TouchableOpacity>
        {syncMsg ? <Text style={styles.syncMsg}>{syncMsg}</Text> : null}
        <TextInput
          style={styles.input}
          placeholder="Manual steps"
          placeholderTextColor={HunterTheme.textMuted}
          keyboardType="number-pad"
          value={stepsManual}
          onChangeText={setStepsManual}
        />
        <TouchableOpacity style={styles.secondary} onPress={saveSteps}>
          <Text style={styles.secondaryText}>Save steps</Text>
        </TouchableOpacity>
      </Panel>

      <Text style={styles.section}>Achievements</Text>
      <Panel>
        {ACHIEVEMENTS.map((a) => {
          const on = achievements.includes(a.id);
          return (
            <View key={a.id} style={{ marginBottom: 8 }}>
              <Text style={[styles.ach, !on && styles.achLocked]}>
                {on ? '✓' : '○'} [{a.tier}] {a.title} — {a.description}
              </Text>
              {on ? <Text style={styles.achToast}>{a.systemToast}</Text> : null}
            </View>
          );
        })}
      </Panel>

      <Text style={styles.section}>Body & export</Text>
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
          <Text style={styles.secondaryText}>Add progress photo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondary} onPress={doExport}>
          <Text style={styles.secondaryText}>Export JSON snapshot</Text>
        </TouchableOpacity>
        {exportPath ? <Text style={styles.exportPath}>{exportPath}</Text> : null}
      </Panel>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 40 },
  hero: { color: HunterTheme.text, fontSize: 18, fontFamily: Fonts.bodyBold },
  note: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 6, fontFamily: Fonts.body },
  section: { color: HunterTheme.text, fontFamily: Fonts.headline, fontSize: 18, marginBottom: 8, marginTop: 8 },
  steps: { color: HunterTheme.accent, fontFamily: Fonts.bodyBold },
  hint: { color: HunterTheme.textMuted, fontSize: 11, marginVertical: 8, lineHeight: 16, fontFamily: Fonts.body },
  primary: {
    backgroundColor: HunterTheme.accentGlow,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryText: { color: '#fff', fontFamily: Fonts.bodyBold },
  secondary: { padding: 12, alignItems: 'center' },
  secondaryText: { color: HunterTheme.accent, fontFamily: Fonts.bodyBold },
  syncMsg: { color: HunterTheme.success, fontSize: 12, marginTop: 8, fontFamily: Fonts.body },
  input: {
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 8,
    padding: 10,
    color: HunterTheme.text,
    marginTop: 10,
    fontFamily: Fonts.body,
  },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  smallBtn: {
    backgroundColor: HunterTheme.accentGlow,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
  },
  weightRow: { color: HunterTheme.textMuted, fontSize: 12, marginTop: 6, fontFamily: Fonts.body },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: HunterTheme.panelBorder,
  },
  goalActive: { backgroundColor: '#1a2540' },
  goalLabel: { color: HunterTheme.text, fontFamily: Fonts.bodyBold },
  goalClass: { color: HunterTheme.accent, fontSize: 11, fontFamily: Fonts.bodyBold },
  goalBlurb: { color: HunterTheme.textMuted, fontSize: 11, marginTop: 2, fontFamily: Fonts.body },
  selected: { color: HunterTheme.warning, fontSize: 20 },
  ach: { color: HunterTheme.success, fontSize: 12, marginBottom: 6, fontFamily: Fonts.body },
  achLocked: { color: HunterTheme.textMuted, opacity: 0.6 },
  achToast: { color: HunterTheme.accent, fontSize: 10, marginTop: 2, fontFamily: Fonts.body, marginLeft: 16 },
  exportPath: { color: HunterTheme.textMuted, fontSize: 10, marginTop: 8, fontFamily: Fonts.mono },
});