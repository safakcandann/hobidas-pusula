package com.hobidas.pusula;

import android.app.ActivityManager;
import android.app.ApplicationExitInfo;
import android.content.Context;
import android.os.BatteryManager;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name="FieldHealth")
public class FieldHealth extends Plugin {
    @PluginMethod public void snapshot(PluginCall call) {
        JSObject result = new JSObject();
        Context app = getContext();
        BatteryManager battery = app.getSystemService(BatteryManager.class);
        if (battery != null) {
            result.put("battery", battery.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY));
            result.put("charging", battery.isCharging());
        }
        if (Build.VERSION.SDK_INT >= 30) {
            try {
                int crashes = 0, hangs = 0;
                ActivityManager manager = app.getSystemService(ActivityManager.class);
                for (ApplicationExitInfo exit : manager.getHistoricalProcessExitReasons(app.getPackageName(), 0, 32)) {
                    int reason = exit.getReason();
                    if (reason == ApplicationExitInfo.REASON_CRASH || reason == ApplicationExitInfo.REASON_CRASH_NATIVE) crashes++;
                    if (reason == ApplicationExitInfo.REASON_ANR) hangs++;
                }
                result.put("crashes", crashes);
                result.put("hangs", hangs);
            } catch (RuntimeException unavailable) {
                // Do not substitute a zero count for missing OS history.
            }
        }
        call.resolve(result);
    }
}
