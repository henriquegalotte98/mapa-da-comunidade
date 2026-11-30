// Exercita os serviços reais com IDs exclusivos e remove somente os dados desta execução.
import {randomUUID,randomBytes} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import request from 'supertest';
import {v2 as cloudinary} from 'cloudinary';
import {createApp} from '../server/app.js';
import {getPool,transaction} from '../server/db.js';
const pool=getPool(),api=request(createApp()),suffix=randomUUID().slice(0,8),password=randomBytes(20).toString('base64url'),people=[],disasterId=randomUUID(),reportId=randomUUID();let root,publicId,passed=false;
const auth=p=>({Authorization:'Bearer '+p.token});
try{
 for(const name of ['autor','ajudante','terceiro']){const r=await api.post('/api/auth/register').send({name:'Verificação temporária '+name,login:'check-'+name+'-'+suffix,password});assert.equal(r.status,201);people.push(r.body);}
 let [owner,helper,stranger]=people;
 const recovered=await api.post('/api/auth/recover').send({login:'check-autor-'+suffix,password,recoveryCode:owner.recoveryCode});assert.equal(recovered.status,200);assert.equal(recovered.body.id,owner.id);owner=recovered.body;people[0]=owner;
 const bytes=await readFile('artifacts/imagem-teste.png'),signed=(await api.post('/api/uploads/sign').set(auth(owner)).send({id:disasterId,type:'image/png',size:bytes.length})).body;assert.ok(signed.params);publicId=signed.params.public_id;
 const form=new FormData();form.append('file',new Blob([bytes],{type:'image/png'}),'verificacao.png');for(const[k,v]of Object.entries(signed.params))form.append(k,String(v));form.append('api_key',signed.apiKey);form.append('signature',signed.signature);const response=await fetch(signed.url,{method:'POST',body:form,signal:AbortSignal.timeout(60000)});assert.equal(response.status,200);const image=await response.json();
 const d=await api.post('/api/disasters').set(auth(owner)).send({id:disasterId,kind:'Destelhamento',title:'Verificação temporária da rede de apoio',description:'Dados de teste que serão removidos ao concluir.',lat:0,lng:0,needs:[{category:'Materiais',detail:'Verificação'}],image:{public_id:image.public_id,version:image.version,signature:image.signature}});assert.equal(d.status,201);assert.ok(d.body.image.startsWith('https://res.cloudinary.com/'));
 const offer={id:randomUUID(),kind:'Mão de obra',description:'Oferta temporária de verificação'};const r=await api.post('/api/disasters/'+disasterId+'/offers').set(auth(helper)).send(offer);assert.equal(r.status,201);const conversation=r.body.conversationId;assert.ok(conversation);
 await api.get('/api/conversations/'+conversation+'/messages').set(auth(stranger)).expect(403);const message={id:randomUUID(),content:'Mensagem temporária de verificação'};await api.post('/api/conversations/'+conversation+'/messages').set(auth(owner)).send(message).expect(201);await api.post('/api/conversations/'+conversation+'/messages').set(auth(owner)).send(message).expect(201);assert.equal((await api.get('/api/conversations/'+conversation+'/messages').set(auth(helper))).body.length,2);assert.equal((await api.get('/api/notifications').set(auth(helper))).body.length,1);
 await api.patch('/api/offers/'+offer.id).set(auth(owner)).send({status:'Aceita'}).expect(200);
 await pool.query("INSERT INTO reports(id,author_id,category,description,lat,lng,image_url,image_public_id,status) VALUES($1,$2,'Outros','Fixture temporária de status',0,0,$3,$4,'Registrado')",[reportId,owner.id,d.body.image,'test-record/'+reportId]);
 const access=await readFile('.tools/institution-access.txt','utf8');root=(await api.post('/api/institution/session').send({login:access.match(/^Login: (.+)$/m)[1],password:access.match(/^Senha: (.+)$/m)[1]}).expect(200)).body;
 await api.patch('/api/reports/'+reportId+'/status').set(auth(root)).send({id:randomUUID(),status:'Em atendimento',note:'Verificação temporária'}).expect(200);const notices=(await api.get('/api/notifications').set(auth(owner))).body;assert.ok(notices.some(n=>n.reportId===reportId));
 await api.post('/api/reports/'+reportId+'/corrections').set(auth(owner)).send({id:randomUUID(),note:'Complemento temporário'}).expect(200);await api.post('/api/reports/'+reportId+'/cancel').set(auth(owner)).send({reason:'Limpeza da verificação'}).expect(200);passed=true;
}catch(e){console.error('Verificação real falhou:',e.code||e.name,e.message?.slice(0,180));process.exitCode=1;}finally{
 try{
  if(root)await api.delete('/api/session').set(auth(root));
  await transaction(pool,async c=>{
   for(const p of people)await c.query('DELETE FROM notifications WHERE profile_id=$1',[p.id]);
   const {rows:conversations}=await c.query('SELECT id FROM conversations WHERE disaster_id=$1',[disasterId]);for(const chat of conversations)await c.query('DELETE FROM messages WHERE conversation_id=$1',[chat.id]);
   await c.query('DELETE FROM offers WHERE disaster_id=$1',[disasterId]);await c.query('DELETE FROM conversations WHERE disaster_id=$1',[disasterId]);await c.query('DELETE FROM disasters WHERE id=$1',[disasterId]);await c.query('DELETE FROM corrections WHERE report_id=$1',[reportId]);await c.query('DELETE FROM history WHERE report_id=$1',[reportId]);await c.query('DELETE FROM reports WHERE id=$1',[reportId]);await c.query('DELETE FROM upload_intents WHERE id=$1',[disasterId]);
   for(const p of people){await c.query('DELETE FROM accounts WHERE profile_id=$1',[p.id]);await c.query('DELETE FROM sessions WHERE profile_id=$1',[p.id]);await c.query('DELETE FROM profiles WHERE id=$1',[p.id]);}
  });if(publicId)await cloudinary.uploader.destroy(publicId,{resource_type:'image',invalidate:true});
  if(passed){await writeFile('artifacts/community-services-verification.json',JSON.stringify({passed:true,realNeon:true,realCloudinary:true,accountRecovery:true,disasterImageLinked:true,privateConversation:true,idempotentMessages:true,offers:true,statusNotifications:true,ownerCorrectionsAndCancellation:true,temporaryDataRemoved:true},null,2));console.log('Serviços reais: contas, recuperação, calamidade com foto, oferta, chat privado e notificações verificados. Fixtures removidas.');}
 }catch(e){console.error('Limpeza da verificação falhou:',e.code||e.name);process.exitCode=1;}finally{await pool.end();}
}
