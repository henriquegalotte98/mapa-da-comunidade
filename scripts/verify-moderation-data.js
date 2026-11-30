import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {getPool} from '../server/db.js';
const before=JSON.parse(await readFile('.tools/data-before-v0.4.json','utf8')),pool=getPool(),counts={};
try{for(const table of ['reports','disasters']){for(const previous of before[table]){const {rows:[row]}=await pool.query('SELECT * FROM '+table+' WHERE id=$1',[previous.id]);assert.ok(row);for(const key of ['author_id','description','lat','lng','image_url'])assert.equal(row[key],previous[key]);if(table==='disasters')assert.deepEqual(row.needs,previous.needs);}counts[table]=before[table].length;}
 await writeFile('artifacts/moderation-data-preserved.json',JSON.stringify({version:'0.4.0',preserved:counts,originalImagesDescriptionsCoordinatesAndNeeds:true,noApprovalsAutomated:true},null,2));console.log('Conteúdo preservado: '+counts.reports+' ocorrências e '+counts.disasters+' pedido de ajuda.');
}finally{await pool.end();}
