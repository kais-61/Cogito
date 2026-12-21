/* Cogito : ouverture rapide, hors connexion et notifications. L'IA et Pronote passent toujours par le réseau. */
const C='cogito-v5',N='cogito-n';
const PRE=['/app.html','/manifest.webmanifest','/icon-192.png','/icon-512.png','/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==N).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith('/api/')||u.pathname.startsWith('/__'))return;
 e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('/app.html'))))});
/* Le téléphone a préparé la liste des notifications prévues (heure + texte). On montre celle dont l'heure est arrivée. */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function inbox(){try{const sub=await self.registration.pushManager.getSubscription();if(!sub)return null;const id=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(sub.endpoint))).slice(0,32);const r=await fetch('/api/push?inbox='+id,{cache:'no-store'});const j=await r.json();return j&&j.title?j:null}catch(e){return null}}
self.addEventListener('push',e=>{e.waitUntil((async()=>{const live=await inbox();if(live)return self.registration.showNotification(live.title,{body:live.body||'',icon:'/icon-192.png',badge:'/icon-192.png',tag:live.tag||'cogito-live',data:{url:'/app.html'}});const c=await caches.open(N);let plan=[];try{const r=await c.match('/__plan');if(r)plan=(await r.json()).plan||[]}catch(x){}
 const now=Date.now();const ready=plan.filter(p=>p.at<=now+20*60e3&&!p.shown).sort((a,b)=>b.at-a.at);let m=ready[0];
 if(m){m.shown=1;await c.put('/__plan',new Response(JSON.stringify({plan}),{headers:{'Content-Type':'application/json'}}))}
 const t=m?m.title:'Cogito',b=m?m.body:'Ta prochaine étape t’attend : 10 minutes suffisent 💪';
 return self.registration.showNotification(t,{body:b,icon:'/icon-192.png',badge:'/icon-192.png',tag:'cogito',data:{url:'/app.html'}})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{for(const w of ws){if('focus' in w)return w.focus()}return self.clients.openWindow('/app.html')}))});
