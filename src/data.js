import {demo} from './demo.js';
import {demoRequest} from './demo-community.js';
import {cacheGet,cacheSet,saveDraft,deleteDraft,listDrafts} from './local.js';
export const online=Boolean(window.APP_CONFIG.apiBase);
const key=`mapa-session:${window.APP_CONFIG.apiBase||'demo'}`;
const savedKey=key+':profiles';
export const getSession=()=>JSON.parse(localStorage.getItem(key)||'null');
export function setSession(p){if(p){const {recoveryCode,...safe}=p;localStorage.setItem(key,JSON.stringify(safe));}else localStorage.removeItem(key);}
export let connected=navigator.onLine;
function connection(value){connected=value;window.dispatchEvent(new CustomEvent('connection-status',{detail:value}));}
export async function request(path,options={}) {
  const {auth=getSession(),...fetchOptions}=options;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try {
    const response=await fetch(window.APP_CONFIG.apiBase+path,{...fetchOptions,signal:controller.signal,headers:{'Content-Type':'application/json',...(auth?.token?{Authorization:`Bearer ${auth.token}`} :{}),...fetchOptions.headers}});
    connection(true);const data=await response.json();if(!response.ok)throw Object.assign(new Error(data.error||'Falha na solicitação.'),{status:response.status,network:response.status>=500||response.status===429});return data;
  } catch(e){if(e.name==='AbortError'||e.name==='TimeoutError'||e instanceof TypeError){connection(false);throw Object.assign(new Error('Sem conexão com o servidor. Os rascunhos continuam guardados no aparelho.'),{network:true});}if(e.network)connection(false);throw e;}finally{clearTimeout(timer);}
}
function remember(p){const {recoveryCode,...safe}=p;const saved=JSON.parse(localStorage.getItem(savedKey)||'[]');localStorage.setItem(savedKey,JSON.stringify([...saved.filter(x=>x.id!==p.id),safe]));return p;}
async function cached(path){const cacheKey=key+':moderation-v4:'+getSession()?.id+':'+path;try{const value=await request(path);await cacheSet(cacheKey,value);return value;}catch(e){if(e.network){const value=await cacheGet(cacheKey);if(value!==undefined)return path.startsWith('/weather')?{...value,available:false,stale:true,error:'Sem conexão para atualizar. Os dados são da última consulta disponível.'}:value;}throw e;}}
export const data={
  profiles:()=>online?Promise.resolve(JSON.parse(localStorage.getItem(savedKey)||'[]')):demo.profiles(),
  createProfile:async name=>online?remember(await request('/profiles',{method:'POST',body:JSON.stringify({name})})):demo.createProfile(name),
  register:async input=>remember(await request('/auth/register',{method:'POST',body:JSON.stringify(input)})),
  login:async input=>remember(await request('/auth/login',{method:'POST',body:JSON.stringify(input)})),
  recover:async input=>remember(await request('/auth/recover',{method:'POST',body:JSON.stringify(input)})),
  call:(path,options={})=>online?(!options.method||options.method==='GET'?cached(path):request(path,options)):demoRequest(path,options,getSession()),
  institution:async(login,password)=>online?request('/institution/session',{method:'POST',body:JSON.stringify({login,password})}):demo.institution(),
  list:()=>online?cached('/reports'):demo.list(),get:id=>online?cached('/reports/'+id):demo.get(id),
  create:(p,r)=>online?request('/reports',{method:'POST',body:JSON.stringify(r)}):demo.create(p,r),
  update:(p,id,c)=>online?request('/reports/'+id+'/status',{method:'PATCH',body:JSON.stringify(c)}):demo.update(p,id,c),
  upload:async(file,id,auth=getSession())=>{
    const signed=await request('/uploads/sign',{method:'POST',body:JSON.stringify({id,type:file.type,size:file.size}),auth});
    if(signed.existing)return signed.existing;
    const form=new FormData();form.append('file',file);for(const [k,v] of Object.entries(signed.params))form.append(k,String(v));form.append('signature',signed.signature);form.append('api_key',signed.apiKey);
    let response;try{response=await fetch(signed.url,{method:'POST',body:form,signal:AbortSignal.timeout(60000)});}catch{connection(false);throw Object.assign(new Error('Falha de conexão ao enviar a imagem. O rascunho foi mantido.'),{network:true});}
    const uploaded=await response.json();if(!response.ok)throw Object.assign(new Error('Não foi possível enviar a imagem. Tente novamente.'),{network:response.status>=500});
    return {public_id:uploaded.public_id,version:uploaded.version,signature:uploaded.signature};
  }
};
let flushing=false;
export async function sendDraft(job){
 const session=getSession();if(!session||session.id!==job.profileId)throw new Error('Retome o perfil que criou o rascunho.');
 const payload={...job.payload};
 if(online){if(payload.image&&!job.uploaded){const blob=await(await fetch(payload.image)).blob();job.uploaded=await data.upload(blob,job.id,session);await saveDraft(job);}payload.image=payload.image?job.uploaded:null;if(getSession()?.id!==session.id)throw new Error('Perfil alterado durante o envio. Retome o perfil original.');return request(job.kind==='disaster'?'/disasters':'/reports',{method:'POST',body:JSON.stringify(payload),auth:session});}
 return job.kind==='disaster'?data.call('/disasters',{method:'POST',body:JSON.stringify(payload)}):data.create(session,payload);
}
export async function submitDraft(job){job.state='pending';await saveDraft(job);try{const record=await sendDraft(job);await deleteDraft(job.id);return {record,queued:false};}catch(e){if(e.network)return {queued:true};job.state='draft';job.error=e.message;await saveDraft(job);throw e;}}
export async function flushDrafts(){if(flushing||!online||!navigator.onLine||!getSession())return;flushing=true;try{const profile=getSession();for(const job of await listDrafts(profile.id,window.APP_CONFIG.apiBase)){if(job.state!=='pending'||getSession()?.id!==profile.id)continue;try{await sendDraft(job);await deleteDraft(job.id);window.dispatchEvent(new CustomEvent('draft-sent',{detail:job}));}catch(e){if(e.network)break;job.state='draft';job.error=e.message;await saveDraft(job);}}}finally{flushing=false;}}
window.addEventListener('online',()=>{connection(true);flushDrafts().catch(()=>{});});window.addEventListener('offline',()=>connection(false));
