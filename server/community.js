import {randomUUID} from 'node:crypto';
import {z} from 'zod';
import {v2 as cloudinary} from 'cloudinary';
import {transaction,loadReport} from './db.js';
import {assertRead,canRead,checkDeadlines,notifyReport} from './moderation.js';
import {DISASTER_KINDS,NEED_CATEGORIES} from '../src/domain.js';
const uuid=z.string().uuid(),fail=(status,message)=>Object.assign(new Error(message),{status});
export async function addNotification(db,profileId,{kind,title,body='',reportId=null,disasterId=null,conversationId=null}){
 await db.query('INSERT INTO notifications(id,profile_id,kind,title,body,report_id,disaster_id,conversation_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[randomUUID(),profileId,kind,title,body.slice(0,500),reportId,disasterId,conversationId]);
}
function disasterJSON(r){return {id:r.id,authorId:r.author_id,author:r.author_name,kind:r.kind,title:r.title,description:r.description,needs:r.needs,lat:r.lat,lng:r.lng,image:r.image_url,status:r.status,createdAt:r.created_at,moderation:r.moderation,moderationNote:r.moderation_note,verificationMethod:r.verification_method,verifiedAt:r.verified_at};}
async function findDisaster(db,id){const {rows:[r]}=await db.query('SELECT d.*,p.name AS author_name FROM disasters d JOIN profiles p ON p.id=d.author_id WHERE d.id=$1',[id]);if(!r)throw fail(404,'Publicação não encontrada.');return r;}
async function membership(db,id,profileId){const {rows:[r]}=await db.query('SELECT * FROM conversations WHERE id=$1',[id]);if(!r||![r.owner_id,r.helper_id].includes(profileId))throw fail(403,'Você não participa desta conversa.');return r;}
async function verifyImage(db,profileId,id,image,cloud){
 const {CLOUDINARY_CLOUD_NAME:cloud_name,CLOUDINARY_API_KEY:api_key,CLOUDINARY_API_SECRET:api_secret}=process.env;
 if(!cloud_name||!api_key||!api_secret)throw fail(503,'Serviço de imagens não configurado.');cloudinary.config({cloud_name,api_key,api_secret,secure:true});
 const {rows:[intent]}=await db.query('SELECT * FROM upload_intents WHERE id=$1',[id]);
 if(!intent||intent.profile_id!==profileId||intent.public_id!==image.public_id||!cloud.utils.verify_api_response_signature(image.public_id,image.version,image.signature))throw fail(400,'Upload não pertence a esta publicação.');
 let asset;try{asset=await cloud.api.resource(image.public_id,{resource_type:'image'});}catch{throw fail(502,'Não foi possível confirmar a imagem. Tente novamente.');}
 if(asset.resource_type!=='image'||!['jpg','jpeg','png','webp'].includes(asset.format)||asset.bytes>5242880||String(asset.version)!==String(image.version)||!asset.secure_url?.startsWith(`https://res.cloudinary.com/${cloud_name}/image/upload/`))throw fail(400,'Formato ou tamanho da imagem inválido.');
 return asset;
}
export function installCommunityRoutes(app,db,{cloud=cloudinary}={}){
 app.post('/api/reports/:id/corrections',async(req,res)=>{
  const id=uuid.parse(req.params.id),input=z.object({id:uuid,note:z.string().trim().min(1).max(1000)}).parse(req.body);
  await transaction(db(),async c=>{const {rows:[r]}=await c.query('SELECT * FROM reports WHERE id=$1 FOR UPDATE',[id]);if(!r||r.author_id!==req.profile.id)throw fail(403,'Somente o autor pode complementar o registro.');await c.query('INSERT INTO corrections(id,report_id,author_id,note) VALUES($1,$2,$3,$4) ON CONFLICT(id) DO NOTHING',[input.id,id,req.profile.id,input.note]);});res.json(await loadReport(db(),id));
 });
 app.post('/api/reports/:id/cancel',async(req,res)=>{
  const id=uuid.parse(req.params.id),{reason}=z.object({reason:z.string().trim().min(1).max(1000)}).parse(req.body);
  await transaction(db(),async c=>{const {rows:[r]}=await c.query('SELECT * FROM reports WHERE id=$1 FOR UPDATE',[id]);if(!r||r.author_id!==req.profile.id)throw fail(403,'Somente o autor pode cancelar o registro.');if(r.cancelled_at)return;await c.query('UPDATE reports SET cancelled_at=now(),cancel_reason=$1 WHERE id=$2',[reason,id]);await c.query('INSERT INTO history(id,report_id,actor_id,actor_name,previous_status,new_status,note) VALUES($1,$2,$3,$4,$5,$5,$6)',[randomUUID(),id,req.profile.id,req.profile.name,r.status,'Cancelado pelo autor: '+reason]);await notifyReport(c,r,'Ocorrência cancelada pelo autor',reason);});res.json(await loadReport(db(),id));
 });
 app.get('/api/notifications',async(req,res)=>{await checkDeadlines(db());const {rows}=await db().query('SELECT * FROM notifications WHERE profile_id=$1 ORDER BY created_at DESC LIMIT 100',[req.profile.id]);res.json(rows.map(r=>({id:r.id,kind:r.kind,title:r.title,body:r.body,reportId:r.report_id,disasterId:r.disaster_id,conversationId:r.conversation_id,createdAt:r.created_at,readAt:r.read_at})));});
 app.post('/api/notifications/read',async(req,res)=>{const {id}=z.object({id:uuid.optional()}).parse(req.body);if(id)await db().query('UPDATE notifications SET read_at=now() WHERE profile_id=$1 AND id=$2',[req.profile.id,id]);else await db().query('UPDATE notifications SET read_at=now() WHERE profile_id=$1 AND read_at IS NULL',[req.profile.id]);res.json({ok:true});});
 app.get('/api/disasters',async(req,res)=>{const {rows}=await db().query('SELECT d.*,p.name AS author_name FROM disasters d JOIN profiles p ON p.id=d.author_id ORDER BY d.created_at DESC LIMIT 500');res.json(rows.filter(r=>canRead(r,req.profile)).map(disasterJSON));});
 app.get('/api/disasters/:id',async(req,res)=>{const id=uuid.parse(req.params.id),r=await findDisaster(db(),id);assertRead(r,req.profile);const {rows:offers}=await db().query('SELECT o.*,p.name AS helper_name FROM offers o JOIN profiles p ON p.id=o.helper_id WHERE o.disaster_id=$1 ORDER BY o.created_at DESC',[id]);res.json({...disasterJSON(r),offerCount:offers.length,offers:offers.filter(o=>r.author_id===req.profile.id||o.helper_id===req.profile.id).map(o=>({id:o.id,helperId:o.helper_id,helper:o.helper_name,kind:o.kind,description:o.description,status:o.status,conversationId:o.conversation_id,createdAt:o.created_at}))});});
 app.post('/api/disasters',async(req,res)=>{
  // Todos os perfis autenticados podem publicar uma necessidade.
  const input=z.object({id:uuid,kind:z.enum(DISASTER_KINDS),title:z.string().trim().min(3).max(120),description:z.string().trim().min(3).max(2000),needs:z.array(z.object({category:z.enum(NEED_CATEGORIES),detail:z.string().trim().max(200)})).max(12),lat:z.number().min(-90).max(90),lng:z.number().min(-180).max(180),image:z.object({public_id:z.string(),version:z.union([z.number(),z.string()]),signature:z.string()}).nullable().optional()}).parse(req.body);
  const {rows:[existing]}=await db().query('SELECT * FROM disasters WHERE id=$1',[input.id]);if(existing){if(existing.author_id!==req.profile.id)throw fail(403,'Publicação pertence a outro perfil.');return res.json(disasterJSON(existing));}
  const image=input.image?await verifyImage(db(),req.profile.id,input.id,input.image,cloud):null;
  await db().query('INSERT INTO disasters(id,author_id,kind,title,description,needs,lat,lng,image_url,image_public_id) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) ON CONFLICT(id) DO NOTHING',[input.id,req.profile.id,input.kind,input.title,input.description,JSON.stringify(input.needs),input.lat,input.lng,image?.secure_url||null,image?.public_id||null]);res.status(201).json(disasterJSON(await findDisaster(db(),input.id)));
 });
 app.post('/api/disasters/:id/close',async(req,res)=>{const id=uuid.parse(req.params.id);const r=await findDisaster(db(),id);if(r.author_id!==req.profile.id)throw fail(403,'Somente o autor pode encerrar o pedido de ajuda.');await db().query("UPDATE disasters SET status='Encerrada' WHERE id=$1",[id]);res.json({ok:true});});
 app.post('/api/disasters/:id/offers',async(req,res)=>{
  const id=uuid.parse(req.params.id),input=z.object({id:uuid,kind:z.enum(['Materiais','Mão de obra']),description:z.string().trim().min(3).max(1000)}).parse(req.body);
  const result=await transaction(db(),async c=>{
   const {rows:[previous]}=await c.query('SELECT * FROM offers WHERE id=$1',[input.id]);if(previous){if(previous.helper_id!==req.profile.id||previous.disaster_id!==id)throw fail(409,'Identificador já utilizado.');return {id:previous.id,conversationId:previous.conversation_id};}
   const {rows:[d]}=await c.query('SELECT * FROM disasters WHERE id=$1 FOR UPDATE',[id]);if(!d)throw fail(404,'Publicação não encontrada.');if(d.moderation!=='Aprovado')throw fail(409,'Aguarde a validação da calamidade antes de oferecer ajuda.');if(d.status!=='Aberta')throw fail(409,'Esta publicação já foi encerrada.');if(d.author_id===req.profile.id)throw fail(400,'Você é o autor deste pedido.');
   const candidate=randomUUID();await c.query('INSERT INTO conversations(id,disaster_id,owner_id,helper_id) VALUES($1,$2,$3,$4) ON CONFLICT(disaster_id,helper_id) DO NOTHING',[candidate,id,d.author_id,req.profile.id]);const {rows:[conversation]}=await c.query('SELECT * FROM conversations WHERE disaster_id=$1 AND helper_id=$2',[id,req.profile.id]);
   await c.query('INSERT INTO offers(id,disaster_id,helper_id,conversation_id,kind,description) VALUES($1,$2,$3,$4,$5,$6)',[input.id,id,req.profile.id,conversation.id,input.kind,input.description]);
   await c.query('INSERT INTO messages(id,conversation_id,sender_id,content) VALUES($1,$2,$3,$4)',[input.id,conversation.id,req.profile.id,`Oferta de ${input.kind.toLowerCase()}: ${input.description}`]);
   await addNotification(c,d.author_id,{kind:'offer',title:'Uma pessoa ofereceu ajuda',body:d.title,disasterId:id,conversationId:conversation.id});return {id:input.id,conversationId:conversation.id};
  });res.status(201).json(result);
 });
 app.patch('/api/offers/:id',async(req,res)=>{
  const id=uuid.parse(req.params.id),{status}=z.object({status:z.enum(['Aceita','Recusada','Concluída','Cancelada'])}).parse(req.body);
  await transaction(db(),async c=>{const {rows:[o]}=await c.query('SELECT o.*,d.author_id FROM offers o JOIN disasters d ON d.id=o.disaster_id WHERE o.id=$1 FOR UPDATE',[id]);if(!o)throw fail(404,'Oferta não encontrada.');if(status==='Cancelada'?o.helper_id!==req.profile.id:o.author_id!==req.profile.id)throw fail(403,'Você não pode alterar esta oferta.');if(o.status===status)return;await c.query('UPDATE offers SET status=$1 WHERE id=$2',[status,id]);await addNotification(c,o.author_id===req.profile.id?o.helper_id:o.author_id,{kind:'offer',title:'Oferta '+status.toLowerCase(),body:'Confira os detalhes na conversa.',disasterId:o.disaster_id,conversationId:o.conversation_id});});res.json({ok:true});
 });
 app.get('/api/conversations',async(req,res)=>{
  const {rows}=await db().query('SELECT c.*,d.title,p.name AS owner_name,h.name AS helper_name FROM conversations c JOIN disasters d ON d.id=c.disaster_id JOIN profiles p ON p.id=c.owner_id JOIN profiles h ON h.id=c.helper_id WHERE c.owner_id=$1 OR c.helper_id=$1 ORDER BY c.created_at DESC LIMIT 100',[req.profile.id]);
  const result=[];for(const r of rows){const {rows:messages}=await db().query('SELECT * FROM messages WHERE conversation_id=$1 ORDER BY seq DESC LIMIT 100',[r.id]);const readAt=r.owner_id===req.profile.id?r.owner_read_at:r.helper_read_at;result.push({id:r.id,disasterId:r.disaster_id,title:r.title,other:r.owner_id===req.profile.id?r.helper_name:r.owner_name,preview:messages[0]?.content||'',lastAt:messages[0]?.created_at||r.created_at,unread:messages.filter(m=>m.sender_id!==req.profile.id&&(!readAt||new Date(m.created_at)>new Date(readAt))).length});}res.json(result.sort((a,b)=>new Date(b.lastAt)-new Date(a.lastAt)));
 });
 app.get('/api/conversations/:id/messages',async(req,res)=>{
  const id=uuid.parse(req.params.id);await membership(db(),id,req.profile.id);
  const after=z.coerce.number().int().min(0).default(0).parse(req.query.after),before=req.query.before?z.coerce.number().int().positive().parse(req.query.before):null;
  const result=before?await db().query('SELECT m.*,p.name AS sender FROM messages m JOIN profiles p ON p.id=m.sender_id WHERE m.conversation_id=$1 AND m.seq<$2 ORDER BY m.seq DESC LIMIT 100',[id,before]):await db().query('SELECT m.*,p.name AS sender FROM messages m JOIN profiles p ON p.id=m.sender_id WHERE m.conversation_id=$1 AND m.seq>$2 ORDER BY m.seq '+(after>0?'ASC':'DESC')+' LIMIT 100',[id,after]);
  const rows=after>0&&!before?result.rows:result.rows.reverse();res.json(rows.map(m=>({id:m.id,seq:Number(m.seq),senderId:m.sender_id,sender:m.sender,content:m.content,createdAt:m.created_at})));
 });
 app.post('/api/conversations/:id/messages',async(req,res)=>{
  const id=uuid.parse(req.params.id),input=z.object({id:uuid,content:z.string().trim().min(1).max(2000)}).parse(req.body);
  await transaction(db(),async c=>{const conversation=await membership(c,id,req.profile.id);const {rows:[previous]}=await c.query('SELECT * FROM messages WHERE id=$1',[input.id]);if(previous){if(previous.conversation_id!==id||previous.sender_id!==req.profile.id)throw fail(409,'Identificador já utilizado.');return;}
   await c.query('INSERT INTO messages(id,conversation_id,sender_id,content) VALUES($1,$2,$3,$4)',[input.id,id,req.profile.id,input.content]);await addNotification(c,conversation.owner_id===req.profile.id?conversation.helper_id:conversation.owner_id,{kind:'message',title:'Nova mensagem de '+req.profile.name,body:input.content.slice(0,140),conversationId:id,disasterId:conversation.disaster_id});});res.status(201).json({ok:true,id:input.id});
 });
 app.post('/api/conversations/:id/read',async(req,res)=>{const id=uuid.parse(req.params.id),c=await membership(db(),id,req.profile.id);await db().query(c.owner_id===req.profile.id?'UPDATE conversations SET owner_read_at=now() WHERE id=$1':'UPDATE conversations SET helper_read_at=now() WHERE id=$1',[id]);await db().query('UPDATE notifications SET read_at=now() WHERE profile_id=$1 AND conversation_id=$2',[req.profile.id,id]);res.json({ok:true});});
}
