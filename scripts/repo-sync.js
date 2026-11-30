import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,readdirSync,mkdirSync,existsSync,openSync,closeSync,unlinkSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {checkPublicFiles} from './check-public-files.js';
process.chdir(resolve(dirname(fileURLToPath(import.meta.url)),'..'));
const expected='https://github.com/henriquegalotte98/mapa-da-comunidade.git',watch=process.argv.includes('--watch'),dry=process.argv.includes('--dry-run');
mkdirSync('.tools',{recursive:true});const log=message=>{const line=new Date().toISOString()+' '+message;console.log(line);if(watch){const path='.tools/repo-sync.log';let old='';try{old=readFileSync(path,'utf8').slice(-200000);}catch{}writeFileSync(path,old+line+'\n');}};
function run(command,args,allowed=false){const r=spawnSync(command,args,{encoding:'utf8',windowsHide:true,maxBuffer:15000000,env:{...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never'}});if(r.status!==0&&!allowed)throw new Error('Falha em '+command+' '+args[0]+'. Consulte o comando manualmente; saída omitida para proteger credenciais.');return r;}
const git=(...args)=>run('git',args).stdout.trim();
function snapshot(){return createHash('sha256').update(git('status','--porcelain=v1','-z')).update(git('diff','HEAD','--no-ext-diff','--binary')).update(git('ls-files','--others','--exclude-standard','-z').split('\0').filter(Boolean).map(p=>{try{return p+createHash('sha256').update(readFileSync(p)).digest('hex');}catch{return p;}}).join('|')).digest('hex');}
let previous=null,stableAt=Date.now(),active=false;
function sync(){
 if(active)return;active=true;let locked=false;
 try{
  if(existsSync('.tools/repo-sync.paused'))return;
  if(git('remote','get-url','origin')!==expected)throw new Error('Origem diferente do repositório autorizado.');
  if(git('branch','--show-current')!=='main'){log('Aguardando: a branch atual não é main.');return;}
  const lock='.git/community-sync.lock';if(existsSync(lock)){let live=false;try{process.kill(Number(readFileSync(lock,'utf8')),0);live=true;}catch{}if(live)return;unlinkSync(lock);}
  const handle=openSync(lock,'wx');writeFileSync(handle,String(process.pid));closeSync(handle);locked=true;
  const dirty=git('status','--porcelain').length>0;
  if(dirty){checkPublicFiles();const before=snapshot();log('Verificando alterações antes do envio.');run(process.execPath,['--test',...readdirSync('tests').filter(f=>f.endsWith('.test.js')).map(f=>'tests/'+f)]);run(process.execPath,['node_modules/vite/bin/vite.js','build']);
   if(snapshot()!==before)throw new Error('Arquivos mudaram durante os testes; aguardando nova pausa.');
   if(dry){log('Simulação aprovada: nenhum commit ou envio realizado.');return;}
   git('fetch','origin','main');if(run('git',['merge-base','--is-ancestor','origin/main','HEAD'],true).status!==0)throw new Error('Há mudanças remotas a integrar. Nenhum rebase ou envio forçado foi realizado.');
   git('add','--all');checkPublicFiles('--staged');git('commit','-m','chore: sincroniza alterações verificadas '+new Date().toISOString());
  }
  if(!dry){git('fetch','origin','main');if(run('git',['merge-base','--is-ancestor','origin/main','HEAD'],true).status!==0)throw new Error('O remoto avançou. Integre as mudanças manualmente antes de sincronizar.');
   if(git('rev-parse','HEAD')!==git('rev-parse','origin/main')){checkPublicFiles('--tracked');git('push','origin','main');log('Alterações verificadas enviadas para o GitHub.');}
  }
 }catch(e){log(e.message);if(!watch)process.exitCode=1;}finally{if(locked)try{unlinkSync('.git/community-sync.lock');}catch{}active=false;}
}
if(watch){log('Sincronização ativa: main, pausa de 45 segundos, testes e build antes do envio.');setInterval(()=>{try{if(existsSync('.tools/repo-sync.paused'))return;const now=snapshot();if(now!==previous){previous=now;stableAt=Date.now();return;}if(Date.now()-stableAt>=45000){sync();stableAt=Date.now();}}catch(e){log(e.message);}},15000);}else sync();
