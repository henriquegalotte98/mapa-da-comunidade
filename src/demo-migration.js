// Remove somente exemplos conhecidos e fixtures criadas pela nossa automação.
// Registros manuais também têm demo=true e devem continuar preservados.
export const CLEANUP_VERSION=1;
export function removeLegacyExamples(state){
 if((state.cleanupVersion||0)>=CLEANUP_VERSION)return false;
 state.reports=state.reports.filter(r=>!(
  r.authorId==='demo-seed'||['demo-descarte','demo-buraco'].includes(r.id)||
  (r.demo&&r.description==='Teste no Android físico: imagem de demonstração e posição manual.'&&state.profiles.some(p=>p.id===r.authorId&&p.name==='Teste Android'))||
  (r.demo&&r.description==='Água acumulada na esquina. Teste manual.'&&state.profiles.some(p=>p.id===r.authorId&&p.name==='Ana'))
 ));
 state.cleanupVersion=CLEANUP_VERSION;return true;
}
