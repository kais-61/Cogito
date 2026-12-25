/* ===== Appli installable + blocage des autres apps pendant les séances ===== */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const ANDR=/Android/i.test(navigator.userAgent);
const STANDALONE=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;

/* --- Écran « installer l'appli » --- */
function installSheet(){const o=overlay(`<div class="box pop lockbox"><div style="font-size:44px">📲</div><h2 style="margin:6px 0 4px">Installer Cogito</h2><p class="mu" style="margin:0 0 14px">Cogito devient une vraie appli sur ton écran d’accueil : plein écran, sans barre Safari.</p>
${IOS?`<ol class="lsteps"><li>Ouvre ce site dans <b>Safari</b>.</li><li>Touche <b>Partager</b> <span class="kbd">⬆︎</span> en bas de l’écran.</li><li>Fais défiler et touche <b>Sur l’écran d’accueil</b> <span class="kbd">＋</span>.</li><li>Touche <b>Ajouter</b>. L’icône Cogito apparaît à côté de tes autres applis.</li></ol>`
:ANDR?`<ol class="lsteps"><li>Ouvre ce site dans <b>Chrome</b>.</li><li>Touche <b>⋮</b> en haut à droite.</li><li>Touche <b>Ajouter à l’écran d’accueil</b> puis <b>Installer</b>.</li></ol>`
:`<ol class="lsteps"><li>Ouvre ce site sur ton téléphone.</li><li>iPhone : Partager ⬆︎ → Sur l’écran d’accueil.</li><li>Android : ⋮ → Ajouter à l’écran d’accueil.</li></ol>`}
<button class="b3d blue" id="ik">J’ai compris</button></div>`);$('ik').onclick=()=>{snd('tap');o.remove()}}
function installBanner(){if(!window.COGITO_SERVER||STANDALONE()||S.instHide)return;const app=document.getElementById('app');if(!app||document.getElementById('instb'))return;
 const d=document.createElement('div');d.id='instb';d.className='instb';d.innerHTML=`<span style="font-size:28px">📲</span><div style="flex:1"><b>Installe l’appli</b><br><span class="small mu">Sur ton écran d’accueil</span></div><button class="chip on" id="ib">Comment ?</button><button class="ibx" id="ix" aria-label="Fermer">×</button>`;
 app.insertBefore(d,app.children[1]||null);$('ib').onclick=()=>{snd('tap');installSheet()};$('ix').onclick=()=>{S.instHide=1;save();d.remove()}}

/* --- Mode concentration : Accès guidé (iPhone) / Épinglage (Android) --- */
const LKMOCK={
 set:`<div class="mk mk-list"><div class="mk-row">⚙️ Réglages</div><div class="mk-row hl">♿ Accessibilité <span>›</span></div><div class="mk-row">🔔 Notifications</div></div>`,
 ga:`<div class="mk mk-list"><div class="mk-cap">TOUT EN BAS DE LA PAGE</div><div class="mk-row hl">Accès guidé <span class="mk-sw on"><i></i></span></div><div class="mk-row">Réglages des codes <span>›</span></div></div>`,
 code:`<div class="mk mk-list"><div class="mk-row">Accès guidé <span class="mk-sw on"><i></i></span></div><div class="mk-row hl">Réglages des codes › <b>Définir le code</b></div><div class="mk-pin" style="justify-content:center;margin-top:10px"><i>•</i><i>•</i><i>•</i><i>•</i><i>•</i><i>•</i></div></div>`,
 tri:`<div class="mk mk-phone"><div class="mk-scr"><b style="color:#7C3AED;font-size:13px">Cogito</b></div><span class="mk-btn mk-side hl"></span><span class="mk-x3">× 3</span><span class="mk-start">Démarrer</span></div>`};
const SETBTN='<a class="b3d blue" href="App-prefs:ACCESSIBILITY" style="margin-top:8px">Ouvrir Réglages</a><p class="small mu" style="text-align:center;margin:4px 0 0">Si rien ne s’ouvre, ouvre l’appli Réglages toi-même.</p>';
const LKSTEPS=[['Ouvre Réglages → Accessibilité','Sur ton iPhone, ouvre l’appli <b>Réglages</b>, puis touche <b>Accessibilité</b>.'+SETBTN,LKMOCK.set],['Active « Accès guidé »','Descends tout en bas de la page et active <b>Accès guidé</b>.',LKMOCK.ga],['Choisis un code','Touche <b>Réglages des codes</b> → <b>Définir le code</b>. Le plus efficace : demande à un parent de le choisir 😉',LKMOCK.code],['C’est prêt !','À chaque séance : <b>appuie 3 fois vite</b> sur le bouton latéral, puis touche <b>Démarrer</b> en haut à droite. Pour sortir : 3 clics + ton code.',LKMOCK.tri]];
function lockHow(){return IOS?LKSTEPS.map((x,i)=>`<p class="lab2" style="text-align:left;margin:12px 0 4px">${i+1}. ${x[0]}</p>${x[2]}<p class="small" style="text-align:left">${x[1]}</p>`).join(''):ANDR?`<ol class="lsteps"><li><b>Paramètres</b> → <b>Sécurité</b> → <b>Épinglage d’application</b> → active-le.</li><li>À chaque séance : ouvre les applis récentes, touche l’icône Cogito → <b>Épingler</b>.</li></ol>`:`<p class="small mu">Le blocage marche sur téléphone : Accès guidé sur iPhone, épinglage d’application sur Android.</p>`}
function lockSetup(res){if(!IOS){const o=overlay(`<div class="box pop lockbox"><h2 style="margin:4px 0 10px">Bloquer les autres apps</h2>${lockHow()}<button class="b3d blue" id="lk">C’est fait, on y va</button></div>`);$('lk').onclick=()=>{S.lockSet=1;save();o.remove();res()};return}
 let k=0;const o=overlay('<div class="box pop lockbox" id="lkb"></div>');const draw=()=>{const x=LKSTEPS[k];$('lkb').innerHTML=`<div class="pndots">${LKSTEPS.map((_,i)=>`<i class="${i<k?'ok':i===k?'on':''}"></i>`).join('')}</div><p class="lab2" style="text-align:center">Mode concentration · une seule fois</p><h2 style="margin:4px 0 10px;text-align:center">${x[0]}</h2>${x[2]}<p style="margin:12px 0 14px">${x[1]}</p>
  ${k<LKSTEPS.length-1?`<button class="b3d gold" id="lkn">C’est fait, suivant</button>`:`<button class="b3d gold" id="lkn">Je bloque et je commence 💪</button>`}${k?'<button class="b3d white" id="lkp">Retour</button>':''}${S.lockForce?'':'<button class="lnk" id="lkx">Pas maintenant</button>'}`;
  $('lkn').onclick=()=>{snd('tap');if(k<LKSTEPS.length-1){k++;draw()}else{S.lockSet=1;S.lockN=(S.lockN||0)+1;save();o.remove();res()}};if($('lkp'))$('lkp').onclick=()=>{k--;draw()};if($('lkx'))$('lkx').onclick=()=>{o.remove();res()}};draw()}
function lockGuide(){lockSetup(()=>{})}
function lockGate(){return new Promise(res=>{if((S.lock==='never'&&!S.lockForce)||!(IOS||ANDR))return res();
 if(!S.lockSet){const o=overlay(`<div class="box pop lockbox"><div style="text-align:center;font-size:44px">🔒</div><h2 style="margin:6px 0 4px">Mode concentration ?</h2><p class="mu" style="margin:0 0 14px;text-align:center">Ton téléphone reste bloqué sur Cogito jusqu’à la fin de ta séance : pas de notifs, pas d’autres applis.</p><button class="b3d gold" id="lg1">Oui, je l’active (1 min)</button>${S.lockForce?'':'<button class="b3d white" id="lg2">Pas maintenant</button><button class="lnk" id="lg4">Ne plus me proposer</button>'}</div>`);
  $('lg1').onclick=()=>{snd('tap');o.remove();lockSetup(res)};if($('lg2'))$('lg2').onclick=()=>{o.remove();res()};if($('lg4'))$('lg4').onclick=()=>{S.lock='never';save();toast('Tu peux le réactiver dans Suivi → Réglages');o.remove();res()};return}
 const o=overlay(`<div class="box pop lockbox"><h2 style="margin:2px 0 8px;text-align:center">On bloque le téléphone 🔒</h2>${IOS?LKMOCK.tri:''}<p style="text-align:center;margin:12px 0 14px">${IOS?'Appuie <b>3 fois vite</b> sur le bouton latéral, puis touche <b>Démarrer</b>.':'Ouvre les applis récentes et <b>épingle</b> Cogito.'}</p><button class="b3d gold" id="lg1">C’est bloqué, on y va 💪</button>
  ${S.lockForce?'<p class="small mu" style="text-align:center">Tes parents ont choisi : les séances se font téléphone bloqué.</p><button class="lnk" id="lg2">Je n’ai pas mon code, commencer quand même</button>':'<button class="b3d white" id="lg2">Pas cette fois</button>'}<button class="lnk" id="lg3">Revoir comment l’activer</button></div>`);
 $('lg1').onclick=()=>{snd('tap');S.lockN=(S.lockN||0)+1;save();o.remove();res()};
 $('lg2').onclick=()=>{snd('tap');if(S.lockForce){S.lockSkip=(S.lockSkip||[]).concat(Date.now()).slice(-100);save()}o.remove();res()};
 $('lg3').onclick=()=>{o.remove();lockSetup(res)}})}

/* branchement sur les séances (guidées et tests) */
{const _guided=guided;guided=async function(cfg){await lockGate();return _guided(cfg)};
 const _run=run;run=function(cfg){if(cfg&&!cfg.embed&&(cfg.mode==='test'||cfg.mode==='erreurs')){lockGate().then(()=>_run(cfg));return}return _run(cfg)};
 const _home=home;home=function(){const r=_home.apply(this,arguments);try{installBanner()}catch(e){}return r};
 const _prof=profilo;profilo=function(sec){const r=_prof.apply(this,arguments);if((sec||'suivi')==='reg'){try{const rt=$('rt');if(rt&&!$('lkset')){const c=document.createElement('div');c.className='card';c.innerHTML=`<div class="crow"><span class="nm2">🔒 Proposer de bloquer les autres apps avant chaque séance${S.lockForce?'<br><small class="mu">Activé par tes parents</small>':''}</span><button class="sw ${S.lock!=='never'||S.lockForce?'on':''}" id="lkset" role="switch" aria-checked="${S.lock!=='never'||S.lockForce}" aria-label="Blocage" ${S.lockForce?'disabled':''}><i></i></button></div><button class="b3d white" id="lkhow" style="margin-top:10px">Comment bloquer mon téléphone</button>${window.COGITO_SERVER&&!STANDALONE()?'<button class="b3d white" id="inst" style="margin-top:8px">📲 Installer l’appli</button>':''}`;rt.parentNode.insertBefore(c,rt);
  $('lkset').onclick=()=>{S.lock=S.lock==='never'?'ask':'never';save();$('lkset').classList.toggle('on');snd('ok')};$('lkhow').onclick=()=>{snd('tap');lockGuide()};if($('inst'))$('inst').onclick=()=>installSheet()}}catch(e){}}return r}}

/* service worker (version en ligne uniquement) : ouverture rapide et hors connexion */
if(window.COGITO_SERVER&&'serviceWorker' in navigator&&location.protocol==='https:')window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));

/* ===== Pas de contournement : une mission n'est cochée que si le travail est prouvé ===== */
let FTASK=null;
function toastL(t,ms){const d=document.createElement('div');d.className='toast tl';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),ms||4800)}
function proof(r,min){if(!r)return false;if((r.x||0)>=3)return false;if(r.val===false)return false;return (r.pc||0)>=min}
function proofWhy(r,min){if((r.x||0)>=3)return 'Tu as quitté l’appli 3 fois : mission non validée.';if(r.val===false)return 'Séance trop rapide pour être validée : prends le temps de répondre.';return `Il faut au moins ${Math.round(min*100)} % pour valider la mission. Retente, tu vas y arriver !`}
function proofToast(r,min){setTimeout(()=>toastL(proofWhy(r,min)),900)}
function doneIf(id,r,min){if(proof(r,min)){markDone(id);return true}proofToast(r,min);return false}
function geoMission(){return ((S.today&&S.today.d===day()&&S.today.items)||[]).find(m=>m.id==='geo')}
{const _m=missions;missions=function(){const ms=_m.apply(this,arguments);(ms||[]).forEach(m=>{if(m.id==='geo'&&m.a&&GREG[m.a.r]){const b=S.geoDay&&S.geoDay.d===day()?S.geoDay.p:null;m.t='Jeu des pays · '+GREG[m.a.r].n;m.sub='Objectif : 100 % des pays'+(b!=null&&!m.done?` · ton meilleur : ${b} %`:'')}});return ms}}
/* devoir à faire sur feuille : validé seulement avec une photo du travail */
function devoirProof(d){return new Promise(res=>{const o=overlay(`<div class="box pop"><div style="font-size:40px">📸</div><h2 style="margin:6px 0">Montre ton travail</h2><p class="mu" style="margin:0 0 14px">Prends en photo ta feuille ou ton cahier : ${esc(d.s)}, « ${esc(d.t.slice(0,80))}${d.t.length>80?'…':''} ».</p><button class="b3d blue" id="dp1">Prendre la photo</button><button class="b3d violet" id="dp2">Choisir dans la galerie</button><button class="b3d white" id="dp3">Annuler</button><p class="small" id="dpm"></p></div>`);
 const fin=v=>{o.remove();res(v)};$('dp3').onclick=()=>fin(false);
 const go=async cap=>{const fs=(await pickFiles(cap,'image/*')).filter(f=>f.type.startsWith('image/'));if(!fs.length)return;$('dpm').textContent='Je regarde ton travail…';['dp1','dp2'].forEach(x=>$(x).disabled=true);
  let v=null;if(await imgCan()){try{v=await aiImgJson(`Tu vérifies qu'un élève a vraiment fait son devoir. Matière : ${d.s}. Consigne : « ${d.t.slice(0,400)} ». Regarde la photo et réponds uniquement en JSON {"fait":true|false,"raison":"phrase courte en français, tutoiement"}. "fait" vaut true seulement si on voit un travail d'élève (écrit à la main ou tapé) qui correspond plausiblement à la consigne. "fait" vaut false pour une page blanche, un sujet sans réponse, une photo floue illisible ou sans rapport.`,fs)}catch(e){v=null}}
  ['dp1','dp2'].forEach(x=>$(x).disabled=false);
  if(v&&v.fait===false){snd('ko');$('dpm').innerHTML=`<b style="color:var(--kod)">Pas encore validé.</b> ${esc(v.raison||'Je ne vois pas le travail demandé.')}`;return}
  confetti(40);xpAdd&&xpAdd(5);toast(v?'Travail vérifié ✓ +5 ✦':'Photo reçue ✓');fin(true)};
 $('dp1').onclick=()=>go(true);$('dp2').onclick=()=>go(false)})}
/* écran allumé pendant les séances */
setInterval(()=>{if(RUN)wakeOn();else if(WAKE)wakeOff()},2500);

/* ===== Espace parents : blocage imposé ===== */
{const _par=parents;parents=function(){const r=_par.apply(this,arguments);try{if(PARENT_OK&&!$('pp')&&!$('p1')&&!$('plk')){const sk=(S.lockSkip||[]).filter(t=>Date.now()-t<7*864e5).length;const c=document.createElement('div');c.className='card';c.innerHTML=`<p class="lab2">Bloquer les autres applis pendant les révisions</p><div class="crow"><span class="nm2">Rendre le blocage obligatoire avant chaque séance</span><button class="sw ${S.lockForce?'on':''}" id="plk" role="switch" aria-checked="${!!S.lockForce}" aria-label="Blocage obligatoire"><i></i></button></div>
<p class="small mu">Votre enfant ne pourra plus passer cette étape. ${sk?`<b>${sk} séance${sk>1?'s':''} commencée${sk>1?'s':''} sans blocage cette semaine.</b>`:''}</p>
<details><summary class="small"><b>Le plus sûr : c’est vous qui choisissez le code</b></summary><ol class="lsteps" style="margin-top:8px">${IOS?`<li>Sur l’iPhone de votre enfant : <b>Réglages → Accessibilité → Accès guidé</b> → activer.</li><li><b>Réglages des codes → Définir le code</b> : tapez un code que vous seul connaissez.</li><li>Pendant la séance, l’iPhone reste bloqué sur Cogito : seul votre code permet d’en sortir.</li><li>Pour aller plus loin : <b>Réglages → Temps d’écran</b> (avec votre propre code) pour limiter les autres applis à certaines heures.</li>`:`<li>Android : <b>Paramètres → Sécurité → Épinglage d’application</b>, avec « Demander le code pour retirer l’épingle ».</li><li>Pour aller plus loin : <b>Bien-être numérique et contrôle parental</b> (Google Family Link).</li>`}</ol></details>`;
 const anchor=A.querySelector('.card:last-of-type');(anchor&&anchor.parentNode?anchor.parentNode:A).appendChild(c);$('plk').onclick=()=>{S.lockForce=!S.lockForce;S.pinlog.push({t:Date.now(),k:S.lockForce?'blocage obligatoire activé':'blocage obligatoire désactivé'});save();$('plk').classList.toggle('on');snd('ok');toast(S.lockForce?'Blocage obligatoire activé':'Blocage obligatoire désactivé')}}}catch(e){}return r}}

/* ===== Accueil plus léger : 4 missions visibles, le reste replié ===== */
{const _h2=home;home=function(){const r=_h2.apply(this,arguments);try{const bs=[...A.querySelectorAll('.mis')];const todo=bs.filter(b=>!b.classList.contains('ok'));if(bs.length>4){const keep=new Set(todo.slice(0,4));const hide=bs.filter(b=>!keep.has(b));if(hide.length){hide.forEach(b=>b.classList.add('mhide'));const t=document.createElement('button');t.className='linkb mmore';t.textContent=`Voir ${hide.length} autre${hide.length>1?'s':''} mission${hide.length>1?'s':''}`;bs[bs.length-1].after(t);t.onclick=()=>{hide.forEach(b=>b.classList.remove('mhide'));t.remove()}}}}catch(e){}return r}}

/* ===== Notifications au bon moment : série en danger, contrôle à réviser, élève qui décroche ===== */
const NOTIF_OK=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const atH=(d,h,m)=>{const x=new Date(d);x.setHours(h,m||0,0,0);return x.getTime()};
function notifPlan(){if(!S)return[];const now=Date.now(),t=day(),n=streak(),out=[];let ms=[];try{ms=missions()}catch(e){}const todo=ms.filter(m=>!m.done);
 const worked=(S.act&&S.act[t]||0)>=60||((S.done&&S.done[t])||[]).length>0;const add=(at,title,body)=>{if(at>now+5*60e3&&at<now+8*864e5)out.push({at,title,body})};
 /* la flamme du jour */
 if(!worked){const at=[atH(now,18,30),atH(now,20,30)].find(x=>x>now+10*60e3);if(at)add(at,n>0?`🔥 Ta série de ${n} jour${n>1?'s':''} va s’éteindre`:'🔥 Ta flamme t’attend',todo[0]?`10 minutes suffisent ce soir : ${todo[0].t}`:'10 minutes ce soir suffisent pour la garder.')}
 else{const n2=Math.max(n,1);add(atH(now+864e5,18,0),`🔥 Garde ta série : ${n2} jour${n2>1?'s':''} d’affilée`,'Ta prochaine étape t’attend sur Cogito.')}
 /* les contrôles qui arrivent */
 const ctl=[...(S.cours||[]).filter(c=>c.d&&!c.res).map(c=>({s:c.s,d:c.d,r:readiness(c)})),...(S.devoirs||[]).filter(d=>d.ctrl&&!d.done).map(d=>({s:d.s,d:d.d}))].filter(c=>/^\d{4}-/.test(c.d)&&c.d>t);
 ctl.forEach(c=>{const dd=new Date(c.d+'T12:00:00').getTime();add(atH(dd-864e5,17,30),`📝 Contrôle de ${c.s} demain`,c.r!=null?`Tu es prêt à ${c.r} % : fais ta révision du soir.`:'Relis ta fiche ce soir et fais un test rapide.');add(atH(dd-3*864e5,17,30),`Contrôle de ${c.s} dans 3 jours`,'Commence ta révision aujourd’hui : je t’ai préparé un programme.')});
 /* les devoirs pour demain */
 const dm=(S.devoirs||[]).filter(d=>!d.done&&!d.ctrl&&d.d===day(now+864e5));if(dm.length)add(atH(now,19,0),dm.length>1?`📚 ${dm.length} devoirs pour demain`:`📚 Devoir de ${dm[0].s} pour demain`,'C’est fait ? Montre-le dans Cogito pour le valider.');
 /* l'élève décroche */
 add(atH(now+2*864e5,18,0),'Ta lumière s’impatiente ✨','Ça fait 2 jours : une petite séance pour reprendre ?');add(atH(now+5*864e5,18,0),'On reprend ?','Ta prochaine étape t’attend : 10 minutes suffisent.');
 const seen=new Set();return out.sort((a,b)=>a.at-b.at).filter(x=>{const k=Math.floor(x.at/18e5);if(seen.has(k))return false;seen.add(k);return true}).slice(0,6)}
async function notifSync(){try{if(!window.COGITO_SERVER||!S||!S.notif||!NOTIF_OK()||Notification.permission!=='granted')return;const plan=notifPlan();
 const c=await caches.open('cogito-n');await c.put('/__plan',new Response(JSON.stringify({plan}),{headers:{'Content-Type':'application/json'}}));
 const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();if(!sub)return;
 fetch('/api/push',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),due:plan.map(p=>p.at)})}).catch(()=>{})}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')notifSync()});
const u8=b=>{const p='='.repeat((4-b.length%4)%4),r=atob((b+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))};
async function notifOn(quiet){
 if(IOS&&!STANDALONE()){if(!quiet){const o=overlay(`<div class="box pop lockbox"><div style="text-align:center;font-size:40px">🔔</div><h2 style="margin:6px 0">D’abord, installe l’appli</h2><p class="mu" style="margin:0 0 12px">Sur iPhone, les notifications marchent seulement depuis l’icône Cogito de ton écran d’accueil.</p><ol class="lsteps"><li>Touche <b>Partager</b> ⬆︎ en bas de Safari.</li><li><b>Sur l’écran d’accueil</b> → <b>Ajouter</b>.</li><li>Ouvre Cogito depuis l’icône.</li></ol><button class="b3d blue" id="nk">J’ai compris</button></div>`);$('nk').onclick=()=>o.remove()}return false}
 if(!NOTIF_OK())return false;
 const perm=await Notification.requestPermission();S.notifAsked=1;save();if(perm!=='granted'){if(!quiet)toastL('Notifications refusées. Pour les activer : Réglages de l’iPhone → Notifications → Cogito.');return false}
 try{const reg=await navigator.serviceWorker.ready;const k=await fetch('/api/push?key=1').then(r=>r.json());if(!k.publicKey){if(!quiet)toastL(k.error||'Les notifications ne sont pas encore prêtes sur ce site.');return false}
  let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(k.publicKey)});
  S.notif=1;save();await notifSync();if(!quiet)toast('Notifications activées 🔔');return true}catch(e){if(!quiet)toastL('Impossible d’activer les notifications : '+String(e&&e.message||e).slice(0,80));return false}}
async function notifOff(){try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();if(sub){await fetch('/api/push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),off:true})});await sub.unsubscribe()}}catch(e){}S.notif=0;save();toast('Notifications coupées')}
/* comme toute appli : la demande système arrive après la première séance réussie, sans écran en plus */
{const _rs=resScreen;resScreen=function(r,cfg,back){const out=_rs.apply(this,arguments);try{const b=$('bk');if(b&&window.COGITO_SERVER&&!S.notifAsked&&NOTIF_OK()&&Notification.permission==='default'&&(STANDALONE()||!IOS)){const f=b.onclick;b.onclick=e=>{S.notifAsked=1;save();notifOn(true);f&&f.call(b,e)}}}catch(e){}return out}}
{const _p2=profilo;profilo=function(sec){const r=_p2.apply(this,arguments);try{if((sec||'suivi')==='reg'&&window.COGITO_SERVER&&$('lkset')&&!$('ntsw')){const c=document.createElement('div');c.className='card';c.innerHTML=`<div class="crow"><span class="nm2">🔔 Notifications<br><small class="mu">Quand ta série va s’éteindre, quand un contrôle approche</small></span><button class="sw ${S.notif?'on':''}" id="ntsw" role="switch" aria-checked="${!!S.notif}" aria-label="Notifications"><i></i></button></div>`;const card=$('lkset').closest('.card');card.parentNode.insertBefore(c,card);$('ntsw').onclick=async()=>{if(S.notif){await notifOff()}else{await notifOn()}profilo('reg')}}}catch(e){}return r}}

/* ===== Démarrage : on relie tout de suite Pronote ou École Directe ===== */
function connectStep(done){if(!window.COGITO_SERVER||(S.pronote&&S.pronote.token))return done();window.scrollTo(0,0);
 A.innerHTML=`<div class="meet"><p class="logo big">Cogito</p>${perso(110,{mood:'wow'})}<div class="say">Tes notes et tes devoirs arrivent tout seuls si tu relies ton compte. Ton lycée utilise…</div>
 <button class="b3d gold" id="cs1">Pronote</button><button class="b3d blue" id="cs2">École Directe</button><button class="b3d glassb" id="cs3">Plus tard</button><p class="wh2 small" style="text-align:center">Tu pourras le faire à tout moment dans Suivi.</p></div>`;
 const go=svc=>{snd('tap');PNI.svc=svc;pronoteScreen(()=>done(),'Continuer →')};$('cs1').onclick=()=>go('pn');$('cs2').onclick=()=>go('ed');$('cs3').onclick=()=>{snd('tap');done()}}

/* ===== Les parents règlent eux-mêmes le blocage (dès l'installation, puis rappel sur l'accueil) ===== */
function parentStep(next){if(S.pin)return next();A.innerHTML=`<div class="meet"><p class="logo big">Cogito</p>${perso(110,{mood:'cheer'})}<div class="say">Dernière étape : montre Cogito à un parent. En 1 minute, il peut suivre ton travail et bloquer les autres applis pendant tes séances.</div>
 <button class="b3d gold" id="ps1">Mon parent est là</button><button class="b3d glassb" id="ps2">Plus tard</button></div>`;window.scrollTo(0,0);
 $('ps1').onclick=()=>{snd('tap');parentSetup(next)};$('ps2').onclick=()=>{snd('tap');next()}}
function parentSetup(done){let k=0,code='';const P={lock:S.lockForce!==false};
 const STEPS=[
  ()=>`<h2>Bonjour 👋</h2><p>Votre enfant utilise <b>Cogito</b> pour réviser. En une minute, vous pouvez :</p><ul class="ffl"><li>suivre son travail (temps, séances, notes) avec un code secret ;</li><li><b>bloquer les autres applis</b> pendant ses révisions.</li></ul><button class="b3d gold" id="pn">Commencer</button>`,
  ()=>S.pin?null:`<h2>Votre code parent</h2><p class="mu">4 chiffres, que votre enfant ne connaît pas.</p><input type="password" inputmode="numeric" maxlength="4" id="q1" class="pinbig" placeholder="• • • •" autocomplete="off"><input type="password" inputmode="numeric" maxlength="4" id="q2" class="pinbig" placeholder="Confirmer" autocomplete="off"><p id="qe" class="small" style="color:var(--kod)"></p><button class="b3d gold" id="pn">Valider</button>`,
  ()=>`<h2>Bloquer les autres applis ?</h2><p>Pendant chaque séance de révision, le téléphone reste sur Cogito : pas de réseaux sociaux, pas de notifications. Seul <b>votre code</b> permet d’en sortir.</p><button class="b3d gold" id="py">Oui, à chaque séance (recommandé)</button><button class="b3d white" id="pno">Non, il choisit lui-même</button>`,
  ()=>P.lock&&IOS?`<h2>Réglez votre code de blocage</h2><p class="mu">À faire une seule fois, sur ce téléphone. C’est <b>vous</b> qui choisissez le code.</p>${LKSTEPS.slice(0,3).map((x,i)=>`<p class="lab2" style="margin:12px 0 4px">${i+1}. ${x[0]}</p>${x[2]}`).join('')}${SETBTN}<p class="small" style="margin-top:10px">Dans <b>Réglages des codes → Définir le code</b>, tapez un code que vous gardez pour vous.</p><button class="b3d gold" id="pn">C’est fait</button>`:P.lock&&ANDR?`<h2>Épinglage de l’application</h2><ol class="lsteps"><li><b>Paramètres → Sécurité → Épinglage d’application</b> : activez-le avec « Demander le code pour retirer l’épingle ».</li></ol><button class="b3d gold" id="pn">C’est fait</button>`:null,
  ()=>`<h2>C’est prêt ✓</h2><p>${P.lock?'Avant chaque séance, Cogito demandera de bloquer le téléphone (3 clics sur le bouton latéral). ':''}Pour voir le suivi de votre enfant : <b>Suivi → Parents 🔒</b>, avec votre code.</p><button class="b3d gold" id="pn">Rendre le téléphone</button>`];
 const o=overlay('<div class="box pop lockbox psu" id="psb"></div>');
 const draw=()=>{let h=STEPS[k]();while(h===null&&k<STEPS.length-1){k++;h=STEPS[k]()}$('psb').innerHTML=`<div class="pndots">${STEPS.map((_,i)=>`<i class="${i<k?'ok':i===k?'on':''}"></i>`).join('')}</div><p class="lab2" style="text-align:center">Espace parents</p>${h}${k<STEPS.length-1?'<button class="lnk" id="px">Plus tard</button>':''}`;$('psb').scrollTop=0;
  const nx=()=>{snd('tap');if(k<STEPS.length-1){k++;draw()}else{o.remove();done&&done()}};
  if($('px'))$('px').onclick=()=>{o.remove();done&&done()};
  if($('pn'))$('pn').onclick=()=>{if($('q1')){const a=$('q1').value,b=$('q2').value;if(!/^\d{4}$/.test(a)){$('qe').textContent='Le code fait 4 chiffres.';return}if(a!==b){$('qe').textContent='Les deux codes sont différents.';return}S.pin=hash(a+'cogito');S.pinlog.push({t:Date.now(),k:'créé'});save()}if(k===3){S.lockSet=1;S.lockByParent=1;save()}nx()};
  if($('py'))$('py').onclick=()=>{P.lock=true;S.lockForce=true;S.pinlog.push({t:Date.now(),k:'blocage obligatoire activé'});save();nx()};
  if($('pno'))$('pno').onclick=()=>{P.lock=false;S.lockForce=false;save();nx()}};draw()}
{const _h4=home;home=function(){const r=_h4.apply(this,arguments);try{if(!S.pin&&!S.parHide&&daysSince(S.start||day())>=2&&!$('parc')){const d=document.createElement('div');d.id='parc';d.className='instb';d.innerHTML=`<span style="font-size:26px">👪</span><div style="flex:1"><b>Montre Cogito à un parent</b><br><span class="small mu">1 minute pour suivre ton travail et bloquer les autres applis</span></div><button class="chip on" id="parb">OK</button><button class="ibx" id="parx" aria-label="Fermer">×</button>`;A.appendChild(d);$('parb').onclick=()=>parentSetup(home);$('parx').onclick=()=>{S.parHide=1;save();d.remove()}}}catch(e){}return r}}

/* ===== Réglages : écouter les bruitages ===== */
{const _p3=profilo;profilo=function(sec){const r=_p3.apply(this,arguments);try{if((sec||'suivi')==='reg'&&$('s1')&&!$('sndt')){const c=document.createElement('div');c.className='card';c.id='sndt';c.innerHTML=`<p class="lab2">Écouter les bruitages</p><div class="row wrap">${[['ok','✅ Juste'],['ko','❌ Faux'],['combo','⚡ Série'],['win','🏆 Victoire']].map(x=>`<button class="chip" data-sn="${x[0]}">${x[1]}</button>`).join('')}</div><p class="small mu" style="margin:8px 0 0">Pas de son ? Monte le volume de ton téléphone.</p>`;const anchor=$('s1').closest('.card');anchor.after(c);c.querySelectorAll('[data-sn]').forEach(b=>b.onclick=()=>snd(b.dataset.sn))}}catch(e){}return r}}

/* ===== Bruitages : un « whoosh » quand on change d'onglet, la flamme qui s'allume au premier travail du jour ===== */
{const _nav=nav;nav=function(t){try{snd('tab')}catch(e){}return _nav.apply(this,arguments)}}
{const _rs2=resScreen;resScreen=function(r,cfg,back){const out=_rs2.apply(this,arguments);try{const t=day();if(S.fireDay!==t){S.fireDay=t;save();setTimeout(()=>snd('fire'),900)}}catch(e){}return out}}
