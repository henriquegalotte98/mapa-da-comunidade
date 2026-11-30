import test from 'node:test';
import assert from 'node:assert/strict';
import {privatePath,secretContent} from '../scripts/check-public-files.js';
test('publicação exclui segredos, backups, builds e chaves sem bloquear os fontes',()=>{
 for(const p of ['.env','.env.production','.tools/backup.json','.vercel/project.json','public/downloads/app.apk','android/app/build/file.bin','android/local.properties','key.keystore','android/app/google-services.json'])assert.equal(privatePath(p),true,p);
 for(const p of ['.env.example','src/app.js','docs/assets/capa.svg','android/gradle/wrapper/gradle-wrapper.jar','android/app/src/main/AndroidManifest.xml','scripts/repo-sync.js'])assert.equal(privatePath(p),false,p);
 assert.equal(secretContent('token='+('ghp_'+'x'.repeat(30))),true);assert.equal(secretContent('senha=valor-privado-para-teste',['valor-privado-para-teste']),true);assert.equal(secretContent('DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE'),false);assert.equal(secretContent('const password = "test-password-123"'),false);
});
