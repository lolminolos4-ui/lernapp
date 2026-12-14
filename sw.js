// Bei jedem Update die Versionsnummer erhöhen
const V='lernapp-v32';
const A=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
// Beim Installieren den Browser-Zwischenspeicher übergehen, damit wirklich die neuen Dateien kommen
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(A.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
const frisch=e.request.mode==='navigate'||/\.(html|js|webmanifest)$/.test(new URL(e.request.url).pathname);
const hol=frisch?fetch(e.request.url,{cache:'reload',credentials:'same-origin'}):fetch(e.request);
e.respondWith(hol.then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))))});
