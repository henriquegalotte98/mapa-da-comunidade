import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const child=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4173','--strictPort'],{stdio:'ignore',windowsHide:true});
const base='http://127.0.0.1:4173';
try{
 let ready=false;for(let i=0;i<50;i++){try{ready=(await fetch(base)).ok;if(ready)break;}catch{}await new Promise(r=>setTimeout(r,100));}assert.ok(ready,'Servidor de produção local indisponível.');
 const landing=await fetch(base),html=await landing.text();assert.equal(landing.status,200);assert.match(html,/Testar no navegador/);assert.match(html,/Baixar APK para Android/);
 const app=await fetch(base+'/app.html');assert.equal(app.status,200);assert.match(await app.text(),/assets\/app-/);
 const config=await fetch(base+'/config.js');const configText=await config.text();assert.match(configText,/apiBase:/);const configuredApi=configText.match(/apiBase:\s*['"]([^'"]*)['"]/)?.[1];
 const download=await fetch(base+'/downloads/mapa-da-comunidade.apk');assert.equal(download.status,200);const downloaded=Buffer.from(await download.arrayBuffer()),apk=await readFile('artifacts/mapa-da-comunidade-debug.apk'),hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(hash(downloaded),hash(apk));
 const report={productionBuild:true,landing:200,app:200,download:200,apkBytes:apk.length,apkSHA256:hash(apk),mode:configuredApi?'online':'demonstração local'};await writeFile('artifacts/smoke-web.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
}finally{child.kill();}
