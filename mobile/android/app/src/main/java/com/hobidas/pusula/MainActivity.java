package com.hobidas.pusula;

import android.os.Bundle;
import android.content.Intent;
import android.content.pm.ShortcutInfo;
import android.content.pm.ShortcutManager;
import android.net.Uri;
import java.util.Arrays;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(BarSurface.class);
        registerPlugin(FieldHealth.class);
        super.onCreate(state);
        ShortcutManager shortcuts = getSystemService(ShortcutManager.class);
        if (shortcuts != null && !shortcuts.isRateLimitingActive() && shortcuts.getMaxShortcutCountPerActivity() >= 2) {
            try {
                shortcuts.setDynamicShortcuts(Arrays.asList(shortcut("map", R.string.field_map),
                    shortcut("gear", R.string.field_gear)));
            } catch (IllegalStateException | SecurityException unavailable) {
                // The launcher may be locked or restricted by device policy.
            }
        }
    }

    private ShortcutInfo shortcut(String target, int label) {
        Intent intent = new Intent(this, MainActivity.class).setAction(Intent.ACTION_VIEW)
            .setData(Uri.parse("hobidas-launch://" + target));
        return new ShortcutInfo.Builder(this, target).setShortLabel(getString(label)).setIntent(intent).build();
    }
}
