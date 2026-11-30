const CACHE='__CACHE_NAME__';
const FILES=__PRECACHE_FILES__;
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mapa-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api')||url.pathname.startsWith('/downloads'))return;
 if(!['/','/app.html','/index.html','/config.js'].includes(url.pathname)&&!url.pathname.startsWith('/assets/'))return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(event.request,copy)).catch(()=>{}));}return response;}).catch(async()=>{const cached=await caches.match(event.request,{ignoreSearch:true,ignoreVary:true});if(cached)return cached;return new Response('Sem conexão. Abra o aplicativo uma vez com internet para preparar o acesso offline.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}));
});
