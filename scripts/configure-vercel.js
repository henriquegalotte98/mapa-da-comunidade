// Envia apenas as variáveis selecionadas, pelo stdin; nunca imprime valores.
import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {join,dirname,resolve} from 'node:path';
import {readFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);
const globalRoot=spawnSync(process.platform==='win32'?'npm.cmd':'npm',['root','-g'],{encoding:'utf8',shell:process.platform==='win32'}).stdout.trim();
const packagePath=join(globalRoot,'vercel','package.json');
const pkg=JSON.parse(await readFile(packagePath,'utf8'));const cli=resolve(dirname(packagePath),typeof pkg.bin==='string'?pkg.bin:pkg.bin.vercel);
const keys=['DATABASE_URL','CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET','CLOUDINARY_UPLOAD_PRESET','INSTITUTION_ENABLED','INSTITUTION_LOGIN','INSTITUTION_PASSWORD_HASH','INSTITUTION_NAME','ALLOWED_ORIGINS'];
for(const key of keys){
 const value=process.env[key];if(!value)throw new Error('Variável ausente: '+key);
 const secret=key==='DATABASE_URL'||key.includes('SECRET')||key.includes('PASSWORD');
 const args=[cli,'env','add',key,'production','--yes','--force','--scope','henriquegalotte98s-projects',...(secret?['--sensitive']:[])];
 const result=spawnSync(process.execPath,args,{input:value,encoding:'utf8',windowsHide:true,timeout:60000});
 if(result.status!==0){let message=result.stderr||result.stdout||'Falha na CLI';for(const k of keys)if(process.env[k])message=message.split(process.env[k]).join('[oculto]');throw new Error(key+': '+message);}
 console.log(key+': configurada na Vercel.');
}
