'use strict';
const prefix='ay-planner-offline-', cache=prefix+'2027-v7', root=new URL('./',self.location.href);
const files=['./','./manifest.webmanifest','./personal.webmanifest','./icon-modern-192.png','./icon-modern-512.png'].map(p=>new URL(p,root).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(prefix)&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
const req=e.request,u=new URL(req.url);
if(req.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
if(req.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===root.pathname+'index.html')){
e.respondWith(fetch(req).then(r=>r.ok?r:caches.open(cache).then(c=>c.match(root.href)).then(v=>v||r)).catch(()=>caches.open(cache).then(c=>c.match(root.href))));return}
if(files.includes(u.href))e.respondWith(caches.open(cache).then(c=>c.match(req)).then(r=>r||fetch(req)));
});
