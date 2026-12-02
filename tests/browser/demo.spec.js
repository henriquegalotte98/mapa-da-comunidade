import {test,expect} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const logout=async page=>{await page.getByLabel('Abrir perfil').click();await page.getByRole('button',{name:'Sair',exact:true}).click();};
const demoConfig=(await readFile('public/config.js','utf8')).replace(/apiBase:\s*(['"]).*?\1/,"apiBase: ''");
test.beforeEach(async({page})=>{await page.route('**/config.js',route=>route.fulfill({contentType:'application/javascript',body:demoConfig}));});
test('demo: perfis, imagem, posição manual, pino, representante e persistência',async({page,context},info)=>{
 await context.grantPermissions(['geolocation']);await context.setGeolocation({latitude:-22.9068,longitude:-43.1729});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/app.html');await expect(page.locator('.mode')).toContainText('Demonstração local');
 await page.getByRole('button',{name:'Cidadão Registre'}).click();await page.getByLabel('Criar um novo perfil').fill('Ana');await page.getByRole('button',{name:'Criar perfil e entrar'}).click();
 await expect(page.getByRole('button',{name:'Registrar problema'})).toBeVisible();
 await expect(page.locator('#region-title')).toHaveText('Sua região · localização do dispositivo');await expect(page.locator('.record-card')).toHaveCount(0);
 const first=await page.evaluate(()=>JSON.parse(localStorage.getItem('mapa-session:demo')).id);
 await logout(page);await page.getByRole('button',{name:'Cidadão Registre'}).click();await page.getByLabel('Criar um novo perfil').fill('Ana');await page.getByRole('button',{name:'Criar perfil e entrar'}).click();
 await expect(page.getByRole('button',{name:'Registrar problema'})).toBeVisible();
 const second=await page.evaluate(()=>JSON.parse(localStorage.getItem('mapa-session:demo')).id);expect(first).not.toBe(second);
 await logout(page);await page.getByRole('button',{name:'Cidadão Registre'}).click();await page.locator(`.saved[data-id="${first}"]`).click();
 await expect(page.locator('#region-title')).toHaveText('Sua região · localização do dispositivo');
 await page.getByRole('button',{name:'Registrar problema'}).click();
 await expect.poll(async()=>Number(await page.getByLabel('Latitude',{exact:true}).inputValue())).toBeCloseTo(-22.9068,3);await expect.poll(async()=>Number(await page.getByLabel('Longitude',{exact:true}).inputValue())).toBeCloseTo(-43.1729,3);
 // Imagem PNG válida, gerada para a demonstração e entregue também como arquivo de teste.
 const png=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=640;c.height=360;const x=c.getContext('2d');x.fillStyle='#dceadf';x.fillRect(0,0,640,360);x.fillStyle='#86b8bb';x.fillRect(0,180,640,180);x.fillStyle='#153f35';x.font='26px sans-serif';x.fillText('Imagem de teste · demonstração',40,100);return c.toDataURL('image/png').split(',')[1];});
 await mkdir('artifacts',{recursive:true});await writeFile('artifacts/imagem-teste.png',Buffer.from(png,'base64'));
 await page.locator('#photo').setInputFiles({name:'teste.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
 await expect(page.getByAltText('Prévia da foto selecionada')).toBeVisible();
 await page.getByLabel('Categoria',{exact:true}).selectOption('Alagamento');await page.getByLabel('O que está acontecendo?').fill('Água acumulada na esquina. Teste manual.');
 await page.getByLabel('Latitude',{exact:true}).fill('-23.55123');await page.getByLabel('Longitude',{exact:true}).fill('-46.63456');
 await page.getByRole('button',{name:'Salvar ocorrência',exact:true}).click();await expect(page.locator('.description')).toHaveText('Água acumulada na esquina. Teste manual.');await expect(page.locator('.timeline li')).toHaveCount(1);
 await page.getByRole('button',{name:'Todas as ocorrências'}).click();await expect(page.locator('.leaflet-marker-icon[title="Alagamento · Registrado"]')).toHaveCount(0);
 await logout(page);await page.getByRole('button',{name:'Representante de órgão público Classifique'}).click();await page.getByRole('button',{name:'Entrar como banca'}).click();
 await page.locator('.record-card').filter({hasText:'Alagamento'}).click();await page.locator('#moderation-note').fill('Classificação verificada pela banca.');await page.locator('#moderate-report').getByRole('button').click();await page.getByLabel('Novo status').selectOption('Encaminhado');await expect(page.getByLabel('Órgão de destino')).toBeVisible();await page.getByLabel('Órgão de destino').fill('Defesa Civil');await page.getByLabel('Nota de atendimento').fill('Equipe a caminho');await page.getByRole('button',{name:'Salvar atualização'}).click();
 await expect(page.locator('.timeline li')).toHaveCount(2);await expect(page.locator('.timeline').getByText('Banca · órgão público · simulado',{exact:false})).toBeVisible();
 await expect(page.locator('.pin-forwarded')).toHaveCount(1);
 await logout(page);await page.getByRole('button',{name:'Cidadão Registre'}).click();await page.locator(`.saved[data-id="${first}"]`).click();await page.locator('.record-card').filter({hasText:'Alagamento'}).click();await expect(page.locator('.sidebar>.status')).toHaveText('Encaminhado');await expect(page.locator('#status-form')).toHaveCount(0);
 await page.reload();await page.locator('.record-card').filter({hasText:'Alagamento'}).click();await expect(page.locator('.timeline li')).toHaveCount(2);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();expect(errors).toEqual([]);
 await page.screenshot({path:`artifacts/demo-${info.project.name}.png`,fullPage:true});
});
test('localização negada mantém mapa vazio e permite registro manual',async({page})=>{
 await page.addInitScript(()=>{navigator.geolocation.getCurrentPosition=(_success,error)=>error({code:1,message:'Permissão negada'});});
 await page.goto('/app.html');await page.getByRole('button',{name:'Cidadão Registre'}).click();await page.getByLabel('Criar um novo perfil').fill('Manual');await page.getByRole('button',{name:'Criar perfil e entrar'}).click();
 await expect(page.locator('#region-title')).toHaveText('Escolha uma região no mapa');await expect(page.locator('.record-card')).toHaveCount(0);
 await page.getByRole('button',{name:'Registrar problema'}).click();await page.getByLabel('Latitude',{exact:true}).fill('-23.5');await page.getByLabel('Longitude',{exact:true}).fill('-46.6');await expect(page.getByRole('button',{name:'Salvar ocorrência',exact:true})).toBeEnabled();
});
test('landing: acesso ao app, download e layout',async({page},info)=>{
 await page.goto('/');await expect(page).toHaveTitle(/Codezilla/);await expect.poll(()=>page.locator('.event-banner').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);if(info.project.name==='mobile'){await page.getByRole('button',{name:'Abrir menu',exact:true}).click();await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded','true');await page.keyboard.press('Escape');await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded','false');}

 await page.goto('/');await expect(page.getByRole('link',{name:'Testar no navegador'})).toHaveAttribute('href','/app.html');await expect(page.getByRole('link',{name:'Baixar APK para Android'})).toHaveAttribute('href','/downloads/mapa-da-comunidade.apk');
 let localApk;try{localApk=await readFile('public/downloads/mapa-da-comunidade.apk');}catch{}if(localApk){const downloaded=await page.request.get('/downloads/mapa-da-comunidade.apk');expect(downloaded.status()).toBe(200);const hash=b=>createHash('sha256').update(b).digest('hex');expect(hash(await downloaded.body())).toBe(hash(localApk));}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await page.screenshot({path:`artifacts/landing-${info.project.name}.png`,fullPage:true});
});
