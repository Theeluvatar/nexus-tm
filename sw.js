const CACHE='nexus-shell-v08';
const SHELL=['./index.html','./manifest.webmanifest','./icons/nexus-192.svg','./icons/nexus-512.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('nexus-shell-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;const allowed=SHELL.map(p=>new URL(p,self.registration.scope).href);if(e.request.mode==='navigate'&&(u.href===self.registration.scope||allowed.includes(u.href))){e.respondWith(fetch(e.request).catch(()=>caches.match(new URL('./index.html',self.registration.scope).href)));return;}if(allowed.includes(u.href))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
