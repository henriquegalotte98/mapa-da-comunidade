import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {transaction,loadReport} from './db.js';
import {requireRole} from './auth.js';
import {addNotification} from './community.js';
import {CATEGORIES} from '../src/domain.js';
const fail=(status,message)=>Object.assign(new Error(message),{status}),uuid=z.string().uuid();
export const canRead=(row,profile)=>row.moderation==='Aprovado'||row.author_id===profile.id||profile.role==='representative';
export function assertRead(row,profile){if(!canRead(row,profile))throw fail(404,'Registro não encontrado.');}
export async function notifyReport(db,row,title,body,kind='status'){
 const {rows}=await db.query('SELECT profile_id FROM report_followers WHERE report_id=$1',[row.id]);
 for(const id of new Set([row.author_id,...rows.map(r=>r.profile_id)]))await addNotification(db,id,{kind,title,body,reportId:row.id});
}
export async function checkDeadlines(pool){
 const {rows}=await pool.query("SELECT * FROM reports WHERE moderation='Aprovado' AND cancelled_at IS NULL AND responded_at IS NULL AND deadline_notified=false AND response_due_at < now() LIMIT 100");
 for(const row of rows)await transaction(pool,async c=>{const changed=await c.query('UPDATE reports SET deadline_notified=true WHERE id=$1 AND deadline_notified=false RETURNING id',[row.id]);if(changed.rows.length)await notifyReport(c,row,'Prazo de resposta vencido',row.category+': o prazo para a primeira resposta do órgão venceu.','deadline');});
}
export function installModeration(app,db){
 app.get('/api/dashboard',async(req,res)=>{
  const {rows:all}=await db().query('SELECT * FROM reports ORDER BY created_at DESC LIMIT 1000');const records=all.filter(r=>canRead(r,req.profile));
  const now=Date.now(),stats={total:records.length,pending:0,approved:0,rejected:0,overdue:0,answered:0};
  for(const r of records){stats[r.moderation==='Aprovado'?'approved':r.moderation==='Rejeitado'?'rejected':'pending']++;if(r.responded_at)stats.answered++;else if(!r.cancelled_at&&r.response_due_at&&new Date(r.response_due_at)<now)stats.overdue++;}
  res.json(stats);
 });
 app.post('/api/reports/:id/moderation',requireRole('representative'),async(req,res)=>{
  const id=uuid.parse(req.params.id),input=z.object({id:uuid,decision:z.enum(['Aprovado','Rejeitado']),category:z.enum(CATEGORIES),note:z.string().trim().min(3).max(1000),hours:z.number().int().min(1).max(2160).default(48)}).parse(req.body);
  await transaction(db(),async c=>{
   const {rows:[r]}=await c.query('SELECT * FROM reports WHERE id=$1 FOR UPDATE',[id]);if(!r)throw fail(404,'Ocorrência não encontrada.');if(r.cancelled_at)throw fail(409,'Registro cancelado.');
   const {rows:[previous]}=await c.query('SELECT * FROM moderation_events WHERE id=$1',[input.id]);if(previous){if(previous.report_id!==id||previous.actor_id!==req.profile.id)throw fail(409,'Identificador já utilizado.');return;}
   if(r.moderation!=='Pendente')throw fail(409,'Este registro já foi moderado. Atualize o painel.');
   const approved=input.decision==='Aprovado',at=new Date(),due=new Date(at.getTime()+input.hours*3600000);
   await c.query('UPDATE reports SET moderation=$1,category=$2,moderation_note=$3,approved_at=$4,response_due_at=$5 WHERE id=$6',[input.decision,input.category,input.note,approved?at:null,approved?due:null,id]);
   await c.query('INSERT INTO moderation_events(id,report_id,actor_id,actor_name,decision,note) VALUES($1,$2,$3,$4,$5,$6)',[input.id,id,req.profile.id,req.profile.name,input.decision,input.note]);
   await c.query('INSERT INTO history(id,report_id,actor_id,actor_name,previous_status,new_status,note,actor_organization) VALUES($1,$2,$3,$4,$5,$5,$6,$7)',[randomUUID(),id,req.profile.id,req.profile.name,r.status,'Moderação: '+input.decision+'. '+input.note,req.profile.organization||'']);
   await notifyReport(c,r,approved?'Ocorrência aprovada':'Ocorrência não aprovada',input.note,'moderation');
  });res.json(await loadReport(db(),id));
 });
 app.post('/api/disasters/:id/moderation',requireRole('representative'),async(req,res)=>{
  const id=uuid.parse(req.params.id),input=z.object({id:uuid,decision:z.enum(['Aprovado','Rejeitado']),method:z.enum(['Presencial','Videochamada']).optional(),note:z.string().trim().min(10).max(1000)}).parse(req.body);
  if(input.decision==='Aprovado'&&!input.method)throw fail(400,'Registre a validação presencial ou por videochamada.');
  await transaction(db(),async c=>{const {rows:[r]}=await c.query('SELECT * FROM disasters WHERE id=$1 FOR UPDATE',[id]);if(!r)throw fail(404,'Publicação não encontrada.');
   const {rows:[previous]}=await c.query('SELECT * FROM moderation_events WHERE id=$1',[input.id]);if(previous){if(previous.disaster_id!==id||previous.actor_id!==req.profile.id)throw fail(409,'Identificador já utilizado.');return;}
   if(r.moderation!=='Pendente')throw fail(409,'Esta publicação já foi moderada.');if(r.status!=='Aberta')throw fail(409,'Pedido encerrado.');
   const approved=input.decision==='Aprovado';await c.query('UPDATE disasters SET moderation=$1,moderation_note=$2,verification_method=$3,verified_at=$4,verified_by=$5 WHERE id=$6',[input.decision,input.note,approved?input.method:null,approved?new Date():null,approved?req.profile.id:null,id]);
   await c.query('INSERT INTO moderation_events(id,disaster_id,actor_id,actor_name,decision,note,method) VALUES($1,$2,$3,$4,$5,$6,$7)',[input.id,id,req.profile.id,req.profile.name,input.decision,input.note,input.method||null]);
   await addNotification(c,r.author_id,{kind:'moderation',title:approved?'Pedido de ajuda validado':'Pedido de ajuda não aprovado',body:input.note,disasterId:id});
  });res.json({ok:true});
 });
 app.put('/api/reports/:id/follow',async(req,res)=>{
  const id=uuid.parse(req.params.id),{following}=z.object({following:z.boolean()}).parse(req.body);await transaction(db(),async c=>{const {rows:[r]}=await c.query('SELECT * FROM reports WHERE id=$1 FOR UPDATE',[id]);if(!r||r.moderation!=='Aprovado'||r.cancelled_at)throw fail(404,'Ocorrência pública não encontrada.');
   if(following)await c.query('INSERT INTO report_followers(report_id,profile_id) VALUES($1,$2) ON CONFLICT(report_id,profile_id) DO NOTHING',[id,req.profile.id]);else await c.query('DELETE FROM report_followers WHERE report_id=$1 AND profile_id=$2',[id,req.profile.id]);
  });res.json({ok:true,following});
 });
 app.patch('/api/reports/:id/deadline',requireRole('representative'),async(req,res)=>{
  const id=uuid.parse(req.params.id),input=z.object({hours:z.number().int().min(1).max(2160),note:z.string().trim().min(3).max(1000)}).parse(req.body);
  await transaction(db(),async c=>{const {rows:[r]}=await c.query('SELECT * FROM reports WHERE id=$1 FOR UPDATE',[id]);if(!r||r.moderation!=='Aprovado'||r.cancelled_at||r.responded_at)throw fail(409,'Prazo não pode ser alterado neste registro.');
   // Ajustes são medidos desde a aprovação, preservando a referência original.
   const due=new Date(new Date(r.approved_at).getTime()+input.hours*3600000);await c.query('UPDATE reports SET response_due_at=$1,deadline_notified=false WHERE id=$2',[due,id]);
   await c.query('INSERT INTO history(id,report_id,actor_id,actor_name,previous_status,new_status,note) VALUES($1,$2,$3,$4,$5,$5,$6)',[randomUUID(),id,req.profile.id,req.profile.name,r.status,'Prazo ajustado para '+due.toISOString()+'. '+input.note]);await notifyReport(c,r,'Prazo de resposta atualizado',input.note,'deadline');
  });res.json(await loadReport(db(),id));
 });
 app.post('/api/reports/:id/response',requireRole('representative'),async(req,res)=>{
  const id=uuid.parse(req.params.id),input=z.object({id:uuid,note:z.string().trim().min(3).max(1000)}).parse(req.body);
  await transaction(db(),async c=>{const {rows:[r]}=await c.query('SELECT * FROM reports WHERE id=$1 FOR UPDATE',[id]);if(!r||r.moderation!=='Aprovado'||r.cancelled_at)throw fail(409,'Aprove a ocorrência antes de registrar a resposta.');
   const {rows:[previous]}=await c.query('SELECT * FROM history WHERE id=$1',[input.id]);if(previous){if(previous.report_id!==id||previous.actor_id!==req.profile.id)throw fail(409,'Identificador já utilizado.');return;}
   if(r.responded_at)throw fail(409,'A primeira resposta já foi registrada. Use o andamento para novas atualizações.');
   await c.query('UPDATE reports SET responded_at=now(),response_note=$1 WHERE id=$2',[input.note,id]);
   await c.query('INSERT INTO history(id,report_id,actor_id,actor_name,previous_status,new_status,note,actor_organization) VALUES($1,$2,$3,$4,$5,$5,$6,$7)',[input.id,id,req.profile.id,req.profile.name,r.status,'Resposta do órgão: '+input.note,req.profile.organization||'']);await notifyReport(c,r,'O órgão respondeu à ocorrência',input.note);
  });res.json(await loadReport(db(),id));
 });
}
