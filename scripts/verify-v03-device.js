import {spawnSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';
const adb=(...args)=>{const r=spawnSync('adb',['-s',(process.env.ANDROID_SERIAL||'DEVICE_SERIAL'),...args],{encoding:'utf8'});if(r.status)throw new Error('Falha no ADB.');return r.stdout.trim();};
adb('shell','input','keyevent','224');adb('shell','am','start','-W','-n','br.org.mapadacomunidade.app/.MainActivity');
const pid=adb('shell','pidof','br.org.mapadacomunidade.app');adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid);
try{
 const browser=await chromium.connectOverCDP('http://127.0.0.1:9222',{timeout:15000});let page=browser.contexts()[0].pages().find(p=>p.url().startsWith('https://localhost'));
 await page.waitForFunction(()=>document.querySelector('#app')?.children.length,null,{timeout:25000});
 if(!await page.locator('.profile-menu').count()){
  const saved=JSON.parse(await readFile('.tools/online-migration.json','utf8'));const check=await fetch(saved.base+'/session',{headers:{Authorization:'Bearer '+saved.profile.token}});if(!check.ok)throw new Error('Retome um perfil no aparelho para concluir a inspeção visual.');
  await page.evaluate(({profile,base})=>{localStorage.setItem('mapa-session:'+base,JSON.stringify(profile));},{profile:saved.profile,base:saved.base});
  await page.reload();
 }
 await expect(page.getByRole('navigation',{name:'Navegação principal'}).getByRole('button')).toHaveCount(4);await expect(page.locator('.mode.connected')).toBeVisible();
 const colors=await page.locator('.map-legend i').evaluateAll(elements=>elements.map(e=>getComputedStyle(e).backgroundColor));if(new Set(colors).size!==6)throw new Error('A legenda precisa de seis cores distintas.');
 await page.getByRole('button',{name:'Calamidades',exact:true}).click();await expect(page.getByRole('heading',{name:'Solidariedade perto de você'})).toBeVisible();await page.screenshot({path:'artifacts/android-disasters-v03.png',fullPage:true});
 await page.getByRole('button',{name:'Conversas',exact:true}).click();await expect(page.getByRole('heading',{name:'Conversas',exact:true})).toBeVisible();await expect(page.locator('.inbox-layout')).toBeVisible();
 await page.getByRole('button',{name:'Clima',exact:true}).click();await expect(page.getByText('Fonte: INMET',{exact:true})).toBeVisible({timeout:20000});await expect(page.locator('#weather-region')).not.toHaveText('Consultando região…');await page.screenshot({path:'artifacts/android-climate-v03.png',fullPage:true});
 await page.getByRole('button',{name:'Comunidade',exact:true}).click();await expect(page.locator('#map')).toBeVisible();const recordCount=await page.locator('.record-card').count();
 await writeFile('artifacts/android-v03-verification.json',JSON.stringify({version:'0.3.0',fourBottomTabs:true,sixStatusColors:true,disastersView:true,inboxView:true,inmetView:true,sharedReportsVisible:recordCount,existingSessionPreserved:true,noTestDataCreated:true},null,2));
 const screenshot=spawnSync('adb',['-s',(process.env.ANDROID_SERIAL||'DEVICE_SERIAL'),'exec-out','screencap','-p'],{maxBuffer:20000000});await writeFile('artifacts/android-v03-final.png',screenshot.stdout);console.log('S23: quatro abas, seis cores de status, rede de apoio, inbox e INMET conferidos.');
}finally{adb('forward','--remove','tcp:9222');}
process.exit(0);
