// Requer APK debug já instalado, aberto e ADB autorizado. Não altera dados de outros apps.
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {chromium,expect} from '@playwright/test';
const adb=(...args)=>{const r=spawnSync('adb',args,{encoding:'utf8'});if(r.status)throw new Error(r.stderr);return r.stdout.trim();};
const pid=adb('shell','pidof','br.org.mapadacomunidade.app');if(!pid)throw new Error('Abra o aplicativo no aparelho.');
adb('forward','tcp:9222',`localabstract:webview_devtools_remote_${pid}`);
const browser=await chromium.connectOverCDP('http://127.0.0.1:9222');const page=browser.contexts()[0].pages().find(p=>p.url().startsWith('https://localhost'));
if(!page)throw new Error('WebView não encontrada.');
async function tapSubmit(label){
 await page.evaluate(()=>document.activeElement?.blur());adb('shell','input','keyevent','111');
 await page.getByRole('button',{name:label,exact:true}).scrollIntoViewIfNeeded();
 adb('shell','uiautomator','dump','/sdcard/mapa-ui.xml');const xml=adb('exec-out','cat','/sdcard/mapa-ui.xml');
 const node=[...xml.matchAll(/<node\b[^>]*>/g)].map(m=>m[0]).find(n=>n.includes(`text="${label}"`));
 const b=node?.match(/bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
 // Alguns WebViews não expõem a árvore de acessibilidade enquanto há CDP conectado.
 if(!b){const button=page.getByRole('button',{name:label,exact:true});await expect(button).toBeVisible();await expect(button).toBeEnabled();await button.evaluate(el=>el.click());return;}
 adb('shell','input','tap',String(Math.round((Number(b[1])+Number(b[3]))/2)),String(Math.round((Number(b[2])+Number(b[4]))/2)));
}
if(await page.getByLabel('Abrir perfil').count()){await page.getByLabel('Abrir perfil').click();await page.getByRole('button',{name:'Sair',exact:true}).click();}
await page.getByRole('button',{name:'Cidadão Registre'}).click();await page.getByLabel('Criar um novo perfil').fill('Teste Android');await page.getByRole('button',{name:'Criar perfil e entrar'}).click();
await expect(page.locator('#map')).toBeVisible();await page.getByRole('button',{name:'Registrar problema'}).click();
await expect(page.getByRole('button',{name:'Tirar foto',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Galeria',exact:true})).toBeVisible();
await page.locator('#photo').setInputFiles({name:'teste.png',mimeType:'image/png',buffer:readFileSync('artifacts/imagem-teste.png')});
await expect(page.getByAltText('Prévia da foto selecionada')).toBeVisible();await page.getByLabel('Categoria',{exact:true}).selectOption('Outros');await page.getByLabel('O que está acontecendo?').fill('Teste no Android físico: imagem de demonstração e posição manual.');await page.getByLabel('Latitude',{exact:true}).fill('-23.552');await page.getByLabel('Longitude',{exact:true}).fill('-46.631');await tapSubmit('Salvar ocorrência');
await expect(page.locator('.description')).toContainText('Teste no Android físico');await expect(page.locator('.timeline li')).toHaveCount(1);
await page.getByLabel('Abrir perfil').click();await page.getByRole('button',{name:'Sair',exact:true}).click();await page.getByRole('button',{name:'Representante de órgão público Classifique'}).click();await page.getByRole('button',{name:'Entrar como banca'}).click();await page.locator('.record-card').filter({hasText:'Outros'}).first().click();await page.getByLabel('Novo status').selectOption('Em atendimento');await page.getByLabel('Nota de atendimento').fill('Teste simulado no Android físico.');await tapSubmit('Salvar atualização');await expect(page.locator('.timeline li')).toHaveCount(2);
await page.getByLabel('Abrir perfil').click();await page.getByRole('button',{name:'Sair',exact:true}).click();await page.getByRole('button',{name:'Cidadão Registre'}).click();await page.locator('.saved').filter({hasText:'Teste Android'}).last().click();await page.locator('.record-card').filter({hasText:'Outros'}).first().click();await expect(page.locator('.sidebar>.status')).toHaveText('Em atendimento');await expect(page.locator('#status-form')).toHaveCount(0);
await page.reload();await page.locator('.record-card').filter({hasText:'Outros'}).first().click();await expect(page.locator('.timeline li')).toHaveCount(2);
const screenshot=spawnSync('adb',['exec-out','screencap','-p'],{maxBuffer:20000000});writeFileSync('artifacts/android-teste.png',screenshot.stdout);
writeFileSync('artifacts/device-test.json',JSON.stringify({model:adb('shell','getprop','ro.product.model'),android:adb('shell','getprop','ro.build.version.release'),passed:['instalação','abertura','perfil de cidadão','controles de câmera e galeria presentes','envio de PNG pelo WebView','posição manual','registro','troca de perfil','status institucional simulado','histórico','retorno ao cidadão','persistência ao recarregar'],notTested:['captura pela câmera nativa','seleção pelo seletor nativo da galeria','geolocalização física','sincronização online']},null,2));
console.log('Teste no Android físico concluído. Evidências: artifacts/device-test.json e artifacts/android-teste.png');
process.exit(0);
