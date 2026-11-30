import {copyFile,rm} from 'node:fs/promises';
import {resolve,relative} from 'node:path';
// O download da landing não faz parte do APK: evita empacotar a versão anterior dentro da nova.
const workspace=resolve('.'),downloads=resolve('android/app/src/main/assets/public/downloads');
if(relative(workspace,downloads).startsWith('..'))throw new Error('Diretório de downloads fora do workspace.');
await rm(downloads,{recursive:true,force:true});
await copyFile('dist/app.html','android/app/src/main/assets/public/index.html');
console.log('Android abre diretamente a aplicação compartilhada.');
