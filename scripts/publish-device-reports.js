// Importação administrativa dos registros do backup do S23, com IDs estáveis e checkpoint privado.
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {getPool,transaction} from '../server/db.js';
const base=process.argv[2]?.replace(/\/$/,'');if(!base?.startsWith('https://'))throw new Error('Informe a URL HTTPS da API.');
const backup=JSON.parse(await readFile('.tools/device-before-online.json','utf8'));
const sourceProfile=backup.session?.role==='citizen'?backup.session:backup.state.profiles.find(p=>p.role==='citizen');
if(!sourceProfile)throw new Error('Não há perfil cidadão para associar a importação.');
let checkpoint;try{checkpoint=JSON.parse(await readFile('.tools/online-migration.json','utf8'));assert.equal(checkpoint.base,base);}catch(e){if(e.code!=='ENOENT')throw e;checkpoint={base,profile:null,uploads:{},reports:[]};}
const save=()=>writeFile('.tools/online-migration.json',JSON.stringify(checkpoint));
async function api(path,method='GET',body){const r=await fetch(base+path,{method,headers:{'Content-Type':'application/json',...(checkpoint.profile?{Authorization:'Bearer '+checkpoint.profile.token}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(30000)});const value=await r.json();return {status:r.status,value};}
const pool=getPool();
try{
 if(!checkpoint.profile){const r=await api('/profiles','POST',{name:sourceProfile.name});assert.equal(r.status,201);checkpoint.profile=r.value;await save();}
 for(const report of backup.state.reports){
  let existing=await api('/reports/'+report.id);
  if(existing.status!==200){
   assert.equal(existing.status,404);assert.equal(report.status,'Registrado');assert.equal(report.history.length,1);
   const match=report.image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/s);if(!match)throw new Error('Imagem local inválida.');
   const bytes=Buffer.from(match[2],'base64');
   if(!checkpoint.uploads[report.id]){
    const sign=await api('/uploads/sign','POST',{id:report.id,type:match[1],size:bytes.length});assert.equal(sign.status,200);
    if(sign.value.existing)checkpoint.uploads[report.id]=sign.value.existing;
    else{const form=new FormData();form.append('file',new Blob([bytes],{type:match[1]}),'ocorrencia');for(const[k,v]of Object.entries(sign.value.params))form.append(k,String(v));form.append('signature',sign.value.signature);form.append('api_key',sign.value.apiKey);const upload=await fetch(sign.value.url,{method:'POST',body:form,signal:AbortSignal.timeout(60000)});assert.equal(upload.status,200);const value=await upload.json();checkpoint.uploads[report.id]={public_id:value.public_id,version:value.version,signature:value.signature};}
    await save();
   }
   const posted=await api('/reports','POST',{id:report.id,category:report.category,description:report.description,lat:report.lat,lng:report.lng,image:checkpoint.uploads[report.id]});assert.ok([200,201].includes(posted.status));
  }
  // A importação preserva a data real do registro local. Nenhum cliente público recebe esta permissão.
  await transaction(pool,async c=>{const r=await c.query('SELECT author_id FROM reports WHERE id=$1 FOR UPDATE',[report.id]);assert.equal(r.rows[0]?.author_id,checkpoint.profile.id);await c.query('UPDATE reports SET created_at=$1 WHERE id=$2',[report.createdAt,report.id]);await c.query('UPDATE history SET created_at=$1 WHERE report_id=$2 AND previous_status IS NULL',[report.createdAt,report.id]);});
  existing=await api('/reports/'+report.id);assert.equal(existing.status,200);assert.equal(existing.value.description,report.description);assert.equal(existing.value.category,report.category);assert.equal(existing.value.lat,report.lat);assert.equal(existing.value.lng,report.lng);assert.equal(new Date(existing.value.createdAt).getTime(),new Date(report.createdAt).getTime());
  const photo=await fetch(existing.value.image,{signal:AbortSignal.timeout(20000)});assert.equal(photo.status,200);const original=Buffer.from(report.image.split(',')[1],'base64'),downloaded=Buffer.from(await photo.arrayBuffer()),hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(hash(original),hash(downloaded));
  if(!checkpoint.reports.includes(report.id))checkpoint.reports.push(report.id);await save();
 }
 await writeFile('artifacts/shared-occurrence-verification.json',JSON.stringify({publishedReports:checkpoint.reports,photoBytesPreserved:true,descriptionPreserved:true,coordinatesPreserved:true,originalDatePreserved:true,apiBase:base},null,2));
 console.log('Ocorrências publicadas: '+checkpoint.reports.length+'. Foto, relato, coordenadas e data original conferidos.');
}catch(e){console.error('Falha na importação:',e.code||e.name,e.message?.includes('assert')?'verificação de consistência':'');process.exitCode=1;}finally{await pool.end();}
