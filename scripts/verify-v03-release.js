import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getPool} from '../server/db.js';
const origin='https://mapa-da-comunidade.vercel.app',local=await readFile('artifacts/mapa-da-comunidade-debug.apk'),sha=b=>createHash('sha256').update(b).digest('hex');
const downloaded=await fetch(origin+'/downloads/mapa-da-comunidade.apk',{signal:AbortSignal.timeout(30000)});if(downloaded.status!==200)throw new Error('Falha no download público');if(sha(Buffer.from(await downloaded.arrayBuffer()))!==sha(local))throw new Error('Download diferente do APK local');
const sw=await fetch(origin+'/sw.js');if(sw.status!==200)throw new Error('Cache offline não publicado');
const checkpoint=JSON.parse(await readFile('.tools/online-migration.json','utf8')),headers={Authorization:'Bearer '+checkpoint.profile.token},endpoints={};
for(const path of ['/account','/notifications','/disasters','/conversations','/weather?lat=-23.55&lng=-46.63']){const r=await fetch(checkpoint.base+path,{headers,signal:AbortSignal.timeout(20000)});if(r.status!==200)throw new Error('Rota não disponível: '+path);const d=await r.json();endpoints[path]=path.startsWith('/weather')?{status:r.status,source:d.source,available:d.available,alerts:d.alerts.length}:{status:r.status};}
const pool=getPool();let preserved;
try{const before=JSON.parse(await readFile('.tools/data-before-v0.3.json','utf8'));for(const old of before.reports){const current=(await pool.query('SELECT * FROM reports WHERE id=$1',[old.id])).rows[0];if(!current||['description','image_url','lat','lng'].some(k=>current[k]!==old[k]))throw new Error('Registro anterior alterado');}preserved=before.reports.length;}finally{await pool.end();}
const {version}=JSON.parse(await readFile('package.json','utf8'));const report={version,origin,publicDownload:200,bytes:local.length,sha256:sha(local),serviceWorker:200,preservedExistingReports:preserved,endpoints};await writeFile('artifacts/public-release-verification.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
