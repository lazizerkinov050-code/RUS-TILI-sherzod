// Avval internetdan oladi (yangilanish darhol ko'rinadi), internet yo'q bo'lsa saqlangan nusxani beradi.
const CACHE='rus-v2';
const FILES=['./','index.html','style.css','bg.js','words.js','content.js','more.js','verbs.js','examples.js','places.js','scene.js','features.js','app.js','manifest.webmanifest','bg/night.jpg','bg/mountain.jpg','bg/sea.jpg','bg/beach.jpg','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
if(u.origin!==location.origin&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
e.respondWith(fetch(r,u.origin===location.origin?{cache:'no-cache'}:undefined).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(c=>c.length?c[0].focus():self.clients.openWindow('./')))});
