import test from 'node:test';
import assert from 'node:assert/strict';
import {privatePath,secretContent,checkPublicFiles} from '../scripts/check-public-files.js';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
test('publicação exclui segredos, backups, builds e chaves sem bloquear os fontes',()=>{
 for(const p of ['.env','.env.production','.tools/backup.json','.vercel/project.json','public/downloads/app.apk','android/app/build/file.bin','android/local.properties','key.keystore','android/app/google-services.json'])assert.equal(privatePath(p),true,p);
 for(const p of ['.env.example','src/app.js','docs/assets/capa.svg','android/gradle/wrapper/gradle-wrapper.jar','android/app/src/main/AndroidManifest.xml','scripts/repo-sync.js'])assert.equal(privatePath(p),false,p);
 assert.equal(secretContent('token='+('ghp_'+'x'.repeat(30))),true);assert.equal(secretContent('senha=valor-privado-para-teste',['valor-privado-para-teste']),true);assert.equal(secretContent('DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE'),false);assert.equal(secretContent('const password = "test-password-123"'),false);
});
test('verificação lê o conteúdo staged e o commit, sem confiar na cópia de trabalho',()=>{
 const original=process.cwd(),folder=mkdtempSync(join(tmpdir(),'mapa-public-check-'));const git=(...args)=>{const r=spawnSync('git',args,{cwd:folder,encoding:'utf8',windowsHide:true});assert.equal(r.status,0,r.stderr);};
 try{process.chdir(folder);git('init','-b','main');git('config','user.name','Teste isolado');git('config','user.email','test@example.invalid');writeFileSync('source.js','export const status = "ok";\n');git('add','source.js');assert.equal(checkPublicFiles('--staged'),1);git('-c','core.hooksPath=/dev/null','commit','-m','base de teste');
  writeFileSync('source.js','const token = "'+('ghp_'+'a'.repeat(35))+'";\n');git('add','source.js');writeFileSync('source.js','export const status = "ok";\n');assert.throws(()=>checkPublicFiles('--staged'),/possível credencial/);assert.equal(checkPublicFiles('--tracked'),1);
 }finally{process.chdir(original);}
});
