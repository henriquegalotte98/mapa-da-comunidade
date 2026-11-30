import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const git=args=>{const r=spawnSync('git',args,{encoding:'utf8',windowsHide:true,maxBuffer:20000000});if(r.status!==0)throw new Error('Não foi possível consultar o índice Git.');return r.stdout;};
export function privatePath(path){const p=path.replaceAll('\\','/').toLowerCase();return p!=='.env.example'&&(/(^|\/)(\.env(?:\.[^/]*)?|\.tools|\.vercel|\.git|node_modules|artifacts|dist|playwright-report|test-results|\.gradle|\.idea|\.vscode)(\/|$)/.test(p)||/\.(apk|aab|jks|keystore|pem|p12|pfx|log)$/.test(p)||/(^|\/)(local\.properties|google-services\.json|googleservice-info\.plist)$/.test(p)||/^android\/.*\/(build|assets\/public)(\/|$)/.test(p)||/^android\/app\/src\/main\/assets\/capacitor\./.test(p));}
export function secretContent(text,secrets=[]){return secrets.some(s=>s.length>=12&&text.includes(s))||/\b(?:ghp_[A-Za-z0-9]{25,}|github_pat_[A-Za-z0-9_]{30,}|npg_[A-Za-z0-9]{12,}|AKIA[0-9A-Z]{16})\b/.test(text)||/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(text)||/postgres(?:ql)?:\/\/(?!USER:PASSWORD@)[^\s/:]+:[^\s@]{8,}@/i.test(text);}
export function checkPublicFiles(mode='--all'){
 let secrets=[];try{secrets=readFileSync('.env','utf8').split(/\r?\n/).filter(x=>/^[A-Z_]*(?:SECRET|PASSWORD|TOKEN|DATABASE_URL)[A-Z_]*=/.test(x)).map(x=>x.slice(x.indexOf('=')+1).trim().replace(/^['"]|['"]$/g,''));}catch{}
 const args=mode==='--staged'?['diff','--cached','--diff-filter=ACMR','--name-only','-z']:mode==='--tracked'?['ls-tree','-r','--name-only','-z','HEAD']:['ls-files','--cached','--others','--exclude-standard','-z'];
 const files=[...new Set(git(args).split('\0').filter(Boolean))],errors=[];
 const blobs=new Map();if((mode==='--staged'||mode==='--tracked')&&files.length){if(files.some(p=>/[\r\n]/.test(p)))throw new Error('Nome de arquivo com quebra de linha não permitido.');const r=spawnSync('git',['cat-file','--batch'],{input:files.map(p=>(mode==='--staged'?':':'HEAD:')+p).join('\n')+'\n',windowsHide:true,maxBuffer:40000000});if(r.status!==0)throw new Error('Não foi possível verificar o conteúdo Git.');let offset=0;for(const path of files){const end=r.stdout.indexOf(10,offset),header=r.stdout.subarray(offset,end).toString('utf8'),size=Number(header.split(' ')[2]);if(end<0||!Number.isFinite(size))throw new Error(path+': conteúdo Git indisponível.');blobs.set(path,r.stdout.subarray(end+1,end+1+size));offset=end+1+size+1;}}
 for(const path of files){if(privatePath(path)){errors.push(path+': arquivo privado/gerado');continue;}let bytes;try{bytes=blobs.has(path)?blobs.get(path):readFileSync(path);}catch{errors.push(path+': leitura indisponível');continue;}
  if(bytes.length>3000000){errors.push(path+': tamanho inesperado para código/documentação');continue;}
  if(!/\.(png|jpe?g|webp|jar|ico)$/i.test(path)&&secretContent(bytes.toString('utf8'),secrets))errors.push(path+': possível credencial (valor omitido)');
 }
 if(errors.length)throw new Error('Publicação bloqueada:\n'+errors.join('\n'));
 return files.length;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{console.log('Arquivos públicos verificados: '+checkPublicFiles(process.argv[2]));}catch(e){console.error(e.message);process.exitCode=1;}}
