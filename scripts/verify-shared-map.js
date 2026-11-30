// Acesso independente ao mapa publicado, sem criar perfis de teste persistentes.
import {readFile,writeFile} from 'node:fs/promises';
import {chromium,expect} from '@playwright/test';
const migration=JSON.parse(await readFile('.tools/online-migration.json','utf8'));
const origin=new URL(migration.base).origin;
const access=await readFile('.tools/institution-access.txt','utf8');
const browser=await chromium.launch({channel:process.env.PW_CHANNEL||'chrome',headless:true});let institution;
try{
 const citizenContext=await browser.newContext({viewport:{width:1440,height:960},permissions:['geolocation'],geolocation:{latitude:-23.55,longitude:-46.63}});
 await citizenContext.addInitScript(({profile,base})=>{localStorage.setItem('mapa-session:'+base,JSON.stringify(profile));localStorage.setItem('mapa-session:'+base+':profiles',JSON.stringify([profile]));},{profile:migration.profile,base:migration.base});
 const citizen=await citizenContext.newPage();await citizen.goto(origin+'/app.html');await expect(citizen.locator('.mode.connected')).toBeVisible();await expect(citizen.getByLabel('Abrir perfil')).toBeVisible();
 const id=migration.reports[0];await citizen.locator(`.record-card[data-id="${id}"]`).click();await expect(citizen.locator('.detail-photo')).toBeVisible();await expect(citizen.locator('#status-form')).toHaveCount(0);
 const citizenPhoto=await citizen.locator('.detail-photo').getAttribute('src');await expect.poll(()=>citizen.locator('.detail-photo').evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
 await citizen.screenshot({path:'artifacts/shared-map-citizen.png',fullPage:true});
 const context=await browser.newContext({viewport:{width:412,height:915},permissions:['geolocation'],geolocation:{latitude:-23.55,longitude:-46.63}});
 const page=await context.newPage();await page.goto(origin+'/app.html');await page.getByRole('button',{name:'Representante de órgão público Classifique'}).click();await page.getByLabel('Identificação institucional').fill(access.match(/^Login: (.+)$/m)[1]);await page.getByLabel('Senha',{exact:true}).fill(access.match(/^Senha: (.+)$/m)[1]);await page.getByRole('button',{name:'Entrar como representante',exact:true}).click();
 await expect(page.locator('.mode.connected')).toBeVisible();institution=await page.evaluate(base=>JSON.parse(localStorage.getItem('mapa-session:'+base)),migration.base);
 await page.locator(`.record-card[data-id="${id}"]`).click();await expect(page.locator('#status-form')).toBeVisible();await expect(page.locator('.detail-photo')).toHaveAttribute('src',citizenPhoto);await expect.poll(()=>page.locator('.detail-photo').evaluate(el=>el.complete&&el.naturalWidth>0)).toBe(true);
 await page.screenshot({path:'artifacts/shared-map-independent.png',fullPage:true});
 const unauthenticated=await fetch(migration.base+'/reports');if(unauthenticated.status!==401)throw new Error('Mapa deve exigir uma sessão válida.');
 const downloaded=await fetch(origin+'/downloads/mapa-da-comunidade.apk');if(downloaded.status!==200)throw new Error('Download indisponível.');
 await writeFile('artifacts/shared-clients-verification.json',JSON.stringify({origin,recordId:id,citizenBrowser:true,independentInstitutionBrowser:true,samePhoto:true,photoLoadedInBoth:true,citizenCannotEditStatus:true,institutionHasStatusForm:true,noTestProfilesCreated:true},null,2));
 console.log('Dois acessos independentes confirmaram o mesmo pino e a mesma foto publicada.');
}finally{if(institution)await fetch(migration.base+'/session',{method:'DELETE',headers:{Authorization:'Bearer '+institution.token}}).catch(()=>{});await browser.close();}
