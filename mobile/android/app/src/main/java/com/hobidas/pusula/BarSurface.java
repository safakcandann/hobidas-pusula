package com.hobidas.pusula;

import android.graphics.Color;
import android.os.Build;
import android.view.Window;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "BarSurface")
public class BarSurface extends Plugin {
    @PluginMethod
    public void paint(PluginCall call) {
        final int surface = call.getBoolean("dark", false) ? Color.BLACK : Color.WHITE;
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            // Legacy WebViews reserve insets in the decor view. Newer ones use CSS.
            window.getDecorView().setBackgroundColor(surface);
            if (Build.VERSION.SDK_INT >= 29) {
                window.setStatusBarContrastEnforced(false);
                window.setNavigationBarContrastEnforced(false);
            }
            if (Build.VERSION.SDK_INT < 35) {
                window.setStatusBarColor(surface);
                window.setNavigationBarColor(surface);
                if (Build.VERSION.SDK_INT >= 28) window.setNavigationBarDividerColor(surface);
            }
            call.resolve();
        });
    }
}
