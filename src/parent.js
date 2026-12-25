/* ===== Élève ou parent : deux applis en une ===== */
const PARK='cogito_par';
let PAR=(()=>{try{return JSON.parse(localStorage.getItem(PARK)||'null')}catch(e){return null}})();
const parSave=()=>{try{PAR?localStorage.setItem(PARK,JSON.stringify(PAR)):localStorage.removeItem(PARK)}catch(e){}};
/* premier lancement : qui es-tu ? */
{const _m=meet;meet=function(){if(PAR)return parentHome();theme('home');buildBg();const T=$('tabs');if(T)T.remove();
 A.innerHTML=`<div class="meet"><p class="logo big">Cogito</p>${perso(120,{st:2,cls:'float2'})}<div class="say">Bienvenue. Qui utilise ce téléphone ?</div>
 <button class="rolec" id="rel"><span class="ri">🎒</span><span><b>Je suis élève</b><small>Je révise, je fais mes devoirs, je progresse.</small></span><span class="go">›</span></button>
 <button class="rolec" id="rpa"><span class="ri">👪</span><span><b>Je suis parent</b><small>Je suis le travail de mon enfant, depuis mon téléphone.</small></span><span class="go">›</span></button></div>`;
 $('rel').onclick=()=>{snd('tap');_m()};$('rpa').onclick=()=>{snd('tap');parentJoin()}}}
{const _b=boot;boot=function(){if(PAR){buildBg();return parentHome()}return _b.apply(this,arguments)}}
/* parent : relier son téléphone avec le code donné par l’enfant */
function parentJoin(){theme('home');const T=$('tabs');if(T)T.remove();
 A.innerHTML=`<div class="meet" style="text-align:left"><button class="back" id="bk">← Retour</button><p class="logo big" style="text-align:center">Cogito</p><div class="say" style="text-align:center">Relions votre téléphone à celui de votre enfant.</div>
 <div class="card"><ol class="lsteps"><li>Sur <b>son</b> téléphone, il ouvre Cogito : <b>Suivi → Parents</b>.</li><li>Il touche <b>« Relier un parent »</b> : un code de 8 caractères s’affiche (valable 30 minutes).</li><li>Tapez ce code ci-dessous.</li></ol>
 <input type="text" id="pcode" maxlength="9" placeholder="ABCD-2345" autocomplete="off" autocapitalize="characters" style="text-align:center;font:700 26px var(--fd);letter-spacing:.12em"><p id="pe" class="small" style="color:var(--kod);min-height:18px"></p><button class="b3d gold" id="pgo">Relier</button>
 <p class="small mu" style="margin:10px 0 0">Vous voyez son travail en lecture seule : temps de révision, séances, notes, devoirs, chapitres vus. Il peut retirer cet accès à tout moment depuis son téléphone.</p></div></div>`;
 $('bk').onclick=()=>meet();const go=async()=>{const c=$('pcode').value;$('pgo').disabled=true;$('pe').textContent='Connexion…';const r=await accCall({mode:'plink',code:c});$('pgo').disabled=false;
  if(!r||!r.ok){$('pe').textContent=(r&&r.error)||'Connexion impossible, réessayez.';snd('ko');return}
  PAR={ptoken:r.ptoken,t:Date.now()};parSave();snd('win');confetti(40);parentHome(r)};
 $('pgo').onclick=go;$('pcode').onkeydown=e=>{if(e.key==='Enter')go()}}
/* tableau de bord parent (lecture seule) */
async function parentHome(pre){theme('home');const T=$('tabs');if(T)T.remove();RUN=null;
 if(!pre){A.innerHTML=`<div class="meet">${perso(110,{cls:'float2'})}<h2 class="ttl">Je récupère le suivi…</h2><div class="dots"><i></i><i></i><i></i></div></div>`}
 const r=pre||await accCall({mode:'pview',ptoken:PAR.ptoken});
 if(r&&r.unlinked){PAR=null;parSave();toastL(r.error||'Accès retiré.');return meet()}
 let C=null;try{C=r&&r.ok?await unpack(r.data):null}catch(e){C=null}
 if(C){PAR.cache=r.data;PAR.ct=r.t;parSave()}else if(PAR.cache){try{C=await unpack(PAR.cache)}catch(e){}}
 if(!C){A.innerHTML=`<div class="meet"><p class="logo big">Cogito</p><div class="card">${coach(r&&r.ok?'Le compte de votre enfant ne contient pas encore de données. Demandez-lui d’ouvrir Cogito une fois avec internet.':'Impossible de joindre le serveur pour le moment.')}<button class="b3d gold" id="rt">Réessayer</button><button class="linkb" id="unl">Délier ce téléphone</button></div></div>`;$('rt').onclick=()=>parentHome();$('unl').onclick=parUnlink;return}
 PAR.nom=C.nom;parSave();
 const dfr2=t=>t?new Date(t).toLocaleString('fr-FR',{weekday:'long',hour:'2-digit',minute:'2-digit'}):'';
 const act=C.act||{},w=[];for(let i=6;i>=0;i--){const d=day(Date.now()-i*864e5);w.push([d,Math.round((act[d]||0)/60)])}const mx=Math.max(10,...w.map(x=>x[1]));const tot=w.reduce((a,b)=>a+b[1],0);
 const hist=(C.hist||[]).filter(x=>daysSince(x.d)<7),val=hist.filter(x=>x.val).length,sor=(C.sor||[]).filter(x=>Date.now()-x.t<7*864e5);
 let st=0;for(let i=0;i<400;i++){const d=day(Date.now()-i*864e5);if((C.xpd||{})[d]||(act[d]||0)>=60)st++;else if(i>0)break}
 const avg=s=>{const ns=(C.notes||[]).filter(n=>n.s===s);if(ns.length){let a=0,w2=0;ns.forEach(n=>{a+=n.v*(n.c||1);w2+=(n.c||1)});return a/w2}const m=(C.moy||{})[s];return m&&m.v!=null?m.v:m&&m.v0!=null?m.v0:null};
 const mats=C.mats||[];const t0=day(),tm=day(Date.now()+864e5);
 const dv=(C.devoirs||[]).filter(d=>d.d>=t0).sort((a,b)=>a.d<b.d?-1:1).slice(0,8);
 const ctl=(C.cours||[]).filter(c=>c.d&&/^\d{4}-/.test(c.d)&&c.d>=t0&&!c.res).sort((a,b)=>a.d<b.d?-1:1).slice(0,4);
 const chapOf=s=>{const chs=(typeof chaps==='function'?chaps(s,C.niv):[]);const seen=chs.filter(c=>{const o=(C.chap||{})[s+'|'+c.t];return o&&o.vu});return[seen.length,chs.length]};
 view('home',`<div class="topbar"><span class="logo">Cogito</span><span class="chips"><span class="chipw">👪 Parent</span></span></div>
 <h1 class="wh" style="margin-top:6px">Le suivi de ${esc(C.nom||'votre enfant')}</h1><p class="wh2 small">${esc(NIV[C.niv]||'')} · mis à jour ${esc(dfr2(r&&r.t||PAR.ct))}</p>
 <div class="pkpi"><div><b>${tot}</b><small>min cette semaine</small></div><div><b>${val}</b><small>séances validées</small></div><div><b>🔥 ${st}</b><small>jours d’affilée</small></div></div>
 <div class="card"><p class="lab2">Temps de révision (7 jours)</p><div class="pbars">${w.map(([d,m])=>`<div><i style="height:${Math.round(m/mx*100)}%"></i><b>${m||''}</b><small>${['D','L','M','M','J','V','S'][new Date(d+'T12:00').getDay()]}</small></div>`).join('')}</div>
 ${sor.length?`<p class="small" style="margin:8px 0 0">⚠️ ${sor.length} sortie${sor.length>1?'s':''} de l’appli pendant une séance cette semaine.</p>`:'<p class="small okt" style="margin:8px 0 0">✓ Aucune sortie de l’appli pendant les séances cette semaine.</p>'}</div>
 ${ctl.length?`<div class="card"><p class="lab2">Contrôles à venir</p>${ctl.map(c=>`<div class="crow"><span class="nm2">${esc(c.s)} · ${esc(c.t)}</span><small class="mu">${countdown(c.d)}</small></div>`).join('')}</div>`:''}
 <div class="card"><p class="lab2">Devoirs</p>${dv.length?dv.map(d=>`<div class="crow"><span class="nm2">${d.done?'✅':d.d<=tm?'⏰':'📘'} ${esc(d.s)} <small class="mu">${esc(String(d.t).slice(0,70))}</small></span><small class="mu">${countdown(d.d)}</small></div>`).join(''):'<p class="small mu">Aucun devoir à venir (ou Pronote pas encore relié).</p>'}</div>
 <div class="card"><p class="lab2">Moyennes et avancement du programme</p>${mats.map(s=>{const a=avg(s),[v,n]=chapOf(s);return `<div class="crow"><span class="nm2">${esc(s)}<small class="mu" style="display:block">${n?`${v}/${n} chapitres vus en classe`:''}</small></span><b>${a!=null?f1(a):'–'}</b></div>`}).join('')}</div>
 <div class="card"><p class="lab2">Concentration</p><p class="small">${C.lockForce?'🔒 Blocage des autres applis demandé à chaque séance.':'Le blocage des autres applis n’est pas obligatoire.'}</p><p class="small mu">Pour l’imposer, réglez l’Accès guidé une fois sur son iPhone (Réglages → Accessibilité → Accès guidé) avec un code que vous gardez.</p></div>
 <div class="card"><div class="crow"><span class="nm2">🔔 Me prévenir quand ${esc(C.nom||'mon enfant')} ouvre ou quitte Cogito, ou termine une séance</span><button class="sw ${PAR.notif?'on':''}" id="pnot" role="switch" aria-checked="${!!PAR.notif}" aria-label="Alertes"><i></i></button></div></div>
 <button class="b3d glassb" id="pref">Actualiser</button><button class="linkb" id="unl" style="display:block;margin:10px auto;color:#fff">Délier ce téléphone</button>
 <p class="wh2 small" style="text-align:center">Lecture seule. Les chiffres viennent de l’activité réelle dans l’appli.</p>`);
 $('pref').onclick=()=>{snd('tap');parentHome()};$('pnot').onclick=()=>PAR.notif?parNotifOff():parNotifOn();$('unl').onclick=parUnlink;const tb=$('tabs');if(tb)tb.remove()}
async function parUnlink(){if(!(await ask('Délier ce téléphone ? Il faudra un nouveau code de votre enfant pour revoir son suivi.','Délier')))return;PAR=null;parSave();meet()}
/* élève : relier le téléphone d’un parent (remplace l’ancien espace parent caché dans son téléphone) */
async function parentLinkView(back){back=back||(()=>profilo('par'));
 if(!ACC){view('prof',`<button class="back" id="bk">← Retour</button><h1 class="wh">👪 Relier un parent</h1><div class="card">${coach('Ton parent suit ton travail sur <b>son</b> téléphone. Pour ça, ta progression doit être sauvegardée : crée d’abord ton compte Cogito (30 secondes).')}<button class="b3d gold" id="acc">Créer mon compte</button></div>`);$('bk').onclick=back;$('acc').onclick=()=>accountView(()=>parentLinkView(back),'new');return}
 view('prof',`<button class="back" id="bk">← Retour</button><h1 class="wh">👪 Relier un parent</h1><div class="card" style="text-align:center"><p class="mu">Je crée ton code…</p></div>`);$('bk').onclick=back;
 try{await accPush(true)}catch(e){}
 const r=await accCall({mode:'pcode',token:ACC.token});
 if(r&&r.ok){S.parN=Math.max(1,r.parents||0);S.parChk=day();save()}
 if(!r||!r.ok){view('prof',`<button class="back" id="bk">← Retour</button><h1 class="wh">👪 Relier un parent</h1><div class="card">${coach((r&&r.error)||'Impossible de créer le code pour le moment.')}</div>`);$('bk').onclick=back;return}
 view('prof',`<button class="back" id="bk">← Retour</button><h1 class="wh">👪 Relier un parent</h1>
 <div class="card" style="text-align:center"><p class="mu" style="margin-top:0">Ton parent installe Cogito sur son téléphone, choisit <b>« Je suis parent »</b> et tape ce code :</p><div class="pcodebig">${esc(r.code)}</div><p class="small mu">Valable 30 minutes, une seule fois.</p></div>
 <div class="card"><p class="small" style="margin-top:0">Il verra, sans rien pouvoir modifier : ton emploi du temps, tes devoirs, tes évaluations à venir, tes notes, ton temps de révision et les chapitres vus. S’il active les alertes, il est prévenu quand tu as une nouvelle note, la veille de tes devoirs (vers 19 h), et s’il le choisit quand tu ouvres ou quittes Cogito. Il ne voit pas tes messages ni tes corrections.</p>${r.parents?`<p class="small">👪 ${r.parents} téléphone${r.parents>1?'s':''} parent relié${r.parents>1?'s':''}.</p><button class="b3d white sm" id="unl">Retirer l’accès des parents</button>`:''}</div>
 <button class="b3d glassb" id="pin">🔒 Réglages de blocage (code parent)</button>`);
 $('bk').onclick=back;$('pin').onclick=()=>{PARENT_OK=false;_parentsOld()};if($('unl'))$('unl').onclick=async()=>{if(!(await ask('Retirer l’accès à tous les téléphones parents reliés ?','Retirer')))return;await accCall({mode:'punlink',token:ACC.token});S.parN=0;save();toast('Accès retiré');parentLinkView(back)}}
/* l’onglet « Parents » du suivi devient « Relier un parent » ; l’ancien espace à code reste pour les réglages de blocage */
const _parentsOld=parents;parents=function(){parentLinkView(()=>profilo('suivi'))};
/* on n’impose plus l’étape « montre à un parent » à l’inscription */
parentStep=function(next){next()};
/* ----- notifications aux parents : ouverture, sortie, séance terminée ----- */
function pevt(k,extra){try{if(!ACC||!ACC.token||!S||!S.parN||!window.COGITO_SERVER)return;fetch('/api/account',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign({mode:'pevent',token:ACC.token,k,nom:S.nom},extra||{}))}).catch(()=>{})}catch(e){}}
let POPEN=Date.now(),PHID=0;
document.addEventListener('visibilitychange',()=>{if(PAR||!S)return;if(document.visibilityState==='hidden'){PHID=Date.now();if(RUN)pevt('quit',{det:`Il est sorti en pleine séance${RUN&&RUN.mode?'':''}.`});else pevt('leave',{min:(Date.now()-POPEN)/60000})}
 else if(PHID&&Date.now()-PHID>20*60e3){POPEN=Date.now();pevt('open')}});
{const _b2=boot;boot=function(){const r=_b2.apply(this,arguments);try{if(!PAR&&S){pevt('open');if(ACC&&ACC.token&&(!S.parChk||daysSince(S.parChk)>=1))accCall({mode:'pcount',token:ACC.token}).then(x=>{if(x&&x.ok){S.parN=x.parents||0;S.parChk=day();save()}})}}catch(e){}return r}}
{const _r=resScreen;resScreen=function(r,o){try{if(!PAR&&r)pevt('done',{det:`${o&&o.s?esc(o.s)+' · ':''}${r.tot?`${r.ok}/${r.tot} bonnes réponses`:'séance validée'}`})}catch(e){}return _r.apply(this,arguments)}}
/* le parent active les alertes sur son téléphone */
async function parNotifOn(){if(IOS&&!STANDALONE()){const o=overlay(`<div class="box pop lockbox"><div style="text-align:center;font-size:40px">🔔</div><h2 style="margin:6px 0">D’abord, installez l’appli</h2><p class="mu">Sur iPhone, les alertes marchent seulement depuis l’icône Cogito de l’écran d’accueil.</p><ol class="lsteps"><li>Touchez <b>Partager</b> ⬆︎ en bas de Safari.</li><li><b>Sur l’écran d’accueil</b> → <b>Ajouter</b>.</li><li>Ouvrez Cogito depuis l’icône : votre suivi s’affiche directement.</li></ol><button class="b3d blue" id="nk">J’ai compris</button></div>`);$('nk').onclick=()=>o.remove();return}
 if(!NOTIF_OK()){toastL('Les alertes ne sont pas disponibles sur ce navigateur.');return}
 const perm=await Notification.requestPermission();if(perm!=='granted'){toastL('Alertes refusées. Réglages → Notifications → Cogito pour les autoriser.');return}
 try{const reg=await navigator.serviceWorker.ready;const k=await fetch('/api/push?key=1').then(r=>r.json());if(!k.publicKey){toastL(k.error||'Alertes pas encore prêtes sur ce site.');return}
  let sub=await reg.pushManager.getSubscription();if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(k.publicKey)});
  await fetch('/api/push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),due:[]})});
  const r=await accCall({mode:'psub',ptoken:PAR.ptoken,endpoint:sub.endpoint});if(!r||!r.ok){toastL((r&&r.error)||'Impossible d’activer les alertes.');return}
  PAR.notif=1;parSave();snd('ok');toast('Alertes activées 🔔');parentHome()}catch(e){toastL('Impossible d’activer les alertes : '+String(e&&e.message||e).slice(0,80))}}
async function parNotifOff(){try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();if(sub)await accCall({mode:'psub',ptoken:PAR.ptoken,endpoint:sub.endpoint,off:true})}catch(e){}PAR.notif=0;parSave();toast('Alertes coupées');parentHome()}
