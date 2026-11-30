package br.org.mapadacomunidade.app;

import android.Manifest;
import android.app.*;
import android.app.job.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import android.provider.Settings;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;

@CapacitorPlugin(name="CommunityAlerts",permissions={@Permission(alias="notifications",strings={Manifest.permission.POST_NOTIFICATIONS})})
public class CommunityAlertsPlugin extends Plugin {
    static final int JOB_ID=4301;
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("community-alerts-v4",Context.MODE_PRIVATE);}
    static boolean allowed(Context c){return Build.VERSION.SDK_INT<33||ContextCompat.checkSelfPermission(c,Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED;}
    static void channels(Context c){
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        NotificationChannel normal=new NotificationChannel("community-updates","Andamento e conversas",NotificationManager.IMPORTANCE_DEFAULT);
        NotificationChannel urgent=new NotificationChannel("community-weather","Avisos meteorológicos da sua região",NotificationManager.IMPORTANCE_HIGH);
        urgent.setDescription("Avisos oficiais do INMET para a última localização autorizada. Não é o canal de emergência da Defesa Civil.");
        urgent.enableVibration(true);urgent.setVibrationPattern(new long[]{0,500,200,500,200,800});urgent.enableLights(true);urgent.setLightColor(0xffbf2929);
        urgent.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT).build());
        manager.createNotificationChannel(normal);manager.createNotificationChannel(urgent);
    }
    @PluginMethod public void permission(PluginCall call){
        if(Build.VERSION.SDK_INT>=33&&getPermissionState("notifications")!=PermissionState.GRANTED)requestPermissionForAlias("notifications",call,"permissionResult");else permissionResult(call);
    }
    @PermissionCallback private void permissionResult(PluginCall call){JSObject out=new JSObject();out.put("granted",allowed(getContext()));call.resolve(out);}
    @PluginMethod public void configure(PluginCall call){
        String token=call.getString("token",""),profile=call.getString("profileId","");boolean enabled=call.getBoolean("enabled",false)&&token.matches("[A-Za-z0-9_-]{40,100}");SharedPreferences p=prefs(getContext());
        SharedPreferences.Editor e=p.edit();if(!profile.equals(p.getString("profile",""))){e.clear();e.putLong("since",System.currentTimeMillis());}else if(enabled&&!p.getBoolean("enabled",false))e.putLong("since",System.currentTimeMillis());
        e.putString("profile",profile).putString("token",enabled?token:"").putBoolean("enabled",enabled);
        Double lat=call.getDouble("lat"),lng=call.getDouble("lng");if(lat!=null&&lng!=null&&Math.abs(lat)<=90&&Math.abs(lng)<=180)e.putString("lat",lat.toString()).putString("lng",lng.toString());e.apply();channels(getContext());
        JobScheduler scheduler=getContext().getSystemService(JobScheduler.class);
        if(enabled)scheduler.schedule(new JobInfo.Builder(JOB_ID,new ComponentName(getContext(),CommunityAlertsJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPeriodic(15*60*1000L).setPersisted(true).build());else{scheduler.cancel(JOB_ID);getContext().getSystemService(NotificationManager.class).cancelAll();}
        JSObject result=new JSObject();result.put("enabled",enabled);result.put("granted",allowed(getContext()));call.resolve(result);
    }
    @PluginMethod public void show(PluginCall call){
        boolean posted=post(getContext(),call.getString("key",""),call.getString("title","Atualização"),call.getString("body",""),call.getBoolean("urgent",false),call.getLong("createdAt",System.currentTimeMillis()));JSObject result=new JSObject();result.put("posted",posted);call.resolve(result);
    }
    static synchronized boolean post(Context c,String key,String title,String body,boolean urgent,long createdAt){
        SharedPreferences p=prefs(c);if(!p.getBoolean("enabled",false)||!allowed(c)||key.isEmpty()||p.getBoolean("seen:"+key,false)||createdAt<p.getLong("since",0))return false;
        channels(c);Intent launch=new Intent(c,MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP|Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pending=PendingIntent.getActivity(c,key.hashCode(),launch,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder n=new NotificationCompat.Builder(c,urgent?"community-weather":"community-updates").setSmallIcon(R.drawable.ic_notification).setContentTitle(title).setContentText(body).setStyle(new NotificationCompat.BigTextStyle().bigText(body)).setContentIntent(pending).setAutoCancel(true).setVisibility(NotificationCompat.VISIBILITY_PRIVATE).setPriority(urgent?NotificationCompat.PRIORITY_HIGH:NotificationCompat.PRIORITY_DEFAULT).setCategory(urgent?NotificationCompat.CATEGORY_EVENT:NotificationCompat.CATEGORY_STATUS);
        if(urgent)n.setColor(0xffb52629).setColorized(true);
        try{c.getSystemService(NotificationManager.class).notify(key.hashCode(),n.build());p.edit().putBoolean("seen:"+key,true).apply();return true;}catch(SecurityException e){return false;}
    }
    @PluginMethod public void settings(PluginCall call){Intent intent=new Intent(Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getContext().getPackageName()).putExtra(Settings.EXTRA_CHANNEL_ID,"community-weather");getActivity().startActivity(intent);call.resolve();}
}
