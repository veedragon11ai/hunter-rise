package com.personal.hunterrise.pulse;

import android.content.Context;
import org.json.JSONObject;
import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;

public final class PulseConfigReader {
  private PulseConfigReader() {}

  public static boolean callPulse(Context context) {
    return readBool(context, "callPulse", true);
  }

  public static boolean mirrorNotifications(Context context) {
    return readBool(context, "mirrorNotifications", false);
  }

  private static boolean readBool(Context context, String key, boolean fallback) {
    try {
      File file = new File(context.getFilesDir(), "pulse_bridge.json");
      if (!file.exists()) return fallback;
      StringBuilder sb = new StringBuilder();
      BufferedReader reader = new BufferedReader(new FileReader(file));
      String line;
      while ((line = reader.readLine()) != null) sb.append(line);
      reader.close();
      JSONObject j = new JSONObject(sb.toString());
      if (!j.has(key)) return fallback;
      return j.getBoolean(key);
    } catch (Exception e) {
      return fallback;
    }
  }
}