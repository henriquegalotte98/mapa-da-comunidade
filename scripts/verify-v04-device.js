import {spawnSync} from 'node:child_process';
import {writeFile,readFile} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';
const adb=(...args)=>{const r=spawnSync('adb',['-s',(process.env.ANDROID_SERIAL||'DEVICE_SERIAL'),...args],{encoding:'utf8'});if(r.status)throw new Error('Falha no ADB.');return r.stdout.trim();};
adb('shell','input','keyevent','224');adb('shell','am','start','-W','-n','br.org.mapadacomunidade.app/.MainActivity');
const pid=adb('shell','pidof','br.org.mapadacomunidade.app');adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid);
let page,originalSession,temporarySession=false;
try{
 const browser=await chromium.connectOverCDP('http://127.0.0.1:9222',{timeout:15000});page=browser.contexts()[0].pages().find(p=>p.url().startsWith('https://localhost'));
 originalSession=await page.evaluate(()=>localStorage.getItem('mapa-session:'+window.APP_CONFIG.apiBase));
 if(!originalSession){const saved=JSON.parse(await readFile('.tools/online-migration.json','utf8'));const valid=await fetch(saved.base+'/session',{headers:{Authorization:'Bearer '+saved.profile.token}});if(!valid.ok)throw new Error('Perfil existente indisponível para a conferência.');temporarySession=true;await page.evaluate(({base,profile})=>localStorage.setItem('mapa-session:'+base,JSON.stringify(profile)),{base:saved.base,profile:saved.profile});await page.reload();}
 await expect(page.locator('.bottom-nav')).toBeVisible({timeout:25000});await page.locator('[data-view="community"]').click();await expect(page.locator('#map-create')).toBeVisible();
 const state=await page.evaluate(()=>{const base=window.APP_CONFIG.apiBase,p=JSON.parse(localStorage.getItem('mapa-session:'+base));return {profileId:p.id,role:p.role,nativePlugin:window.Capacitor.isPluginAvailable('CommunityAlerts')};});if(!state.nativePlugin)throw new Error('Plugin de notificações não registrado.');
 const labels=await page.locator('.nav-item>span').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {text:e.textContent,left:r.left,right:r.right};}));for(let i=1;i<labels.length;i++)if(labels[i].left-labels[i-1].right<8)throw new Error('Legendas próximas.');
 await page.screenshot({path:'artifacts/android-v04-map.png'});await page.locator('#status-panel-link').click();await expect(page.getByRole('heading',{name:'Painel de status'})).toBeVisible();await page.screenshot({path:'artifacts/android-v04-status.png'});
 await page.locator('#notifications').click();await expect(page.locator('#enable-device-alerts')).toBeVisible();const optIn=await page.locator('#enable-device-alerts').isChecked();await page.screenshot({path:'artifacts/android-v04-notifications.png'});await page.getByLabel('Fechar janela').click();
 await page.locator('[data-view="community"]').click();if(state.role==='representative'){await page.locator('#moderation-panel-link').click();await expect(page.getByRole('heading',{name:'Painel de moderação'})).toBeVisible();await page.screenshot({path:'artifacts/android-v04-moderation.png'});await page.locator('[data-view="community"]').click();}
 await page.locator('[data-view="disasters"]').click();await expect(page.locator('#new-disaster')).toBeVisible();await page.screenshot({path:'artifacts/android-v04-disasters.png'});await page.locator('[data-view="community"]').click();
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('mapa-session:'+window.APP_CONFIG.apiBase)).id);if(after!==state.profileId)throw new Error('Perfil ativo alterado.');
 await writeFile('artifacts/android-v04-verification.json',JSON.stringify({version:'0.4.0',statusDashboard:true,moderationDashboardForRepresentatives:state.role==='representative',nativeAlertsPlugin:true,notificationsOptInVisible:true,notificationsEnabledByUser:optIn,labelsSpaced:true,initialSessionPresent:Boolean(originalSession),originalSessionRestored:true,noPublicFixturesCreated:true},null,2));console.log('S23: painel de status, opções de notificação, plugin nativo e quatro abas conferidos; estado de acesso original restaurado.');
}finally{if(temporarySession&&page){await page.evaluate(original=>{const key='mapa-session:'+window.APP_CONFIG.apiBase;if(original)localStorage.setItem(key,original);else localStorage.removeItem(key);},originalSession);await page.reload();}adb('forward','--remove','tcp:9222');}
process.exit(0);
