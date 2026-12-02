// Integrantes informados pelo proprietário. Acrescente o sexto membro quando seus dados forem enviados.
// photo aceita um caminho local em /media/team/; null mantém o avatar de iniciais.
export const members = [
 {name:'Davi Ocker de Oliveira',linkedin:'https://www.linkedin.com/in/davi-ocker-de-oliveira-01a9bb22b/',initials:'DO',photo:null},
 {name:'Alexandre',linkedin:'https://www.linkedin.com/in/alexandredevsc/',initials:'A',photo:null},
 {name:'Jonathan Muller',linkedin:'https://www.linkedin.com/in/jonathanmuller01/',initials:'JM',photo:null},
 {name:'Henrique Galotte',linkedin:'https://www.linkedin.com/in/henrique-galotte/',initials:'HG',photo:null},
 {name:'Otávio Mendes',linkedin:'https://www.linkedin.com/in/otavio-mendess/',initials:'OM',photo:null}
];

export function renderMembers(container){
 for(const member of members){
  const item=document.createElement('li'),link=document.createElement('a');
  link.className='member-card';link.href=member.linkedin;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label',`Ver LinkedIn de ${member.name}`);
  const avatar=document.createElement('span');avatar.className='member-avatar';avatar.setAttribute('aria-hidden','true');avatar.textContent=member.initials;
  if(member.photo){const img=document.createElement('img');img.src=member.photo;img.alt='';img.width=160;img.height=160;img.loading='lazy';img.addEventListener('error',()=>img.remove(),{once:true});avatar.append(img);}
  const name=document.createElement('h3');name.textContent=member.name;
  const network=document.createElement('span');network.className='member-link';
  const badge=document.createElement('span');badge.className='linkedin-badge';badge.setAttribute('aria-hidden','true');badge.textContent='in';
  network.append(badge,document.createTextNode(' LinkedIn'));link.append(avatar,name,network);item.append(link);container.append(item);
 }
}
