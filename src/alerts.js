import {Capacitor,registerPlugin} from '@capacitor/core';
import {data,online,getSession} from './data.js';
import {esc,date,modal} from './ui.js';
const native=Capacitor.isNativePlatform(),bridge=registerPlugin('CommunityAlerts');
let location=null,weatherTimer=null,checking=false,ctx,audio;
const key=()=>`mapa-alerts-v4:${getSession()?.id||'none'}`;
export const alertsEnabled=()=>localStorage.getItem(key())==='true';
export function initAlerts(context){ctx=context;}
export async function syncAlerts(profile=getSession(),position){
 if(position)location=position;clearInterval(weatherTimer);
 if(native)await bridge.configure({enabled:online&&Boolean(profile)&&alertsEnabled(),profileId:profile?.id||'',token:profile?.token||'',lat:location?.[0],lng:location?.[1]}).catch(()=>{});
 if(profile&&alertsEnabled()){weatherTimer=setInterval(()=>{if(!document.hidden)checkWeather();},60000);checkWeather();}
}
export function alertsOptions(){return `<div class="notification-options"><label class="check-label"><input type="checkbox" id="enable-device-alerts" ${alertsEnabled()?'checked':''}> Notificações neste aparelho e avisos do INMET</label><p>${native?'Com o app fechado, o Android faz consultas periódicas a partir de 15 minutos; bateria, rede e configurações podem atrasar a entrega.':'No navegador, os avisos são consultados enquanto o app está aberto.'} A região usa a última localização autorizada. Som e vibração dependem das permissões e configurações do aparelho. Este app não usa o canal especial da Defesa Civil.</p>${native?'<button class="text-button" id="alert-settings">Configurar som e vibração no Android</button>':''}</div>`;}
export function bindAlertsOptions(dialog){
 dialog.querySelector('#alert-settings')?.addEventListener('click',()=>bridge.settings().catch(e=>ctx.notify(e.message)));
 const input=dialog.querySelector('#enable-device-alerts');input?.addEventListener('change',async()=>{
  try{if(input.checked){if(native){const r=await bridge.permission();if(!r.granted)throw new Error('Ative a permissão de notificações nas configurações do aparelho.');}else if('Notification'in window&&Notification.permission!=='granted'){if(await Notification.requestPermission()!=='granted')throw new Error('Permissão de notificações não concedida. As atualizações continuam disponíveis no sino.');}
    try{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();}catch{}
    if(!location){try{const p=await ctx.location();location=[p.coords.latitude,p.coords.longitude];}catch{ctx.notify('Sem localização, os avisos regionais ficam suspensos. As atualizações de ocorrências continuam ativas.');}}
   }
   localStorage.setItem(key(),String(input.checked));await syncAlerts();ctx.notify(input.checked?'Notificações ativadas neste aparelho.':'Notificações deste aparelho desativadas.');
  }catch(e){input.checked=false;localStorage.setItem(key(),'false');await syncAlerts();ctx.notify(e.message);}
 });
}
async function systemNotification(key,title,body,urgent=false,createdAt=Date.now()){
 if(native)return bridge.show({key,title,body,urgent,createdAt}).catch(()=>{});
 if('Notification'in window&&Notification.permission==='granted'){const r=await navigator.serviceWorker?.getRegistration();if(r)await r.showNotification(title,{body,tag:key,requireInteraction:urgent,...(urgent?{vibrate:[500,200,500]}:{})});else new Notification(title,{body,tag:key});}
}
export async function notifyUpdates(items){
 if(!alertsEnabled())return;const session=getSession();if(!session)return;
 const seenKey=key()+':seen',seen=JSON.parse(localStorage.getItem(seenKey)||'[]'),first=!localStorage.getItem(seenKey);const ids=new Set(seen);
 for(const n of items){if(getSession()?.id!==session.id)return;if(!ids.has(n.id)&&!n.readAt&&!first)await systemNotification('update:'+n.id,n.title,n.body,false,new Date(n.createdAt).getTime());ids.add(n.id);}
 localStorage.setItem(seenKey,JSON.stringify([...ids].slice(-500)));
}
export const weatherKey=a=>`weather:${a.id}:${a.startsAt}:${a.endsAt}:${a.severity}`;
export async function checkWeather(){
 if(checking||!online||!alertsEnabled()||!location||!getSession())return;checking=true;const own=getSession().id;
 try{const r=await data.call(`/weather?lat=${location[0]}&lng=${location[1]}`);if(getSession()?.id!==own||!alertsEnabled()||!r.available||r.stale||!r.regional)return;
  const seenKey=key()+':weather',seen=new Set(JSON.parse(localStorage.getItem(seenKey)||'[]')),fresh=r.alerts.filter(a=>new Date(a.endsAt)>new Date()&&!seen.has(weatherKey(a)));
  if(!fresh.length||document.querySelector('dialog[open]'))return;
  for(const a of fresh)await systemNotification(weatherKey(a),'INMET · '+a.event,a.severity+'. '+a.description,true);
  if(document.hidden)return;
  const d=modal('Aviso meteorológico na sua região',`<p class="alert-source">Fonte oficial: INMET</p>${fresh.map(a=>`<article><h3>${esc(a.event)} · ${esc(a.severity)}</h3><p>${esc(a.description)}</p><p>De ${date(a.startsAt)} até ${date(a.endsAt)}</p>${a.instructions.map(i=>`<p>${esc(i)}</p>`).join('')}<a href="${esc(a.url)}" target="_blank" rel="noopener">Consultar fonte oficial</a></article>`).join('')}<button id="ack-weather" class="button primary wide">Li o aviso</button><p class="muted">Aplicativo da comunidade. Não substitui os alertas da Defesa Civil.</p>`);d.classList.add('alert-dialog');
  navigator.vibrate?.([500,200,500,200,800]);if(audio?.state==='running'){for(let i=0;i<3;i++){const oscillator=audio.createOscillator(),gain=audio.createGain();oscillator.type='sine';oscillator.frequency.value=880;gain.gain.value=.15;oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(audio.currentTime+i*.65);oscillator.stop(audio.currentTime+i*.65+.35);}}
  const acknowledge=()=>{for(const a of fresh)seen.add(weatherKey(a));localStorage.setItem(seenKey,JSON.stringify([...seen].slice(-200)));};d.querySelector('#ack-weather').onclick=()=>d.close();d.addEventListener('close',acknowledge,{once:true});
 }catch{}finally{checking=false;}
}
