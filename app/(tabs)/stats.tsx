import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BouncyPress } from '@/components/hunter/BouncyPress';
import { FoodPhotoPanel } from '@/components/hunter/FoodPhotoPanel';
import { GoalBar, StepRing } from '@/components/hunter/GoalBar';
import { GrafanaStatGrid } from '@/components/hunter/GrafanaStatGrid';
import { HealthGoalsEditor } from '@/components/hunter/HealthGoalsEditor';
import { HrSparkline } from '@/components/hunter/HrSparkline';
import { MiniTrend } from '@/components/hunter/MiniTrend';
import { Panel } from '@/components/hunter/Panel';
import { StepHeatmap } from '@/components/hunter/StepHeatmap';
import { Fonts, Type } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import {
  activeMinutesWeek,
  avgStepsLast7,
  getHourlyStepsForDate,
  getHrSamplesForDate,
  getLastHealthSync,
  getLatestVo2,
  getSleepStages,
  getWearableExtra,
  getWearableHistory30Days,
  getWearableHistory7Days,
  sumMealsForDate,
  upsertWearable,
  type WearableDay,
  type WearableExtra,
} from '@/lib/db';
import { todayKey } from '@/lib/gameEngine';
import { getHealthGoalSettings, type HealthGoalSettings } from '@/lib/healthGoals';
import { syncFromHealthConnect } from '@/lib/healthConnect';
import { computeReadiness } from '@/lib/readiness';
import { usePlayer } from '@/lib/usePlayer';

function formatSync(iso: string | null): string {
  if (!iso) return 'Never synced on this device';
  try {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

function sleepHours(min: number): string {
  if (!min) return '—';
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

export default function StatsScreen() {
  const { wearable, refresh, ready } = usePlayer();
  const [history, setHistory] = useState<WearableDay[]>([]);
  const [lastSync, setLastSync] = useState<string | null>(null);
  const [syncMsg, setSyncMsg] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [weekActive, setWeekActive] = useState(0);
  const [hourly, setHourly] = useState<number[]>(new Array(24).fill(0));
  const [hrSamples, setHrSamples] = useState<{ bpm: number }[]>([]);
  const [extra, setExtra] = useState<WearableExtra | null>(null);
  const [history30, setHistory30] = useState<WearableDay[]>([]);
  const [avg7Steps, setAvg7Steps] = useState(0);
  const [manualSteps, setManualSteps] = useState('');
  const [manualSleep, setManualSleep] = useState('');
  const [manualHr, setManualHr] = useState('');
  const [manualActive, setManualActive] = useState('');
  const [goalSettings, setGoalSettings] = useState<HealthGoalSettings | null>(null);
  const [vo2, setVo2] = useState<{ date: string; vo2: number } | null>(null);
  const [sleepStages, setSleepStages] = useState<Awaited<ReturnType<typeof getSleepStages>>>(null);
  const [eatenKcal, setEatenKcal] = useState(0);

  const loadHistory = useCallback(async () => {
    const today = todayKey();
    setHistory(await getWearableHistory7Days());
    setHistory30(await getWearableHistory30Days());
    setLastSync(await getLastHealthSync());
    setWeekActive(await activeMinutesWeek());
    setAvg7Steps(await avgStepsLast7());
    setHourly(await getHourlyStepsForDate(today));
    const hr = await getHrSamplesForDate(today);
    setHrSamples(hr.map((s) => ({ bpm: s.bpm })));
    setExtra(await getWearableExtra(today));
    setVo2(await getLatestVo2());
    setSleepStages(await getSleepStages(today));
    setEatenKcal((await sumMealsForDate(today)).kcal);
    setGoalSettings(await getHealthGoalSettings());
  }, []);

  const runSync = useCallback(
    async (quiet = false) => {
      if (!quiet) setSyncing(true);
      if (!quiet) setSyncMsg('');
      const res = await syncFromHealthConnect();
      if (!quiet) setSyncMsg(res.message);
      setSyncing(false);
      await refresh();
      await loadHistory();
      setLastSync(await getLastHealthSync());
    },
    [loadHistory, refresh]
  );

  useEffect(() => {
    refresh();
    loadHistory();
  }, [refresh, loadHistory]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      (async () => {
        const g = await getHealthGoalSettings();
        if (cancelled) return;
        setGoalSettings(g);
        if (g.autoSyncStats) await runSync(true);
        else await loadHistory();
      })();
      return () => {
        cancelled = true;
      };
    }, [loadHistory, runSync])
  );

  const steps = wearable?.steps ?? 0;
  const sleepMin = wearable?.sleepMin ?? 0;
  const restingHr = wearable?.restingHr ?? 0;
  const activeMin = wearable?.activeMin ?? 0;
  const source = wearable?.source ?? 'none';
  const goals = goalSettings;
  const sleepGoalH = goals ? goals.sleepMinutes / 60 : 7.5;
  const stepGoal = goals?.steps ?? 10000;
  const readiness =
    goals &&
    computeReadiness({
      sleepMin,
      sleepGoalMin: goals.sleepMinutes,
      restingHr,
      stepsToday: steps,
      stepGoal,
      activeMin,
    });

  async function onSync() {
    await runSync(false);
  }

  async function saveManual() {
    const stepsN = manualSteps ? Number(manualSteps) : steps;
    const sleepN = manualSleep ? Math.round(Number(manualSleep) * 60) : sleepMin;
    const hrN = manualHr ? Number(manualHr) : restingHr;
    const activeN = manualActive ? Number(manualActive) : activeMin;
    if (!Number.isFinite(stepsN)) return;

    await upsertWearable({
      date: todayKey(),
      steps: stepsN,
      restingHr: Number.isFinite(hrN) ? hrN : 0,
      sleepMin: Number.isFinite(sleepN) ? sleepN : 0,
      activeMin: Number.isFinite(activeN) ? activeN : 0,
      source: 'manual',
    });
    setManualSteps('');
    setManualSleep('');
    setManualHr('');
    setManualActive('');
    setSyncMsg('Manual vitals logged — no cloud upload.');
    await refresh();
    await loadHistory();
  }

  if (!ready) {
    return (
      <View style={styles.root}>
        <ActivityIndicator color={HunterTheme.accent} />
        <Text style={styles.loading}>Reading your hunter vitals…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={Type.screenTitle}>STATS</Text>
      <Text style={Type.sectionFlair}>
        Grafana-style panels · auto-sync on this tab (toggle in targets) · photo meal log · VO₂ when Fitbit shares it
      </Text>

      <Panel glow="accent">
        <View style={styles.syncRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.syncTitle}>Vitality sync</Text>
            <Text style={Type.caption}>Last sync: {formatSync(lastSync)}</Text>
            <Text style={Type.caption}>
              Source today: {source === 'health_connect' ? 'Health Connect' : source === 'manual' ? 'Manual' : '—'}
            </Text>
          </View>
          <BouncyPress style={styles.syncBtn} onPress={onSync} disabled={syncing}>
            {syncing ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.syncBtnText}>Sync</Text>
            )}
          </BouncyPress>
        </View>
        {syncMsg ? <Text style={styles.syncMsg}>{syncMsg}</Text> : null}
        <Text style={styles.fitbitHint}>
          Fitbit app → Settings → Health Connect → allow Steps, HR, Sleep, Exercise → tap Sync (pulls ~30 days).
        </Text>
        <Text style={styles.grafanaNote}>
          Full Fitbit-Grafana on a PC uses Fitbit&apos;s API + InfluxDB. This tab mirrors that dashboard on your phone
          using HC only — no Wi‑Fi after sync.
        </Text>
      </Panel>

      <Text style={Type.section}>Snapshot grid</Text>
      <Panel glow="B">
        <GrafanaStatGrid
          stats={[
            { label: 'Readiness', value: readiness ? String(readiness.score) : '—', unit: '/100', accent: HunterTheme.success },
            { label: 'VO₂ max', value: vo2 ? vo2.vo2.toFixed(1) : '—', unit: 'ml/kg/min' },
            { label: '7d avg steps', value: avg7Steps.toLocaleString(), unit: '/day' },
            { label: 'Active kcal', value: extra?.calories ? String(extra.calories) : '—', unit: 'burn', accent: HunterTheme.warning },
            { label: 'Eaten (photo)', value: String(eatenKcal), unit: 'kcal', accent: '#7c4dff' },
            { label: 'Distance', value: extra?.distanceM ? (extra.distanceM / 1000).toFixed(2) : '—', unit: 'km' },
            { label: 'Avg HR', value: extra?.avgHr ? String(extra.avgHr) : '—', unit: 'bpm', accent: '#ff6b9d' },
            { label: 'Max HR', value: extra?.maxHr ? String(extra.maxHr) : '—', unit: 'bpm' },
            { label: 'Weekly active', value: String(weekActive), unit: 'min' },
          ]}
        />
      </Panel>

      <Text style={Type.section}>Today&apos;s hunt</Text>
      <Panel glow="C">
        <StepRing steps={steps} goal={stepGoal} />
        <GoalBar
          label="Steps"
          value={steps}
          goal={stepGoal}
          unit=""
          accent={HunterTheme.success}
        />
        <GoalBar
          label="Sleep"
          value={Math.round(sleepMin / 60 * 10) / 10}
          goal={sleepGoalH}
          unit="h"
          accent="#7c4dff"
        />
        {readiness ? (
          <Text style={Type.caption}>Readiness: {readiness.hint}</Text>
        ) : null}
        {sleepStages ? (
          <Text style={Type.caption}>
            Sleep stages (min): deep {sleepStages.deepMin} · REM {sleepStages.remMin} · light {sleepStages.lightMin}
          </Text>
        ) : null}
        <GoalBar
          label="Active minutes"
          value={activeMin}
          goal={30}
          unit="min"
          accent={HunterTheme.warning}
        />
        <View style={styles.hrRow}>
          <HrTile label="Resting HR" value={restingHr ? `${restingHr}` : '—'} unit="bpm" />
          <HrTile
            label="Zone-2 hint"
            value={activeMin > 0 ? `${activeMin}` : restingHr ? 'low' : '—'}
            unit={activeMin > 0 ? 'min est.' : ''}
            sub="From HC samples"
          />
        </View>
        <Text style={Type.caption}>
          Weekly active stack: {weekActive} min (goal {goals?.activeMinutesWeek ?? 150} min / 7d)
        </Text>
      </Panel>

      <Text style={Type.section}>Intraday · like Fitbit Grafana</Text>
      <Panel glow="A">
        <StepHeatmap hourly={hourly} />
        <Text style={[Type.section, { marginTop: 16, fontSize: 13 }]}>Heart rate stream</Text>
        <HrSparkline samples={hrSamples} />
      </Panel>

      <Text style={Type.section}>7-day trail</Text>
      <Panel>
        <MiniTrend
          label="Steps"
          days={history}
          valueKey="steps"
          goal={stepGoal}
          formatValue={(n) => n.toLocaleString()}
        />
        <MiniTrend
          label="Sleep (min)"
          days={history}
          valueKey="sleepMin"
          goal={goals?.sleepMinutes ?? 450}
          formatValue={(n) => sleepHours(n)}
        />
        <MiniTrend
          label="Active min"
          days={history}
          valueKey="activeMin"
          goal={30}
        />
      </Panel>

      <Text style={Type.section}>30-day steps</Text>
      <Panel>
        <MiniTrend
          label="Steps (30d)"
          days={history30.slice(-14)}
          valueKey="steps"
          goal={stepGoal}
          formatValue={(n) => n.toLocaleString()}
        />
        <Text style={Type.caption}>Showing last 14 of 30 days stored locally after each sync.</Text>
      </Panel>

      <FoodPhotoPanel onLogged={loadHistory} />

      <HealthGoalsEditor onSaved={loadHistory} />

      <Text style={Type.section}>Manual fallback</Text>
      <Panel glow="D">
        <Text style={Type.caption}>No watch? Type values — stored in SQLite only.</Text>
        <View style={styles.inputRow}>
          <Field placeholder="Steps" value={manualSteps} onChange={setManualSteps} />
          <Field placeholder="Sleep (hrs)" value={manualSleep} onChange={setManualSleep} keyboard="decimal-pad" />
        </View>
        <View style={styles.inputRow}>
          <Field placeholder="Resting HR" value={manualHr} onChange={setManualHr} />
          <Field placeholder="Active min" value={manualActive} onChange={setManualActive} />
        </View>
        <BouncyPress style={styles.saveBtn} onPress={saveManual}>
          <Text style={styles.saveBtnText}>Log vitals</Text>
        </BouncyPress>
        <Text style={styles.snapshot}>
          Snapshot: {steps.toLocaleString()} steps · {sleepHours(sleepMin)} sleep · HR {restingHr || '—'}
        </Text>
      </Panel>
    </ScrollView>
  );
}

function HrTile({
  label,
  value,
  unit,
  sub,
}: {
  label: string;
  value: string;
  unit: string;
  sub?: string;
}) {
  return (
    <View style={styles.hrTile}>
      <Text style={Type.statLabel}>{label}</Text>
      <Text style={styles.hrValue}>
        {value}
        {unit ? <Text style={styles.hrUnit}> {unit}</Text> : null}
      </Text>
      {sub ? <Text style={Type.caption}>{sub}</Text> : null}
    </View>
  );
}

function Field({
  placeholder,
  value,
  onChange,
  keyboard = 'number-pad',
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  keyboard?: 'number-pad' | 'decimal-pad';
}) {
  return (
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor={HunterTheme.textMuted}
      keyboardType={keyboard}
      value={value}
      onChangeText={onChange}
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 48 },
  loading: { color: HunterTheme.textMuted, marginTop: 12, fontFamily: Fonts.body, textAlign: 'center' },
  syncRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  syncTitle: { fontFamily: Fonts.headline, fontSize: 20, color: HunterTheme.text, letterSpacing: 1 },
  syncBtn: {
    backgroundColor: HunterTheme.accentGlow,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
    minWidth: 88,
    alignItems: 'center',
  },
  syncBtnText: { color: '#fff', fontFamily: Fonts.bodyBold, fontSize: 15 },
  syncMsg: { color: HunterTheme.success, fontFamily: Fonts.body, fontSize: 12, marginTop: 10, lineHeight: 18 },
  fitbitHint: { ...Type.caption, marginTop: 10 },
  grafanaNote: { ...Type.caption, marginTop: 8, opacity: 0.85, lineHeight: 16 },
  hrRow: { flexDirection: 'row', gap: 10, marginTop: 8, marginBottom: 6 },
  hrTile: {
    flex: 1,
    backgroundColor: '#0c1220',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
  },
  hrValue: { fontFamily: Fonts.digital, fontSize: 26, color: HunterTheme.accent, marginTop: 4 },
  hrUnit: { fontFamily: Fonts.body, fontSize: 12, color: HunterTheme.textMuted },
  inputRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 10,
    padding: 10,
    color: HunterTheme.text,
    fontFamily: Fonts.body,
    backgroundColor: '#0c1220',
  },
  saveBtn: {
    marginTop: 12,
    backgroundColor: HunterTheme.xp,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontFamily: Fonts.bodyBold, fontSize: 15 },
  snapshot: { ...Type.caption, marginTop: 10, textAlign: 'center' },
});