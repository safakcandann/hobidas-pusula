package com.hobidas.pusula;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(BarSurface.class);
        super.onCreate(state);
    }
}
