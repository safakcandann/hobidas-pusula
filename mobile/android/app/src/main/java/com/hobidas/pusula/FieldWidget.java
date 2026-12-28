package com.hobidas.pusula;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.RemoteViews;

public final class FieldWidget extends AppWidgetProvider {
    private PendingIntent destination(Context context, String action) {
        Intent intent = new Intent(context, MainActivity.class)
            .setAction(Intent.ACTION_VIEW)
            .setData(Uri.parse("hobidas-launch://" + action))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    @Override public void onUpdate(Context context, AppWidgetManager manager, int[] ids) {
        for (int id : ids) {
            RemoteViews view = new RemoteViews(context.getPackageName(), R.layout.field_widget);
            view.setOnClickPendingIntent(R.id.field_map, destination(context, "map"));
            view.setOnClickPendingIntent(R.id.field_gear, destination(context, "gear"));
            manager.updateAppWidget(id, view);
        }
    }
}
