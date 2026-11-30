export const CATEGORIES = ['Descarte irregular', 'Alagamento', 'Buraco na via', 'Iluminação pública', 'Outros'];
export const STATUSES = ['Registrado', 'Em análise', 'Em atendimento', 'Encaminhado', 'Resolvido', 'Encerrado sem solução'];
export const STATUS_META={
 'Registrado':{key:'registered',color:'#2878d1',symbol:'!'},'Em análise':{key:'analysis',color:'#c28714',symbol:'?'},
 'Em atendimento':{key:'working',color:'#8051c7',symbol:'+'},'Encaminhado':{key:'forwarded',color:'#008b99',symbol:'›'},
 'Resolvido':{key:'resolved',color:'#19845b',symbol:'✓'},'Encerrado sem solução':{key:'closed',color:'#6b7180',symbol:'×'}
};
export const DISASTER_KINDS=['Incêndio','Destelhamento','Desabamento','Alagamento','Ressaca','Vendaval','Furacão','Tsunami','Terremoto','Outros'];
export const NEED_CATEGORIES=['Água','Alimentos','Roupas','Abrigo','Materiais','Mão de obra','Higiene','Outros'];
export function validateChange(status, note = '', destination = '', reason = '') {
  if (!STATUSES.includes(status)) throw new Error('Status inválido.');
  if (status === 'Encaminhado' && !destination.trim()) throw new Error('Informe o órgão de destino.');
  if (status === 'Encerrado sem solução' && !reason.trim()) throw new Error('Informe o motivo do encerramento.');
  if ([note, destination, reason].some(x => x.length > 1000)) throw new Error('Use até 1.000 caracteres por campo.');
}
export function validateReport(r) {
  if (!CATEGORIES.includes(r.category)) throw new Error('Selecione uma categoria.');
  if (!r.description?.trim() || r.description.length > 500) throw new Error('Descreva o problema em até 500 caracteres.');
  if (!Number.isFinite(r.lat) || !Number.isFinite(r.lng) || Math.abs(r.lat)>90 || Math.abs(r.lng)>180) throw new Error('Marque uma posição válida no mapa.');
  if (!r.image) throw new Error('Adicione uma imagem.');
}
