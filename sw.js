const C='pocket-4';
const LIB=/^https:\/\/(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net)\//;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','favicon.png','icon.png','icon-192.png'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pocket-')&&n!==C).map(n=>caches.delete(n))))));
const save=(req,r)=>{if(r.ok||r.type==='opaque'){const copy=r.clone();caches.open(C).then(c=>c.put(req,copy))}return r};
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET')return;
// 版本固定的函式庫：直接用快取
if(LIB.test(req.url))return e.respondWith(caches.match(req).then(h=>h||fetch(req).then(r=>save(req,r))));
if(u.origin!==location.origin)return;
// 自己的檔案：先抓新版，網路太慢（3 秒）就先用快取
const net=fetch(req).then(r=>save(req,r)),old=()=>caches.match(req,{ignoreSearch:true});
e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(()=>old().then(h=>h||net)));
e.waitUntil(net.catch(()=>{}))});
