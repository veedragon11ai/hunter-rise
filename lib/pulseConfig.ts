import * as FileSystem from 'expo-file-system/legacy';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getMeta, setMeta } from './db';

export type PulseSettings = {
  moveEnabled: boolean;
  moveIntervalMin: number;
  waterEnabled: boolean;
  waterIntervalMin: number;
  callPulse: boolean;
  mirrorNotifications: boolean;
};

const DEFAULTS: PulseSettings = {
  moveEnabled: true,
  moveIntervalMin: 60,
  waterEnabled: true,
  waterIntervalMin: 90,
  callPulse: true,
  mirrorNotifications: false,
};

const META_PREFIX = 'pulse_';

export async function getPulseSettings(): Promise<PulseSettings> {
  const read = async (key: keyof PulseSettings, fallback: boolean | number) => {
    const raw = await getMeta(META_PREFIX + key);
    if (raw === null) return fallback;
    if (typeof fallback === 'number') return Number(raw) || fallback;
    return raw === '1' || raw === 'true';
  };
  return {
    moveEnabled: (await read('moveEnabled', DEFAULTS.moveEnabled)) as boolean,
    moveIntervalMin: (await read('moveIntervalMin', DEFAULTS.moveIntervalMin)) as number,
    waterEnabled: (await read('waterEnabled', DEFAULTS.waterEnabled)) as boolean,
    waterIntervalMin: (await read('waterIntervalMin', DEFAULTS.waterIntervalMin)) as number,
    callPulse: (await read('callPulse', DEFAULTS.callPulse)) as boolean,
    mirrorNotifications: (await read('mirrorNotifications', DEFAULTS.mirrorNotifications)) as boolean,
  };
}

export async function savePulseSettings(patch: Partial<PulseSettings>): Promise<PulseSettings> {
  const cur = await getPulseSettings();
  const next = { ...cur, ...patch };
  for (const [k, v] of Object.entries(next)) {
    const val = typeof v === 'boolean' ? (v ? '1' : '0') : String(v);
    await setMeta(META_PREFIX + k, val);
  }
  await writeNativeBridge(next);
  await applyScheduledNudges(next);
  return next;
}

/** Native Android pulse services read this file (no network). */
export async function writeNativeBridge(settings: PulseSettings): Promise<void> {
  if (Platform.OS !== 'android') return;
  const path = `${FileSystem.documentDirectory}pulse_bridge.json`;
  await FileSystem.writeAsStringAsync(
    path,
    JSON.stringify({
      callPulse: settings.callPulse,
      mirrorNotifications: settings.mirrorNotifications,
    })
  );
}

const MOVE_ID = 'monolith-move';
const WATER_ID = 'monolith-water';

export async function ensureNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('pulse_move', {
    name: 'Move nudges',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 180, 80, 180],
    sound: 'default',
    enableVibrate: true,
  });
  await Notifications.setNotificationChannelAsync('pulse_water', {
    name: 'Water nudges',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 120, 60, 120],
    sound: 'default',
    enableVibrate: true,
  });
  await Notifications.setNotificationChannelAsync('pulse_call', {
    name: 'Call pulse',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 100, 250, 100, 250],
    sound: 'default',
    enableVibrate: true,
  });
  await Notifications.setNotificationChannelAsync('pulse_mirror', {
    name: 'Watch mirror',
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 100, 50, 100],
    enableVibrate: true,
  });
}

export async function applyScheduledNudges(settings: PulseSettings): Promise<void> {
  await ensureNotificationChannels();
  await Notifications.cancelScheduledNotificationAsync(MOVE_ID).catch(() => {});
  await Notifications.cancelScheduledNotificationAsync(WATER_ID).catch(() => {});

  if (settings.moveEnabled && settings.moveIntervalMin >= 15) {
    await Notifications.scheduleNotificationAsync({
      identifier: MOVE_ID,
      content: {
        title: 'Monolith · move',
        body: 'Stand, stretch, or walk 2–3 min. Fitbit buzzes if you mirror Monolith alerts.',
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.HIGH,
        ...(Platform.OS === 'android' ? { channelId: 'pulse_move' } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: settings.moveIntervalMin * 60,
        repeats: true,
      },
    });
  }

  if (settings.waterEnabled && settings.waterIntervalMin >= 30) {
    await Notifications.scheduleNotificationAsync({
      identifier: WATER_ID,
      content: {
        title: 'Monolith · hydrate',
        body: 'Drink water now.',
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.HIGH,
        ...(Platform.OS === 'android' ? { channelId: 'pulse_water' } : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: settings.waterIntervalMin * 60,
        repeats: true,
      },
    });
  }
}

export async function requestPulsePermissions(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync({
    android: { allowAlert: true, allowBadge: true, allowSound: true, allowVibrate: true },
  });
  return status === 'granted';
}

export async function initPulseOnLaunch(): Promise<void> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
  const settings = await getPulseSettings();
  await writeNativeBridge(settings);
  await applyScheduledNudges(settings);
}