import * as IntentLauncher from 'expo-intent-launcher';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  PermissionsAndroid,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { BouncyPress } from '@/components/hunter/BouncyPress';
import { Panel } from '@/components/hunter/Panel';
import { SystemPanel } from '@/components/hunter/SystemPanel';
import { Type, Fonts } from '@/constants/typography';
import { HunterTheme } from '@/constants/theme';
import {
  getPulseSettings,
  initPulseOnLaunch,
  requestPulsePermissions,
  savePulseSettings,
  type PulseSettings,
} from '@/lib/pulseConfig';

const FITBIT_MIRROR_STEPS = [
  'Fitbit app → You → Notifications → enable for Phone + Monolith.',
  'Turn on incoming call alerts on the watch in Fitbit → Calls / Vibrations.',
  'Monolith sends high-priority alerts — the watch buzzes when mirroring is on.',
];

export default function PulseScreen() {
  const [settings, setSettings] = useState<PulseSettings | null>(null);
  const [permOk, setPermOk] = useState(false);
  const [phoneOk, setPhoneOk] = useState(false);

  const load = useCallback(async () => {
    setSettings(await getPulseSettings());
  }, []);

  useEffect(() => {
    load();
    (async () => {
      const ok = await requestPulsePermissions();
      setPermOk(ok);
      await initPulseOnLaunch();
    })();
  }, [load]);

  async function patch(partial: Partial<PulseSettings>) {
    const next = await savePulseSettings(partial);
    setSettings(next);
  }

  async function requestPhoneState() {
    if (Platform.OS !== 'android') return;
    const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE, {
      title: 'Call pulse',
      message: 'Monolith detects ringing to nudge your watch (local only).',
      buttonPositive: 'Allow',
    });
    setPhoneOk(granted === PermissionsAndroid.RESULTS.GRANTED);
  }

  async function openNotificationAccess() {
    if (Platform.OS !== 'android') {
      Alert.alert('Android only', 'Notification mirror runs on Android.');
      return;
    }
    try {
      await IntentLauncher.startActivityAsync('android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS');
    } catch {
      Linking.openSettings();
    }
  }

  if (!settings) {
    return (
      <View style={styles.root}>
        <Text style={Type.caption}>Loading pulse module…</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <Text style={Type.screenTitle}>PULSE</Text>
      <SystemPanel label="FITBIT">
        Monolith cannot force-vibrate Fitbit over Bluetooth. It fires phone notifications; your Fitbit buzzes when the
        Fitbit app mirrors those alerts. Enable Monolith + calls below.
      </SystemPanel>

      <Text style={Type.section}>Permissions</Text>
      <Panel>
        <Text style={Type.caption}>Notifications: {permOk ? 'granted' : 'needed for hourly nudges'}</Text>
        <BouncyPress style={styles.btn} onPress={async () => setPermOk(await requestPulsePermissions())}>
          <Text style={styles.btnText}>Request notification access</Text>
        </BouncyPress>
        <Text style={[Type.caption, { marginTop: 10 }]}>
          Phone state: {phoneOk ? 'granted' : 'needed for call pulse'}
        </Text>
        <BouncyPress style={styles.btnSecondary} onPress={requestPhoneState}>
          <Text style={styles.btnTextSecondary}>Allow call detection</Text>
        </BouncyPress>
      </Panel>

      <Text style={Type.section}>Move · every hour</Text>
      <Panel>
        <Row
          label="Stand / walk nudge"
          value={settings.moveEnabled}
          onChange={(v) => patch({ moveEnabled: v })}
        />
        <Text style={Type.caption}>Interval (minutes, min 15)</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={String(settings.moveIntervalMin)}
          onChangeText={(t) => {
            const n = Math.max(15, Number(t) || 60);
            patch({ moveIntervalMin: n });
          }}
        />
      </Panel>

      <Text style={Type.section}>Water</Text>
      <Panel>
        <Row label="Hydration nudge" value={settings.waterEnabled} onChange={(v) => patch({ waterEnabled: v })} />
        <Text style={Type.caption}>Interval (minutes, min 30)</Text>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={String(settings.waterIntervalMin)}
          onChangeText={(t) => {
            const n = Math.max(30, Number(t) || 90);
            patch({ waterIntervalMin: n });
          }}
        />
      </Panel>

      <Text style={Type.section}>Call pulse</Text>
      <Panel>
        <Row
          label="Buzz when phone rings"
          value={settings.callPulse}
          onChange={(v) => patch({ callPulse: v })}
        />
        <Text style={Type.caption}>Posts a high-priority alert Fitbit can mirror.</Text>
      </Panel>

      <Text style={Type.section}>Mirror other notifications</Text>
      <Panel>
        <Row
          label="Echo alerts to watch pulse"
          value={settings.mirrorNotifications}
          onChange={async (v) => {
            await patch({ mirrorNotifications: v });
            if (v) openNotificationAccess();
          }}
        />
        <BouncyPress style={styles.btnSecondary} onPress={openNotificationAccess}>
          <Text style={styles.btnTextSecondary}>Open notification listener access</Text>
        </BouncyPress>
        <Text style={Type.caption}>
          Android → enable Monolith in the list. Each non-Monolith notification triggers a short watch mirroring ping.
        </Text>
      </Panel>

      <Text style={Type.section}>Fitbit checklist</Text>
      <Panel>
        {FITBIT_MIRROR_STEPS.map((s) => (
          <Text key={s} style={styles.step}>
            · {s}
          </Text>
        ))}
      </Panel>
    </ScrollView>
  );
}

function Row({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: HunterTheme.accentGlow }} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: HunterTheme.bg },
  content: { padding: 16, paddingBottom: 48 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  rowLabel: { fontFamily: Fonts.bodyBold, color: HunterTheme.text, flex: 1, paddingRight: 8 },
  input: {
    borderWidth: 1,
    borderColor: HunterTheme.panelBorder,
    borderRadius: 8,
    padding: 10,
    color: HunterTheme.text,
    fontFamily: Fonts.body,
    marginTop: 4,
  },
  btn: {
    marginTop: 8,
    backgroundColor: HunterTheme.accentGlow,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  btnSecondary: {
    marginTop: 8,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: HunterTheme.accent,
  },
  btnText: { color: '#fff', fontFamily: Fonts.bodyBold },
  btnTextSecondary: { color: HunterTheme.accent, fontFamily: Fonts.bodyBold },
  step: { color: HunterTheme.textMuted, fontSize: 12, marginBottom: 6, fontFamily: Fonts.body },
});