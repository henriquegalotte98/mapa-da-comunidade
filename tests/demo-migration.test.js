import test from 'node:test';
import assert from 'node:assert/strict';
import {removeLegacyExamples,CLEANUP_VERSION} from '../src/demo-migration.js';
test('limpeza remove exemplos antigos e fixtures, preservando registros manuais e perfis',()=>{
 const state={profiles:[{id:'person',name:'Pessoa'},{id:'automation',name:'Teste Android'}],reports:[
  {id:'demo-descarte',authorId:'demo-seed'},
  {id:'fixture',authorId:'automation',demo:true,description:'Teste no Android físico: imagem de demonstração e posição manual.'},
  {id:'manual',authorId:'person',demo:true,description:'Problema que registrei manualmente'}
 ]};
 assert.equal(removeLegacyExamples(state),true);assert.deepEqual(state.reports.map(r=>r.id),['manual']);assert.equal(state.profiles.length,2);assert.equal(state.cleanupVersion,CLEANUP_VERSION);assert.equal(removeLegacyExamples(state),false);
});
