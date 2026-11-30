import {writeFile} from 'node:fs/promises';
import {getPool} from '../server/db.js';
const pool=getPool();try{const {rows:reports}=await pool.query('SELECT * FROM reports'),{rows:disasters}=await pool.query('SELECT * FROM disasters');await writeFile('.tools/data-before-v0.4.json',JSON.stringify({at:new Date().toISOString(),reports,disasters},null,2));console.log('Backup privado anterior à moderação salvo; '+reports.length+' ocorrências e '+disasters.length+' pedidos de ajuda.');}finally{await pool.end();}
