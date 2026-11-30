import {demoCanRead,demoNotify} from './demo-moderation.js';
const session=()=>JSON.parse(localStorage.getItem('mapa-session:demo')||'null');
import {validateReport, validateChange} from './domain.js';
import {CLEANUP_VERSION,removeLegacyExamples} from './demo-migration.js';
const DB_NAME = 'mapa-comunidade-demo-v1';
const db = () => new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
export async function demoStore(change) {
  const database=await db();
  return new Promise((resolve,reject)=>{
    const tx=database.transaction('state','readwrite'), s=tx.objectStore('state'); let result;
    const req=s.get('data');
    req.onsuccess=()=>{try {const state=req.result||initialState();let migrated=removeLegacyExamples(state);if(!state.moderationV4){for(const r of [...state.reports,...(state.disasters||[])])r.moderation='Pendente';state.moderationV4=true;migrated=true;}result=change?change(state):state; if(change||migrated||!req.result)s.put(state,'data');}catch(e){reject(e);tx.abort();}};
    tx.oncomplete=()=>{database.close();resolve(structuredClone(result));};
    tx.onerror=()=>{database.close();reject(new Error('Não foi possível guardar os dados. Verifique o espaço disponível no aparelho.'));};
  });
}
function initialState(){
  return {cleanupVersion:CLEANUP_VERSION,profiles:[{id:'demo-institution',name:'Banca · órgão público',role:'representative'}],reports:[]};
}
export const demo = {
  profiles:async()=> (await demoStore()).profiles.filter(p=>p.role==='citizen'),
  createProfile:async name=> demoStore(s=>{const p={id:crypto.randomUUID(),name,role:'citizen'};s.profiles.push(p);return p;}),
  institution:async()=> (await demoStore(s=>s)).profiles.find(p=>p.role==='representative'),
  list:async()=> (await demoStore(s=>s)).reports.filter(r=>demoCanRead(r,session())).map(r=>({...r,stars:r.followers?.length||0,following:r.followers?.includes(session()?.id)||false})),
  get:async id=>{const r=(await demoStore()).reports.find(r=>r.id===id);if(!r||!demoCanRead(r,session()))throw new Error('Ocorrência não encontrada.');return {...r,stars:r.followers?.length||0,following:r.followers?.includes(session()?.id)||false};},
  create:async(p,r)=>{validateReport(r);return demoStore(s=>{if(!s.profiles.some(x=>x.id===p.id))throw new Error('Entre com um perfil para registrar.');const existing=s.reports.find(x=>x.id===r.id);if(existing)return existing;const now=new Date().toISOString();const record={...r,authorId:p.id,status:'Registrado',moderation:'Pendente',demo:true,createdAt:now,history:[{id:crypto.randomUUID(),from:null,to:'Registrado',at:now,actor:p.name,simulated:true,note:'Registro criado.'}]};s.reports.unshift(record);return record;});},
  update:async(p,id,c)=>{validateChange(c.status,c.note,c.destination,c.reason);return demoStore(s=>{const actor=s.profiles.find(x=>x.id===p.id);if(actor?.role!=='representative')throw new Error('Apenas representantes podem alterar o status.');const r=s.reports.find(x=>x.id===id);if(!r)throw new Error('Ocorrência não encontrada.');if(r.moderation!=='Aprovado')throw new Error('Aprove a ocorrência antes de atualizar o andamento.');if(r.history.some(h=>h.id===c.id))return r;r.history.push({id:c.id,from:r.status,to:c.status,at:new Date().toISOString(),actor:actor.name,simulated:true,note:c.note,destination:c.destination,reason:c.reason});r.status=c.status;demoNotify(s,r,'Atualização na ocorrência',r.category+': '+c.status);return r;});}
};
