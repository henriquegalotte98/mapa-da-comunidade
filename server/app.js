import express from 'express';
import {rateLimit} from 'express-rate-limit';
import {randomUUID} from 'node:crypto';
import {v2 as cloudinary} from 'cloudinary';
import {z} from 'zod';
import {getPool,transaction,reportJSON,loadReport} from './db.js';
import {newSession,authenticate,requireRole,passwordMatches} from './auth.js';
import {CATEGORIES,STATUSES} from '../src/domain.js';
import {installPublicAccounts,installPrivateAccounts,accountLogin} from './accounts.js';
import {installCommunityRoutes,addNotification} from './community.js';
import {installModeration,assertRead,canRead,notifyReport} from './moderation.js';
import {weather} from './weather.js';
const uuid=z.string().uuid();
const text=z.string().trim().max(1000).default('');
const reportSchema=z.object({id:uuid,category:z.enum(CATEGORIES),description:z.string().trim().min(1).max(500),lat:z.number().min(-90).max(90),lng:z.number().min(-180).max(180),image:z.object({public_id:z.string().max(200),version:z.union([z.number(),z.string()]),signature:z.string().max(128)})});
const changeSchema=z.object({id:uuid,status:z.enum(STATUSES),note:text,destination:text,reason:text}).superRefine((v,ctx)=>{if(v.status==='Encaminhado'&&!v.destination)ctx.addIssue({code:'custom',message:'Informe o órgão de destino.'});if(v.status==='Encerrado sem solução'&&!v.reason)ctx.addIssue({code:'custom',message:'Informe o motivo do encerramento.'});});
const fail=(status,message)=>Object.assign(new Error(message),{status});
function configureCloud(){const {CLOUDINARY_CLOUD_NAME:cloud_name,CLOUDINARY_API_KEY:api_key,CLOUDINARY_API_SECRET:api_secret,CLOUDINARY_UPLOAD_PRESET:preset}=process.env;if(!cloud_name||!api_key||!api_secret||!preset)throw fail(503,'Configure o Cloudinary e o preset assinado no servidor.');cloudinary.config({cloud_name,api_key,api_secret,secure:true});return {cloud_name,api_key,api_secret,preset};}
export function createApp({pool,cloud=cloudinary,limitRequests=true}={}){
 const app=express(),db=()=>pool||getPool();app.disable('x-powered-by');
 if(process.env.VERCEL)app.set('trust proxy',1);
 app.use((req,res,next)=>{res.set('Cache-Control','no-store');res.set('X-Content-Type-Options','nosniff');res.set('Referrer-Policy','strict-origin-when-cross-origin');const origin=req.headers.origin;const allowed=(process.env.ALLOWED_ORIGINS||'http://127.0.0.1:5173,http://localhost:5173,https://localhost,http://localhost').split(',').map(s=>s.trim());if(origin){if(!allowed.includes(origin))return res.status(403).json({error:'Origem não autorizada.'});res.set('Access-Control-Allow-Origin',origin);res.vary('Origin');res.set('Access-Control-Allow-Headers','Authorization, Content-Type');res.set('Access-Control-Allow-Methods','GET, POST, PUT, PATCH, DELETE, OPTIONS');}if(req.method==='OPTIONS')return res.sendStatus(204);next();});
 app.use(express.json({limit:'32kb'}));
 const commonLimit=rateLimit({windowMs:60000,limit:150,skip:()=>!limitRequests,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Muitas solicitações. Aguarde um minuto e tente novamente.'}});
 const loginLimit=rateLimit({windowMs:15*60000,limit:15,skip:()=>!limitRequests,standardHeaders:'draft-8',legacyHeaders:false,message:{error:'Muitas tentativas de acesso. Aguarde 15 minutos.'}});
 app.use('/api',commonLimit);
 app.get('/api/health',(req,res)=>res.json({ok:true,service:'Mapa da Comunidade',databaseConfigured:Boolean(process.env.DATABASE_URL),cloudinaryConfigured:Boolean(process.env.CLOUDINARY_CLOUD_NAME&&process.env.CLOUDINARY_API_SECRET&&process.env.CLOUDINARY_UPLOAD_PRESET)}));
 installPublicAccounts(app,db,loginLimit);
 app.post('/api/profiles',loginLimit,async(req,res)=>{const {name}=z.object({name:z.string().trim().min(1).max(80)}).parse(req.body);const result=await transaction(db(),async c=>{const p={id:randomUUID(),name,role:'citizen'};await c.query('INSERT INTO profiles(id,name,role) VALUES($1,$2,$3)',[p.id,p.name,p.role]);return newSession(c,p);});res.status(201).json(result);});
 app.post('/api/institution/session',loginLimit,async(req,res)=>{const {login,password}=z.object({login:z.string().max(100),password:z.string().max(200)}).parse(req.body);if(process.env.INSTITUTION_ENABLED!=='true')throw fail(401,'Acesso institucional desabilitado.');const operator=await accountLogin(db(),login,password,'representative');if(operator)return res.json(await newSession(db(),operator));const valid=passwordMatches(password,process.env.INSTITUTION_PASSWORD_HASH||'');if(!valid||login!==process.env.INSTITUTION_LOGIN)throw fail(401,'Credencial inválida ou acesso institucional desabilitado.');const result=await transaction(db(),async c=>{const id='00000000-0000-4000-8000-000000000001',name=(process.env.INSTITUTION_NAME||'Representante institucional').slice(0,80);await c.query("INSERT INTO profiles(id,name,role) VALUES($1,$2,'representative') ON CONFLICT(id) DO UPDATE SET name=EXCLUDED.name",[id,name]);return newSession(c,{id,name,role:'representative'});});res.json(result);});
 app.use('/api',authenticate(db));
 app.get('/api/session',(req,res)=>res.json(req.profile));
 app.delete('/api/session',async(req,res)=>{await db().query('DELETE FROM sessions WHERE token_hash=$1',[req.tokenHash]);res.json({ok:true});});
 installPrivateAccounts(app,db);
 app.get('/api/weather',async(req,res)=>{const query=z.object({lat:z.coerce.number().min(-90).max(90).optional(),lng:z.coerce.number().min(-180).max(180).optional()}).parse(req.query);if((query.lat==null)!==(query.lng==null))throw fail(400,'Informe latitude e longitude juntas.');res.json(await weather(query.lat,query.lng));});
 app.get('/api/reports',async(req,res)=>{const {rows}=await db().query('SELECT * FROM reports ORDER BY created_at DESC LIMIT 1000');const [{rows:counts},{rows:own}]=await Promise.all([db().query('SELECT report_id,count(*) AS stars FROM report_followers GROUP BY report_id'),db().query('SELECT report_id FROM report_followers WHERE profile_id=$1',[req.profile.id])]);const stars=new Map(counts.map(r=>[r.report_id,Number(r.stars)])),following=new Set(own.map(r=>r.report_id));res.json(rows.filter(r=>canRead(r,req.profile)).map(r=>({...reportJSON(r),stars:stars.get(r.id)||0,following:following.has(r.id)})));});
 app.get('/api/reports/:id',async(req,res)=>{const id=uuid.parse(req.params.id),r=await loadReport(db(),id);assertRead({moderation:r.moderation,author_id:r.authorId},req.profile);const {rows:f}=await db().query('SELECT profile_id FROM report_followers WHERE report_id=$1',[id]);res.json({...r,stars:f.length,following:f.some(x=>x.profile_id===req.profile.id)});});
 app.post('/api/uploads/sign',async(req,res)=>{
  const input=z.object({id:uuid,type:z.enum(['image/jpeg','image/png','image/webp']),size:z.number().int().min(1).max(5242880)}).parse(req.body),cfg=configureCloud();
  const publicId=`community/${req.profile.id}/${input.id}`;
  const {rows:[existing]}=await db().query('SELECT * FROM reports WHERE id=$1',[input.id]);if(existing)throw fail(409,'Esta ocorrência já foi salva. Atualize o mapa para abri-la.');
  await db().query('INSERT INTO upload_intents(id,profile_id,public_id,mime,max_bytes) VALUES($1,$2,$3,$4,$5) ON CONFLICT(id) DO NOTHING',[input.id,req.profile.id,publicId,input.type,input.size]);
  const {rows:[intent]}=await db().query('SELECT * FROM upload_intents WHERE id=$1',[input.id]);if(intent.profile_id!==req.profile.id)throw fail(403,'Upload não pertence ao perfil.');
  // Recupera upload concluído quando a resposta anterior se perdeu na rede.
  try{const asset=await cloud.api.resource(publicId,{resource_type:'image'});return res.json({existing:{public_id:publicId,version:asset.version,signature:cloud.utils.api_sign_request({public_id:publicId,version:asset.version},cfg.api_secret)}});}catch(e){if(e.error?.http_code!==404&&e.http_code!==404)throw fail(502,'Cloudinary indisponível. Tente enviar a imagem novamente.');}
  const params={timestamp:Math.floor(Date.now()/1000),public_id:publicId,overwrite:false,upload_preset:cfg.preset};res.json({url:`https://api.cloudinary.com/v1_1/${cfg.cloud_name}/image/upload`,apiKey:cfg.api_key,params,signature:cloud.utils.api_sign_request(params,cfg.api_secret)});
 });
 app.post('/api/reports',async(req,res)=>{
  const input=reportSchema.parse(req.body);const {rows:[existing]}=await db().query('SELECT * FROM reports WHERE id=$1',[input.id]);if(existing){if(existing.author_id!==req.profile.id)throw fail(403,'Ocorrência não pertence ao perfil.');return res.json(await loadReport(db(),input.id));}
  const cfg=configureCloud(),{rows:[intent]}=await db().query('SELECT * FROM upload_intents WHERE id=$1',[input.id]);
  if(!intent||intent.profile_id!==req.profile.id||intent.public_id!==input.image.public_id)throw fail(400,'Envie a imagem deste registro antes de salvar.');
  if(!cloud.utils.verify_api_response_signature(input.image.public_id,input.image.version,input.image.signature))throw fail(400,'Assinatura da imagem inválida.');
  let asset;try{asset=await cloud.api.resource(intent.public_id,{resource_type:'image'});}catch{throw fail(502,'Não foi possível confirmar a imagem. Tente salvar novamente.');}
  if(asset.resource_type!=='image'||!['jpg','jpeg','png','webp'].includes(asset.format)||asset.bytes>5242880||String(asset.version)!==String(input.image.version)||!asset.secure_url?.startsWith(`https://res.cloudinary.com/${cfg.cloud_name}/image/upload/`))throw fail(400,'A imagem enviada não é válida ou excede 5 MB.');
  await transaction(db(),async c=>{const inserted=await c.query("INSERT INTO reports(id,author_id,category,description,lat,lng,image_url,image_public_id,status) VALUES($1,$2,$3,$4,$5,$6,$7,$8,'Registrado') ON CONFLICT(id) DO NOTHING RETURNING id",[input.id,req.profile.id,input.category,input.description,input.lat,input.lng,asset.secure_url,intent.public_id]);if(inserted.rows.length)await c.query("INSERT INTO history(id,report_id,actor_id,actor_name,new_status,note) VALUES($1,$2,$3,$4,'Registrado','Registro criado.')",[randomUUID(),input.id,req.profile.id,req.profile.name]);});res.status(201).json(await loadReport(db(),input.id));
 });
 app.patch('/api/reports/:id/status',requireRole('representative'),async(req,res)=>{
  const id=uuid.parse(req.params.id),change=changeSchema.parse(req.body);
  await transaction(db(),async c=>{const {rows:[record]}=await c.query('SELECT * FROM reports WHERE id=$1 FOR UPDATE',[id]);if(!record)throw fail(404,'Ocorrência não encontrada.');if(record.moderation!=='Aprovado')throw fail(409,'Aprove a ocorrência antes de atualizar o andamento.');if(record.cancelled_at)throw fail(409,'Esta ocorrência foi cancelada pelo autor.');const {rows:[previous]}=await c.query('SELECT * FROM history WHERE id=$1',[change.id]);if(previous){if(previous.report_id!==id||previous.actor_id!==req.profile.id)throw fail(409,'Identificador de atualização já utilizado.');return;}
   await c.query('UPDATE reports SET status=$1 WHERE id=$2',[change.status,id]);
   await c.query('INSERT INTO history(id,report_id,actor_id,actor_name,previous_status,new_status,note,destination,reason,actor_organization) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[change.id,id,req.profile.id,req.profile.name,record.status,change.status,change.note,change.destination,change.reason,req.profile.organization||'']);
   await notifyReport(c,record,'Atualização na ocorrência',record.category+': '+change.status);
  });res.json(await loadReport(db(),id));
 });
 installModeration(app,db);
 installCommunityRoutes(app,db,{cloud});
 app.use((req,res)=>res.status(404).json({error:'Rota não encontrada.'}));
 app.use((err,req,res,next)=>{if(err instanceof z.ZodError)return res.status(400).json({error:err.issues.map(x=>x.message).join(' ')});if(err.type==='entity.parse.failed')return res.status(400).json({error:'JSON inválido.'});if(err.type==='entity.too.large')return res.status(413).json({error:'Solicitação muito grande.'});const status=err.status||503;if(!err.status)console.error('API error:',err.code||err.name);res.status(status).json({error:err.status?err.message:'Serviço temporariamente indisponível. Tente novamente.'});});
 return app;
}
