const database=()=>new Promise((resolve,reject)=>{const r=indexedDB.open('mapa-community-local-v3',1);r.onupgradeneeded=()=>{r.result.createObjectStore('drafts',{keyPath:'id'});r.result.createObjectStore('cache');};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
async function operation(store,mode,fn){const db=await database();return new Promise((resolve,reject)=>{const tx=db.transaction(store,mode);let result;try{const r=fn(tx.objectStore(store));if(r)r.onsuccess=()=>{result=r.result;};}catch(e){db.close();reject(e);return;}tx.oncomplete=()=>{db.close();resolve(result);};tx.onerror=()=>{db.close();reject(new Error('Não foi possível guardar os dados no aparelho. Verifique o espaço disponível.'));};});}
export const saveDraft=d=>operation('drafts','readwrite',s=>s.put({...d,updatedAt:new Date().toISOString()}));
export const deleteDraft=id=>operation('drafts','readwrite',s=>s.delete(id));
export const getDraft=id=>operation('drafts','readonly',s=>s.get(id));
export async function listDrafts(profileId,base){return (await operation('drafts','readonly',s=>s.getAll())).filter(d=>d.profileId===profileId&&d.base===base).sort((a,b)=>new Date(b.updatedAt)-new Date(a.updatedAt));}
export const cacheGet=key=>operation('cache','readonly',s=>s.get(key));
export const cacheSet=(key,value)=>operation('cache','readwrite',s=>s.put(value,key));
