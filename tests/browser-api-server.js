// API inteiramente em memória para os testes de navegador. Não carrega o .env real.
import {readFile,readdir} from 'node:fs/promises';
import {scryptSync} from 'node:crypto';
import {newDb,DataType} from 'pg-mem';
import {createApp} from '../server/app.js';
import {v2 as cloudinary} from 'cloudinary';
const memory=newDb();memory.public.registerFunction({name:'trim',args:[DataType.text],returns:DataType.text,implementation:x=>x.trim()});memory.public.registerFunction({name:'length',args:[DataType.text],returns:DataType.integer,implementation:x=>x.length});const dir=new URL('../migrations/',import.meta.url);for(const f of (await readdir(dir)).filter(f=>f.endsWith('.sql')).sort())memory.public.none(await readFile(new URL(f,dir),'utf8'));
const {Pool}=memory.adapters.createPg(),pool=new Pool(),salt='browser-test-only';process.env.INSTITUTION_ENABLED='true';process.env.INSTITUTION_LOGIN='banca';process.env.INSTITUTION_PASSWORD_HASH=salt+':'+scryptSync('browser-test-password',salt,64).toString('hex');
process.env.ALLOWED_ORIGINS='http://127.0.0.1:5173,http://127.0.0.1:4173';
Object.assign(process.env,{CLOUDINARY_CLOUD_NAME:'isolated-test',CLOUDINARY_API_KEY:'test',CLOUDINARY_API_SECRET:'test-secret',CLOUDINARY_UPLOAD_PRESET:'test-signed'});
const cloud={utils:cloudinary.utils,api:{resource:async id=>({resource_type:'image',format:'jpg',bytes:1000,version:123,secure_url:`https://res.cloudinary.com/isolated-test/image/upload/v123/${id}.jpg`})}};
createApp({pool,cloud,limitRequests:false}).listen(3002,'127.0.0.1',()=>console.log('API isolada para testes: http://127.0.0.1:3002'));
