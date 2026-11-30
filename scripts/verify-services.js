// Teste temporário de integração. Remove apenas os IDs criados por esta execução.
import {readFile,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import request from 'supertest';
import {v2 as cloudinary} from 'cloudinary';
import {createApp} from '../server/app.js';
import {getPool,transaction} from '../server/db.js';
const api=request(createApp()),pool=getPool(),id=randomUUID();let citizen,rep,publicId;let verified=false;
try{
 const profile=await api.post('/api/profiles').send({name:'Verificação temporária de integração'});assert.equal(profile.status,201);citizen=profile.body;
 const auth={Authorization:'Bearer '+citizen.token};
 const png=await readFile('artifacts/imagem-teste.png');
 const sign=await api.post('/api/uploads/sign').set(auth).send({id,type:'image/png',size:png.length});assert.equal(sign.status,200);const signed=sign.body;publicId=signed.params.public_id;
 const form=new FormData();form.append('file',new Blob([png],{type:'image/png'}),'verificacao.png');for(const[k,v]of Object.entries(signed.params))form.append(k,String(v));form.append('signature',signed.signature);form.append('api_key',signed.apiKey);
 const response=await fetch(signed.url,{method:'POST',body:form,signal:AbortSignal.timeout(60000)});assert.equal(response.status,200);const uploaded=await response.json();
 const body={id,category:'Outros',description:'Verificação temporária removida automaticamente',lat:0,lng:0,image:{public_id:uploaded.public_id,version:uploaded.version,signature:uploaded.signature}};
 const created=await api.post('/api/reports').set(auth).send(body);assert.equal(created.status,201);assert.equal(created.body.history.length,1);
 assert.equal((await api.post('/api/reports').set(auth).send(body)).status,200);
 assert.equal((await api.patch('/api/reports/'+id+'/status').set(auth).send({id:randomUUID(),status:'Resolvido'})).status,403);
 const access=await readFile('.tools/institution-access.txt','utf8');const login=await api.post('/api/institution/session').send({login:access.match(/^Login: (.+)$/m)[1],password:access.match(/^Senha: (.+)$/m)[1]});assert.equal(login.status,200);rep=login.body;
 const updated=await api.patch('/api/reports/'+id+'/status').set({Authorization:'Bearer '+rep.token}).send({id:randomUUID(),status:'Em atendimento',note:'Verificação temporária'});assert.equal(updated.status,200);
 const final=await api.get('/api/reports/'+id).set(auth);assert.equal(final.status,200);assert.equal(final.body.status,'Em atendimento');assert.equal(final.body.history.length,2);assert.equal(final.body.description,body.description);verified=true;
}catch(e){console.error('Falha na integração real:',e.code||e.name);process.exitCode=1;}finally{
 try{
  if(rep)await api.delete('/api/session').set({Authorization:'Bearer '+rep.token});
  await transaction(pool,async c=>{await c.query('DELETE FROM history WHERE report_id=$1',[id]);await c.query('DELETE FROM reports WHERE id=$1',[id]);await c.query('DELETE FROM upload_intents WHERE id=$1',[id]);if(citizen){await c.query('DELETE FROM sessions WHERE profile_id=$1',[citizen.id]);await c.query('DELETE FROM profiles WHERE id=$1',[citizen.id]);}});
  if(publicId)await cloudinary.uploader.destroy(publicId,{resource_type:'image',invalidate:true});
  const residual=await pool.query('SELECT id FROM reports WHERE id=$1',[id]);assert.equal(residual.rowCount,0);
  if(verified){await writeFile('artifacts/services-verification.json',JSON.stringify({passed:true,realNeon:true,realCloudinarySignedUpload:true,reportLinkedToImage:true,citizenStatusDenied:true,institutionStatusAndHistory:true,idempotentReport:true,temporaryRecordsRemoved:true,temporaryImageRemoved:true},null,2));console.log('Integração real Neon + Cloudinary validada; ocorrência e imagem temporárias removidas.');}
 }catch(e){console.error('Falha ao limpar fixture de integração:',e.code||e.name);process.exitCode=1;}finally{await pool.end();}
}
