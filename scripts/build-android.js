import {spawnSync} from 'node:child_process';
import {mkdirSync,copyFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
const windows=process.platform==='win32';
function run(cmd,args,opts={}){const r=spawnSync(cmd,args,{stdio:'inherit',shell:windows,...opts});if(r.status!==0)process.exit(r.status||1);}
run(windows?'npm.cmd':'npm',['run','android:sync']);
run(windows?'gradlew.bat':'./gradlew',['assembleDebug','--console=plain','--no-daemon'],{cwd:resolve('android')});
mkdirSync('artifacts',{recursive:true});mkdirSync('public/downloads',{recursive:true});
copyFileSync('android/app/build/outputs/apk/debug/app-debug.apk','artifacts/mapa-da-comunidade-debug.apk');
copyFileSync('artifacts/mapa-da-comunidade-debug.apk','public/downloads/mapa-da-comunidade.apk');
console.log('APK: '+resolve('artifacts/mapa-da-comunidade-debug.apk'));
run(windows?'npm.cmd':'npm',['run','build']);
