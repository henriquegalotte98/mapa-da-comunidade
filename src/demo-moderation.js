export const demoCanRead=(r,p)=>r.moderation==='Aprovado'||r.authorId===p?.id||p?.role==='representative';
export function demoNotify(s,r,title,body,kind='status',disaster=false){s.notifications??=[];for(const id of new Set([r.authorId,...(!disaster?(r.followers||[]):[])]))s.notifications.unshift({id:crypto.randomUUID(),profileId:id,kind,title,body,...(disaster?{disasterId:r.id}:{reportId:r.id}),createdAt:new Date().toISOString(),readAt:null});}
export function demoModerate(s,parts,input,p,method){
 const kind=parts[0],action=parts[2];if(!['reports','disasters'].includes(kind)||!['moderation','follow','deadline','response'].includes(action))return null;
 const r=s[kind].find(x=>x.id===parts[1]);if(!r)throw new Error('Registro não encontrado.');
 if(action==='follow'){if(r.moderation!=='Aprovado'||r.cancelledAt)throw new Error('Ocorrência não publicada.');r.followers??=[];r.followers=r.followers.filter(x=>x!==p.id);if(input.following)r.followers.push(p.id);return {following:input.following};}
 if(p.role!=='representative')throw new Error('Apenas moderadores podem classificar.');
 if(action==='moderation'){
  if(r.moderation!=='Pendente')throw new Error('Registro já moderado.');if(input.decision==='Aprovado'&&kind==='disasters'&&!['Presencial','Videochamada'].includes(input.method))throw new Error('Informe o método da validação.');
  r.moderation=input.decision;r.moderationNote=input.note;
  if(kind==='reports'){r.category=input.category;if(input.decision==='Aprovado'){r.approvedAt=new Date().toISOString();r.responseDueAt=new Date(Date.now()+(input.hours||48)*3600000).toISOString();}}
  else if(input.decision==='Aprovado'){r.verificationMethod=input.method;r.verifiedAt=new Date().toISOString();}
  demoNotify(s,r,'Moderação: '+input.decision,input.note,'moderation',kind==='disasters');return {ok:true};
 }
 if(r.moderation!=='Aprovado'||r.cancelledAt)throw new Error('Aprove o registro antes de atualizar.');
 if(action==='response'){if(r.respondedAt)return r;r.respondedAt=new Date().toISOString();r.responseNote=input.note;demoNotify(s,r,'O órgão respondeu à ocorrência',input.note);}
 if(action==='deadline'){r.responseDueAt=new Date(new Date(r.approvedAt).getTime()+input.hours*3600000).toISOString();demoNotify(s,r,'Prazo atualizado',input.note,'deadline');}
 r.history.push({id:input.id||crypto.randomUUID(),from:r.status,to:r.status,at:new Date().toISOString(),actor:p.name,simulated:true,note:input.note});return r;
}
