import {spawnSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
mkdirSync('artifacts',{recursive:true});
if(process.platform==='win32'){const r=spawnSync('powershell.exe',['-NoProfile','-Command',"Compress-Archive -Path 'dist\\*' -DestinationPath 'artifacts\\mapa-da-comunidade-web.zip' -Force"],{stdio:'inherit'});if(r.status)process.exit(r.status);}else{const r=spawnSync('zip',['-r','../artifacts/mapa-da-comunidade-web.zip','.'],{cwd:'dist',stdio:'inherit'});if(r.status)process.exit(r.status);}
