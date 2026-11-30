package com.personal.hunterrise.pulse;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import com.personal.hunterrise.R;

public final class PulseNotifier {
  private static final String CHANNEL_ID = "pulse_mirror";
  private static int counter = 9000;

  private PulseNotifier() {}

  public static void vibratePulse(Context context, String title, String body, String channelOverride) {
    NotificationManager nm = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
    if (nm == null) return;

    String channel = channelOverride != null ? channelOverride : CHANNEL_ID;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      NotificationChannel ch = new NotificationChannel(
        channel,
        "Monolith pulse",
        NotificationManager.IMPORTANCE_HIGH
      );
      ch.enableVibration(true);
      ch.setVibrationPattern(new long[] { 0, 120, 60, 160 });
      nm.createNotificationChannel(ch);
    }

    NotificationCompat.Builder builder = new NotificationCompat.Builder(context, channel)
      .setSmallIcon(R.mipmap.ic_launcher)
      .setContentTitle(title)
      .setContentText(body)
      .setPriority(NotificationCompat.PRIORITY_HIGH)
      .setVibrate(new long[] { 0, 120, 60, 160 })
      .setAutoCancel(true);

    nm.notify(counter++, builder.build());
  }
}