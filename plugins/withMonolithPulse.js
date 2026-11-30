const fs = require('fs');
const path = require('path');
const {
  withAndroidManifest,
  withDangerousMod,
  AndroidConfig,
} = require('@expo/config-plugins');

const PKG = 'com.personal.hunterrise';
const PULSE_PKG = `${PKG}.pulse`;

function copyPulseSources(projectRoot) {
  const dest = path.join(
    projectRoot,
    'android',
    'app',
    'src',
    'main',
    'java',
    'com',
    'personal',
    'hunterrise',
    'pulse'
  );
  fs.mkdirSync(dest, { recursive: true });
  const srcDir = path.join(projectRoot, 'plugins', 'android');
  for (const file of fs.readdirSync(srcDir)) {
    if (file.endsWith('.java')) {
      fs.copyFileSync(path.join(srcDir, file), path.join(dest, file));
    }
  }
}

const withMonolithPulse = (config) => {
  config = withDangerousMod(config, [
    'android',
    async (c) => {
      copyPulseSources(c.modRequest.projectRoot);
      return c;
    },
  ]);

  config = withAndroidManifest(config, (c) => {
    const manifest = c.modResults;
    if (!manifest.manifest['uses-permission']) manifest.manifest['uses-permission'] = [];
    const perms = manifest.manifest['uses-permission'].map((p) => p.$['android:name']);
    const add = [
      'android.permission.POST_NOTIFICATIONS',
      'android.permission.READ_PHONE_STATE',
      'android.permission.VIBRATE',
    ];
    for (const p of add) {
      if (!perms.includes(p)) manifest.manifest['uses-permission'].push({ $: { 'android:name': p } });
    }

    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(manifest);
    app.receiver = app.receiver ?? [];
    app.receiver.push({
      $: {
        'android:name': `.pulse.PhoneStatePulseReceiver`,
        'android:exported': 'false',
      },
      'intent-filter': [
        {
          action: [{ $: { 'android:name': 'android.intent.action.PHONE_STATE' } }],
        },
      ],
    });

    app.service = app.service ?? [];
    app.service.push({
      $: {
        'android:name': `.pulse.NotificationMirrorService`,
        'android:permission': 'android.permission.BIND_NOTIFICATION_LISTENER_SERVICE',
        'android:exported': 'true',
      },
      'intent-filter': [
        {
          action: [{ $: { 'android:name': 'android.service.notification.NotificationListenerService' } }],
        },
      ],
    });

    return c;
  });

  return config;
};

module.exports = withMonolithPulse;