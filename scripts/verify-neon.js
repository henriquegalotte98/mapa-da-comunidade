// Verificação real do banco, sem deixar perfis ou ocorrências de teste persistidos.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {getPool} from '../server/db.js';
const pool=getPool();let client;
try {
 client=await pool.connect();assert.ok(client.connection.ssl,'A conexão precisa usar TLS.');
 await client.query('BEGIN');
 const citizen=randomUUID(),rep=randomUUID(),report=randomUUID();
 await client.query('INSERT INTO profiles(id,name,role) VALUES($1,$2,$3),($4,$5,$6)',[citizen,'Teste transacional temporário','citizen',rep,'Representante temporário','representative']);
 await client.query("INSERT INTO reports(id,author_id,category,description,lat,lng,image_url,image_public_id,status) VALUES($1,$2,'Outros','Fixture temporária para verificar transações',-23.55,-46.63,$3,$4,'Registrado')",[report,citizen,'https://example.invalid/fixture.jpg','temporary-verification/'+report]);
 await client.query("INSERT INTO history(id,report_id,actor_id,actor_name,new_status,note) VALUES($1,$2,$3,'Teste temporário','Registrado','Criação temporária')",[randomUUID(),report,citizen]);
 await client.query('SAVEPOINT before_invalid_history');
 await client.query("UPDATE reports SET status='Encaminhado' WHERE id=$1",[report]);
 let constraintBlocked=false;
 try{await client.query("INSERT INTO history(id,report_id,actor_id,actor_name,previous_status,new_status) VALUES($1,$2,$3,'Representante temporário','Registrado','Encaminhado')",[randomUUID(),report,rep]);}catch(e){assert.equal(e.code,'23514');constraintBlocked=true;}
 assert.ok(constraintBlocked,'O banco deve exigir destino no encaminhamento.');
 await client.query('ROLLBACK TO SAVEPOINT before_invalid_history');
 assert.equal((await client.query('SELECT status FROM reports WHERE id=$1',[report])).rows[0].status,'Registrado');
 assert.equal(Number((await client.query('SELECT count(*) FROM history WHERE report_id=$1',[report])).rows[0].count),1);
 const before=(await client.query('SELECT status FROM reports WHERE id=$1 FOR UPDATE',[report])).rows[0].status;
 await client.query("UPDATE reports SET status='Em atendimento' WHERE id=$1",[report]);
 await client.query("INSERT INTO history(id,report_id,actor_id,actor_name,previous_status,new_status,note) VALUES($1,$2,$3,'Representante temporário',$4,'Em atendimento','Teste de atendimento temporário')",[randomUUID(),report,rep,before]);
 assert.equal((await client.query('SELECT status FROM reports WHERE id=$1',[report])).rows[0].status,'Em atendimento');
 assert.equal(Number((await client.query('SELECT count(*) FROM history WHERE report_id=$1',[report])).rows[0].count),2);
 await client.query('ROLLBACK');
 assert.equal((await client.query('SELECT id FROM reports WHERE id=$1',[report])).rowCount,0);
 assert.equal((await client.query('SELECT id FROM profiles WHERE id IN ($1,$2)',[citizen,rep])).rowCount,0);
 const result={passed:true,tls:true,migrationApplied:true,statusAndHistory:true,requiredDestinationConstraint:true,rollbackRestoredPreviousStatus:true,temporaryDataRemoved:true,cloudinaryRealUpload:false};
 await mkdir('artifacts',{recursive:true});await writeFile('artifacts/neon-verification.json',JSON.stringify(result,null,2));console.log('Neon: TLS, tabelas, status/histórico e rollback verificados. Nenhum dado de teste permaneceu salvo.');
}catch(e){if(client)await client.query('ROLLBACK').catch(()=>{});console.error('Falha na verificação do Neon:',e.code||e.name);process.exitCode=1;}finally{client?.release();await pool.end();}
