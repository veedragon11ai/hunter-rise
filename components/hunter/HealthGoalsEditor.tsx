import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { BouncyPress } from '@/components/hunter/BouncyPress';
import { Panel } from '@/components/hunter/Panel';
import { Type, Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import { DEFAULT_HEALTH_GOALS } from '@/lib/cuffHealth';
import { getHealthGoalSettings, saveHealthGoalSettings, type HealthGoalSettings } from '@/lib/healthGoals';

export function HealthGoalsEditor({ onSaved }: { onSaved?: () => void }) {
  const [g, setG] = useState<HealthGoalSettings | null>(null);
  const [steps, setSteps] = useState('');
  const [sleepH, setSleepH] = useState('');
  const [activeWk, setActiveWk] = useState('');

  useEffect(() => {
    getHealthGoalSettings().then((s) => {
      setG(s);
      setSteps(String(s.steps));
      setSleepH(String(Math.round((s.sleepMinutes / 60) * 10) / 10));
      setActiveWk(String(s.activeMinutesWeek));
    });
  }, []);

  async function save() {
    const next = await saveHealthGoalSettings({
      steps: Number(steps) || DEFAULT_HEALTH_GOALS.steps,
      sleepMinutes: Math.round((Number(sleepH) || 7.5) * 60),
      activeMinutesWeek: Number(activeWk) || DEFAULT_HEALTH_GOALS.activeMinutesWeek,
      autoSyncStats: g?.autoSyncStats ?? true,
    });
    setG(next);
    onSaved?.();
  }

  if (!g) return null;

  return (
    <Panel>
      <Text style={Type.section}>Your targets</Text>
      <Text style={Type.caption}>Stored on-device — Stats panels use these numbers.</Text>
      <LabeledInput label="Daily steps" value={steps} onChange={setSteps} />
      <LabeledInput label="Sleep goal (hours)" value={sleepH} onChange={setSleepH} keyboard="decimal-pad" />
      <LabeledInput label="Active minutes / week" value={activeWk} onChange={setActiveWk} />
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Auto-sync when opening Stats</Text>
        <Switch
          value={g.autoSyncStats}
          onValueChange={async (v) => {
            const next = await saveHealthGoalSettings({ autoSyncStats: v });
            setG(next);
          }}
        />
      </View>
      <BouncyPress style={styles.btn} onPress={save}>
        <Text style={styles.btnText}>Save goals</Text>
      </BouncyPress>
    </Panel>
  );
}

function LabeledInput({
  label,
  value,
  onChange,
  keyboard = 'number-pad',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  keyboard?: 'number-pad' | 'decimal-pad';
}) {
  return (
    <View style={{ marginTop: 8 }}>
      <Text style={Type.caption}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        keyboardType={keyboard}
        placeholderTextColor={HunterTheme.textMuted}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 8,
    padding: 10,
    color: HunterTheme.text,
    fontFamily: Fonts.body,
    marginTop: 4,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  rowLabel: { color: HunterTheme.text, fontFamily: Fonts.bodyBold, flex: 1, paddingRight: 8 },
  btn: {
    marginTop: 12,
    backgroundColor: HunterTheme.accentGlow,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnText: { color: '#fff', fontFamily: Fonts.bodyBold },
});