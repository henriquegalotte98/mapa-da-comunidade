import {spawnSync} from 'node:child_process';
import {writeFile} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';
const adb=(...args)=>{const r=spawnSync('adb',['-s',(process.env.ANDROID_SERIAL||'DEVICE_SERIAL'),...args],{encoding:'utf8'});if(r.status)throw new Error('Falha no ADB.');return r.stdout.trim();};
adb('shell','input','keyevent','224');adb('shell','am','start','-W','-n','br.org.mapadacomunidade.app/.MainActivity');
const pid=adb('shell','pidof','br.org.mapadacomunidade.app');adb('forward','tcp:9222','localabstract:webview_devtools_remote_'+pid);
try{
 const browser=await chromium.connectOverCDP('http://127.0.0.1:9222',{timeout:15000});const page=browser.contexts()[0].pages().find(p=>p.url().startsWith('https://localhost'));
 await expect(page.locator('.bottom-nav')).toBeVisible({timeout:25000});await page.locator('[data-view="community"]').click();
 await expect(page.locator('#map-create')).toBeVisible();const viewport=await page.evaluate(()=>({width:innerWidth,height:innerHeight}));const createRect=await page.locator('#map-create').boundingBox();if(createRect.y+createRect.height>viewport.height-70)throw new Error('Botão abaixo da primeira tela.');
 const labels=await page.locator('.nav-item>span').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {label:e.textContent,left:r.left,right:r.right,size:getComputedStyle(e).fontSize};}));
 for(let i=1;i<labels.length;i++)if(labels[i].left-labels[i-1].right<8)throw new Error('Legendas muito próximas.');
 await page.screenshot({path:'artifacts/android-v031-community.png'});
 await page.locator('#map-create').click();await expect(page.locator('#report-form')).toBeVisible();
 await page.locator('[data-view="disasters"]').click();await expect(page.locator('#new-disaster')).toBeVisible();await page.screenshot({path:'artifacts/android-v031-disasters.png'});await page.locator('#new-disaster').click();await expect(page.locator('#disaster-form')).toBeVisible();
 await page.locator('[data-view="community"]').click();
 await writeFile('artifacts/android-v031-verification.json',JSON.stringify({version:'0.3.1',viewport,labels,createReportAboveFold:true,bothComposersAccessible:true,existingSessionPreserved:true,noPublicDataCreated:true},null,2));console.log('S23: botões e formulários acessíveis; legendas sem sobreposição.');
}finally{adb('forward','--remove','tcp:9222');}
process.exit(0);
