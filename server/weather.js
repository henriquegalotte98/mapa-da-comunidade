const ENDPOINT='https://apiprevmet3.inmet.gov.br/avisos/ativos';
let cache;
export function pointInRing(lat,lng,ring){let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const [x,y]=ring[i],[xx,yy]=ring[j];if(((y>lat)!==(yy>lat))&&(lng<(xx-x)*(lat-y)/(yy-y)+x))inside=!inside;}return inside;}
function contains(lat,lng,geometry){if(!geometry)return false;const polygons=geometry.type==='MultiPolygon'?geometry.coordinates:geometry.type==='Polygon'?[geometry.coordinates]:[];return polygons.some(rings=>rings.length&&pointInRing(lat,lng,rings[0])&&!rings.slice(1).some(r=>pointInRing(lat,lng,r)));}
function geometry(raw){if(raw&&typeof raw==='object')return raw;let text=raw;for(let i=0;i<3&&typeof text==='string';i++){try{text=JSON.parse(text);}catch{try{text=JSON.parse(text.replace(/\\"/g,'"'));}catch{return null;}}}return text;}
export function normalizeWeather(input,now=Date.now()){
 const rows=[...(Array.isArray(input.hoje)?input.hoje:[]),...(Array.isArray(input.futuro)?input.futuro:[])];const unique=new Map();
 for(const r of rows){const startsAt=r.data_inicio?.slice(0,10)+'T'+(r.hora_inicio||'00:00')+':00-03:00',endsAt=r.data_fim?.slice(0,10)+'T'+(r.hora_fim||'23:59')+':00-03:00';if(!Number.isFinite(Date.parse(endsAt))||Date.parse(endsAt)<now)continue;unique.set(r.codigo||r.id,{id:String(r.id),event:String(r.descricao||'Aviso meteorológico'),severity:String(r.severidade||'Aviso'),startsAt,endsAt,regions:String(r.estados||''),description:Array.isArray(r.riscos)?r.riscos.join(' '):'',instructions:Array.isArray(r.instrucoes)?r.instrucoes:[],source:'INMET',url:'https://apiprevmet3.inmet.gov.br/avisos/rss/'+Number(r.id),geometry:geometry(r.poligono)});}
 return [...unique.values()];
}
export async function weather(lat,lng){let available=true,error='';if(!cache||Date.now()-cache.at>300000){try{const response=await fetch(ENDPOINT,{signal:AbortSignal.timeout(10000),headers:{Accept:'application/json'}});if(!response.ok)throw new Error('Fonte indisponível');const data=await response.json();if(!Array.isArray(data.hoje)||!Array.isArray(data.futuro))throw new Error('Formato inesperado');cache={at:Date.now(),alerts:normalizeWeather(data)};}catch{available=false;error='Não foi possível atualizar os avisos do INMET. Consulte a fonte oficial.';}}
 const alerts=(cache?.alerts||[]).filter(a=>Date.parse(a.endsAt)>=Date.now()).filter(a=>lat==null||contains(lat,lng,a.geometry)).map(({geometry,...a})=>a);
 return {available,stale:!available,source:'INMET',sourceUrl:'https://avisos.inmet.gov.br/',updatedAt:cache?new Date(cache.at).toISOString():null,regional:lat!=null,alerts,error};
}
