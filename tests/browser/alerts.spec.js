import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const base='http://127.0.0.1:3002/api',config=(await readFile('public/config.js','utf8')).replace(/apiBase:\s*(['"]).*?\1/,`apiBase: '${base}'`);
test('aviso regional oficial abre popup vermelho e não repete depois da leitura',async({page,context,request})=>{
 const profile=await(await request.post(base+'/profiles',{data:{name:'Consulta de avisos isolada'}})).json();
 await context.grantPermissions(['geolocation','notifications']);await context.setGeolocation({latitude:-23.5,longitude:-46.6});
 await page.route('**/config.js',r=>r.fulfill({contentType:'application/javascript',body:config}));await page.addInitScript(({base,profile})=>{localStorage.setItem('mapa-session:'+base,JSON.stringify(profile));localStorage.setItem('mapa-alerts-v4:'+profile.id,'true');},{base,profile});
 let stale=false;const alert={id:'test-isolated-official',event:'Chuva intensa (teste isolado)',severity:'Perigo',startsAt:new Date(Date.now()-60000).toISOString(),endsAt:new Date(Date.now()+3600000).toISOString(),description:'Aviso fictício apenas no navegador automatizado.',instructions:['Orientação de teste'],source:'INMET',url:'https://avisos.inmet.gov.br/'};
 await page.route('**/api/weather?*',r=>r.fulfill({contentType:'application/json',body:JSON.stringify({available:!stale,stale,regional:true,alerts:[alert],source:'INMET'})}));
 await page.clock.install();await page.goto('/app.html');await expect(page.locator('.alert-dialog')).toBeVisible();await expect(page.locator('.alert-dialog')).toContainText('Fonte oficial: INMET');await expect(page.locator('.alert-dialog')).toContainText('Não substitui os alertas da Defesa Civil.');await page.locator('#ack-weather').click();await expect(page.locator('.alert-dialog')).toHaveCount(0);
 await page.clock.fastForward(61000);await expect(page.locator('.alert-dialog')).toHaveCount(0);
 await page.screenshot({path:'artifacts/alert-acknowledged.png'});
 // Um aviso em cache, com falha na fonte, não deve disparar emergência.
 stale=true;await page.evaluate(id=>localStorage.removeItem('mapa-alerts-v4:'+id+':weather'),profile.id);await page.clock.fastForward(61000);await expect(page.locator('.alert-dialog')).toHaveCount(0);
});
