/* Cogito : ouverture rapide, hors connexion et rappels. L'IA et Pronote passent toujours par le réseau. */
const C='cogito-v2',N='cogito-n';
const PRE=['/app.html','/manifest.webmanifest','/icon-192.png','/icon-512.png','/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==N).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')||u.pathname==='/__notif')return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('/app.html'))))});
/* rappel du jour : le message a été préparé par l'appli sur ce téléphone */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
self.addEventListener('push',e=>{e.waitUntil(caches.open(N).then(c=>c.match('/__notif')).then(r=>r?r.json():null).catch(()=>null).then(d=>{
 let t='Cogito',b='Tes missions du jour t’attendent : 20 minutes suffisent 💪';
 if(d&&d.title){t=d.title;b=d.body||b;if(d.d!==today()&&d.gen){t=d.gen.title;b=d.gen.body}}
 return self.registration.showNotification(t,{body:b,icon:'/icon-192.png',badge:'/icon-192.png',tag:'cogito-rappel',data:{url:'/app.html'}})}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if('focus' in w)return w.focus()}return self.clients.openWindow('/app.html')}))});
