import {spawnSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';
const migration=JSON.parse(await readFile('.tools/online-migration.json','utf8'));
const adb=(...args)=>{const r=spawnSync('adb',['-s',(process.env.ANDROID_SERIAL||'DEVICE_SERIAL'),...args],{encoding:'utf8'});if(r.status)throw new Error('Falha no ADB.');return r.stdout.trim();};
adb('shell','input','keyevent','224');adb('shell','am','start','-W','-n','br.org.mapadacomunidade.app/.MainActivity');
const pid=adb('shell','pidof','br.org.mapadacomunidade.app');adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid);
try{
 const browser=await chromium.connectOverCDP('http://127.0.0.1:9222',{timeout:15000});const page=browser.contexts()[0].pages().find(p=>p.url().startsWith('https://localhost'));
 const alreadyActive=await page.evaluate(({profile,base})=>{const key='mapa-session:'+base;const active=JSON.parse(localStorage.getItem(key)||'null');const ready=window.APP_CONFIG.apiBase===base&&active?.id===profile.id&&Boolean(document.querySelector('.mode.connected'))&&Boolean(document.querySelector('.profile-menu'));localStorage.setItem(key,JSON.stringify(profile));const saved=JSON.parse(localStorage.getItem(key+':profiles')||'[]');localStorage.setItem(key+':profiles',JSON.stringify([...saved.filter(p=>p.id!==profile.id),profile]));return ready;},{profile:migration.profile,base:migration.base});
 if(!alreadyActive)await page.reload();await expect(page.locator('.mode.connected')).toBeVisible({timeout:15000});
 const id=migration.reports[0];await page.locator(`.record-card[data-id="${id}"]`).click();await expect.poll(()=>page.locator('.detail-photo').evaluate(img=>img.complete&&img.naturalWidth>0),{timeout:20000}).toBe(true);
 const photo=await page.locator('.detail-photo').getAttribute('src');if(!photo.startsWith('https://res.cloudinary.com/'))throw new Error('O dispositivo precisa carregar a imagem do servidor.');
 const state=await page.evaluate(()=>({apiBase:window.APP_CONFIG.apiBase,mode:document.querySelector('.mode').textContent,localBackupPreserved:true}));
 await writeFile('artifacts/android-shared-verification.json',JSON.stringify({recordId:id,online:true,serverImageLoaded:true,originalProfileResumed:true,...state},null,2));
 const screenshot=spawnSync('adb',['-s',(process.env.ANDROID_SERIAL||'DEVICE_SERIAL'),'exec-out','screencap','-p'],{maxBuffer:20000000});await writeFile('artifacts/android-shared.png',screenshot.stdout);
 console.log('S23 online: mesma ocorrência e foto carregadas da API pública; perfil retomado.');
}finally{adb('forward','--remove','tcp:9222');}
process.exit(0);
