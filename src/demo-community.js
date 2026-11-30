import {demoCanRead,demoModerate} from './demo-moderation.js';
import {demoStore} from './demo.js';
export async function demoRequest(path,{method='GET',body}={},profile){
 const input=body?JSON.parse(body):{},parts=path.split('?')[0].split('/').filter(Boolean),now=()=>new Date().toISOString();
 return demoStore(s=>{
  for(const k of ['disasters','offers','conversations','messages','notifications'])s[k]??=[];
  const moderated=demoModerate(s,parts,input,profile,method);if(moderated)return moderated;
  const disaster=()=>{const d=s.disasters.find(d=>d.id===parts[1]);if(!d||!demoCanRead(d,profile))throw new Error('Publicação não encontrada.');return d;};
  const conversation=()=>{const c=s.conversations.find(c=>c.id===parts[1]);if(!c||![c.ownerId,c.helperId].includes(profile.id))throw new Error('Você não participa desta conversa.');return c;};
  if(parts[0]==='account')return {...profile,login:null,canManageOperators:false};
  if(parts[0]==='notifications'){if(method==='GET')return s.notifications.filter(n=>n.profileId===profile.id);for(const n of s.notifications)if(n.profileId===profile.id&&(!input.id||n.id===input.id))n.readAt=now();return {ok:true};}
  if(parts[0]==='weather')return {available:false,alerts:[],source:'INMET',sourceUrl:'https://avisos.inmet.gov.br/',regional:false,error:'Os avisos oficiais precisam do modo conectado.'};
  if(parts[0]==='disasters'){
   if(parts.length===1&&method==='GET')return s.disasters.filter(d=>demoCanRead(d,profile));
   if(parts.length===1){const existing=s.disasters.find(d=>d.id===input.id);if(existing)return existing;const d={...input,authorId:profile.id,author:profile.name,status:'Aberta',moderation:'Pendente',createdAt:now()};s.disasters.unshift(d);return d;}
   const d=disaster();
   if(parts[2]==='close'){if(d.authorId!==profile.id)throw new Error('Somente o autor pode encerrar.');d.status='Encerrada';return {ok:true};}
   if(parts[2]==='offers'){if(d.moderation!=='Aprovado')throw new Error('Aguarde a validação do moderador.');
    if(d.authorId===profile.id)throw new Error('Você é o autor deste pedido.');if(d.status!=='Aberta')throw new Error('Publicação encerrada.');let c=s.conversations.find(c=>c.disasterId===d.id&&c.helperId===profile.id);if(!c){c={id:crypto.randomUUID(),disasterId:d.id,ownerId:d.authorId,helperId:profile.id,title:d.title};s.conversations.push(c);}if(!s.offers.some(o=>o.id===input.id)){s.offers.push({...input,disasterId:d.id,helperId:profile.id,helper:profile.name,status:'Oferecida',conversationId:c.id});s.messages.push({id:input.id,seq:s.messages.length+1,conversationId:c.id,senderId:profile.id,sender:profile.name,content:'Oferta: '+input.description,createdAt:now()});}return {id:input.id,conversationId:c.id};
   }
   const offers=s.offers.filter(o=>o.disasterId===d.id);return {...d,offerCount:offers.length,offers:offers.filter(o=>d.authorId===profile.id||o.helperId===profile.id)};
  }
  if(parts[0]==='offers'){const o=s.offers.find(o=>o.id===parts[1]);const d=s.disasters.find(d=>d.id===o?.disasterId);if(!o||(input.status==='Cancelada'?o.helperId!==profile.id:d.authorId!==profile.id))throw new Error('Ação não permitida.');o.status=input.status;return {ok:true};}
  if(parts[0]==='conversations'){
   if(parts.length===1)return s.conversations.filter(c=>[c.ownerId,c.helperId].includes(profile.id)).map(c=>({...c,other:s.profiles.find(p=>p.id===(c.ownerId===profile.id?c.helperId:c.ownerId))?.name||'Participante',preview:s.messages.filter(m=>m.conversationId===c.id).at(-1)?.content||'',unread:0}));
   const c=conversation();if(parts[2]==='read')return {ok:true};
   if(method==='GET')return s.messages.filter(m=>m.conversationId===c.id&&m.seq>Number(new URLSearchParams(path.split('?')[1]).get('after')||0));
   if(!s.messages.some(m=>m.id===input.id))s.messages.push({...input,seq:s.messages.length+1,conversationId:c.id,senderId:profile.id,sender:profile.name,createdAt:now()});return {ok:true};
  }
  if(parts[0]==='reports'){const r=s.reports.find(r=>r.id===parts[1]);if(!r||r.authorId!==profile.id)throw new Error('Somente o autor pode alterar.');if(parts[2]==='corrections'){r.corrections??=[];if(!r.corrections.some(c=>c.id===input.id))r.corrections.push({...input,actor:profile.name,at:now()});}else{r.cancelledAt=now();r.cancelReason=input.reason;}return r;}
  throw new Error('Esta opção precisa do ambiente conectado.');
 });
}
