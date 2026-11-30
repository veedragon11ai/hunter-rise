package com.personal.hunterrise.pulse;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.telephony.TelephonyManager;

public class PhoneStatePulseReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context context, Intent intent) {
    if (intent == null || !TelephonyManager.ACTION_PHONE_STATE_CHANGED.equals(intent.getAction())) return;
    if (!PulseConfigReader.callPulse(context)) return;
    String state = intent.getStringExtra(TelephonyManager.EXTRA_STATE);
    if (!TelephonyManager.EXTRA_STATE_RINGING.equals(state)) return;
    PulseNotifier.vibratePulse(
      context,
      "Monolith · call",
      "Incoming call — check your phone.",
      "pulse_call"
    );
  }
}