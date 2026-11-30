package com.personal.hunterrise.pulse;

import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

public class NotificationMirrorService extends NotificationListenerService {
  @Override
  public void onNotificationPosted(StatusBarNotification sbn) {
    if (sbn == null || sbn.getPackageName() == null) return;
    String pkg = sbn.getPackageName();
    if (pkg.equals(getPackageName())) return;
    if (!PulseConfigReader.mirrorNotifications(getApplicationContext())) return;

    CharSequence title = sbn.getNotification().extras.getCharSequence("android.title");
    String t = title != null ? title.toString() : "Alert";
    PulseNotifier.vibratePulse(
      getApplicationContext(),
      "Monolith · mirror",
      t.length() > 64 ? t.substring(0, 64) + "…" : t,
      "pulse_mirror"
    );
  }
}