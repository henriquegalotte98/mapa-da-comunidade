import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
export default defineConfig({plugins:[{name:'community-offline-shell',apply:'build',closeBundle(){const files=['/','/app.html','/config.js',...readdirSync('dist/assets').map(f=>'/assets/'+f)];const version=createHash('sha256').update(files.join('|')).digest('hex').slice(0,12);const template=readFileSync('src/sw-template.js','utf8').replace('__CACHE_NAME__','mapa-shell-'+version).replace('__PRECACHE_FILES__',JSON.stringify(files));writeFileSync('dist/sw.js',template);}}],build:{rollupOptions:{input:{landing:resolve('index.html'),app:resolve('app.html')}}},server:{proxy:{'/api':'http://127.0.0.1:3001'}}});
