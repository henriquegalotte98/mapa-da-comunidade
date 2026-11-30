package br.org.mapadacomunidade.app;

import android.app.job.*;
import android.content.SharedPreferences;
import org.json.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Locale;
import java.util.TimeZone;
import java.util.concurrent.*;

// Consulta periódica sujeita a Doze, bateria e rede. Não substitui Cell Broadcast.
public class CommunityAlertsJob extends JobService {
    private final ExecutorService executor=Executors.newSingleThreadExecutor();
    private Future<?> task;
    private static final String API="https://mapa-da-comunidade.vercel.app/api";
    @Override public boolean onStartJob(JobParameters params){task=executor.submit(()->{try{poll();}catch(Exception ignored){}finally{jobFinished(params,false);}});return true;}
    @Override public boolean onStopJob(JobParameters params){if(task!=null)task.cancel(true);return true;}
    @Override public void onDestroy(){executor.shutdownNow();super.onDestroy();}
    private String get(String path,String token)throws Exception{
        HttpURLConnection conn=(HttpURLConnection)new URL(API+path).openConnection();conn.setConnectTimeout(10000);conn.setReadTimeout(15000);conn.setInstanceFollowRedirects(false);conn.setRequestProperty("Authorization","Bearer "+token);
        try{if(conn.getResponseCode()!=200)throw new Exception("Consulta indisponível");try(java.io.InputStream in=conn.getInputStream();java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream()){byte[] buffer=new byte[8192];int size;while((size=in.read(buffer))!=-1){out.write(buffer,0,size);if(out.size()>2000000)throw new Exception("Resposta muito grande");}return new String(out.toByteArray(),StandardCharsets.UTF_8);}}finally{conn.disconnect();}
    }
    static long timestamp(String iso)throws Exception{SimpleDateFormat f=new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss",Locale.US);f.setTimeZone(TimeZone.getTimeZone("UTC"));long value=f.parse(iso.substring(0,19)).getTime();if(iso.length()>20&&iso.charAt(19)=='.'){String ms=iso.substring(20).split("[Z+-]")[0];value+=Integer.parseInt((ms+"000").substring(0,3));}if(iso.matches(".*[+-]\\d{2}:\\d{2}$")){String zone=iso.substring(iso.length()-6);int minutes=Integer.parseInt(zone.substring(1,3))*60+Integer.parseInt(zone.substring(4,6));value+=(zone.charAt(0)=='+'?-1:1)*minutes*60000L;}return value;}
    private boolean current(String token){SharedPreferences p=CommunityAlertsPlugin.prefs(this);return p.getBoolean("enabled",false)&&token.equals(p.getString("token",""))&&!Thread.currentThread().isInterrupted();}
    private void poll()throws Exception{
        SharedPreferences p=CommunityAlertsPlugin.prefs(this);String token=p.getString("token","");if(!current(token)||token.isEmpty())return;
        JSONArray updates=new JSONArray(get("/notifications",token));
        for(int i=0;i<updates.length()&&current(token);i++){JSONObject n=updates.getJSONObject(i);if(!n.isNull("readAt"))continue;long at;try{at=timestamp(n.getString("createdAt"));}catch(Exception e){continue;}CommunityAlertsPlugin.post(this,"update:"+n.getString("id"),n.getString("title"),n.optString("body"),false,at);}
        String lat=p.getString("lat",""),lng=p.getString("lng","");if(lat.isEmpty()||lng.isEmpty()||!current(token))return;
        JSONObject weather=new JSONObject(get("/weather?lat="+lat+"&lng="+lng,token));if(!weather.optBoolean("available")||!weather.optBoolean("regional")||weather.optBoolean("stale"))return;
        JSONArray alerts=weather.getJSONArray("alerts");for(int i=0;i<alerts.length()&&current(token);i++){JSONObject a=alerts.getJSONObject(i);if(timestamp(a.getString("endsAt"))<System.currentTimeMillis())continue;
            String key="weather:"+a.getString("id")+":"+a.getString("startsAt")+":"+a.getString("endsAt")+":"+a.getString("severity");
            CommunityAlertsPlugin.post(this,key,"INMET · "+a.getString("event"),a.getString("severity")+". "+a.optString("description")+" Abra o app para orientações e validade.",true,System.currentTimeMillis());
        }
    }
}
