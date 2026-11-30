import {readFile,readdir} from 'node:fs/promises';
import {getPool,transaction} from '../server/db.js';
const pool=getPool();try{const dir=new URL('../migrations/',import.meta.url);for(const file of (await readdir(dir)).filter(f=>f.endsWith('.sql')).sort()){await transaction(pool,c=>readFile(new URL(file,dir),'utf8').then(sql=>c.query(sql)));console.log('Migração aplicada: '+file);}}finally{await pool.end();}
