/* ===== Devoirs (Pronote / École Directe), correction par l'IA, moyennes officielles, messagerie ===== */
let DSEG='todo';
/* --- données venues de Pronote : moyennes officielles (avec les coefficients de Pronote), messages, informations --- */
{const _ap=applyPronote;applyPronote=function(r){const c=_ap.apply(this,arguments);try{
 if(Array.isArray(r.periodes)&&r.periodes.length){S.pnPeriods=r.periodes.map(p=>{const a={};(p.moyennes||[]).forEach(m=>{const s=mapSubj(m.s);if(s&&typeof m.v==='number')a[s]={v:m.v,cl:m.classe}});return{n:p.nom,a,g:typeof p.generale==='number'?p.generale:null,cur:!!p.actuelle}});if(!S.pnPerSel||!S.pnPeriods.some(p=>p.n===S.pnPerSel)){const c=S.pnPeriods.find(p=>p.cur)||S.pnPeriods[S.pnPeriods.length-1];S.pnPerSel=c.n}}
 else if(Array.isArray(r.moyennes)&&r.moyennes.length){const a={};r.moyennes.forEach(m=>{const s=mapSubj(m.s);if(s&&typeof m.v==='number')a[s]={v:m.v,cl:m.classe}});S.pnPeriods=[{n:r.periode||'Période en cours',a,g:typeof r.generale==='number'?r.generale:null,cur:true}];S.pnPerSel=S.pnPeriods[0].n}
 if(Array.isArray(r.messages))S.msgs=r.messages.slice(0,10);if(Array.isArray(r.infos))S.infos=r.infos.slice(0,8);save()}catch(e){}return c}}
const pnPer=()=>(S.pnPeriods||[]).find(p=>p.n===S.pnPerSel)||null;
{const _avg=avgOf;avgOf=function(s,upTo){const p=pnPer();if(!upTo&&p&&Object.keys(p.a).length)return p.a[s]?p.a[s].v:null;return _avg(s,upTo)}}
{const _gen=genAvg;genAvg=function(upTo){const p=pnPer();if(!upTo&&p&&p.g!=null)return p.g;return _gen(upTo)}}
/* choix de la période (trimestre / semestre), comme dans Pronote */
{const _pf=profilo;profilo=function(sec){const r=_pf.apply(this,arguments);try{if((sec||'suivi')==='suivi'&&(S.pnPeriods||[]).length&&!$('pper')){const d=document.createElement('div');d.id='pper';d.innerHTML=`<p class="wh2 small" style="margin:8px 0 4px">Moyennes officielles ${S.pronote&&S.pronote.src==='ed'?'École Directe':'Pronote'} :</p><div class="row wrap">${S.pnPeriods.map(p=>`<button class="chip ${p.n===S.pnPerSel?'on':''}" data-per="${esc(p.n)}">${esc(p.n)}${p.cur?' •':''}</button>`).join('')}</div>`;const seg=A.querySelector('.seg');(seg||A.firstChild).after(d);d.querySelectorAll('[data-per]').forEach(b=>b.onclick=()=>{S.pnPerSel=b.dataset.per;save();snd('sel');profilo('suivi')})}}catch(e){}return r}}
/* --- messages non lus --- */
function unreadCount(){S.msgSeen=S.msgSeen||{};const m=(S.msgs||[]).filter(x=>x.nonlu&&!S.msgSeen['m'+x.id+x.d]).length,i=(S.infos||[]).filter(x=>!x.lu&&!S.msgSeen['i'+x.id]).length;return m+i}
function messagesView(back){back=back||home;S.msgSeen=S.msgSeen||{};const ms=S.msgs||[],is=S.infos||[];const dt=d=>d?new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'';
 view('home',`<button class="back" id="bk">← Retour</button><h1 class="wh">Messages</h1><p class="wh2">Ta messagerie Pronote et les informations de ton établissement, au même endroit.</p>
 ${is.length?`<div class="card"><p class="lab2">Informations de l’établissement</p>${is.map(x=>`<details class="msg ${!x.lu&&!S.msgSeen['i'+x.id]?'new':''}"><summary><b>${esc(x.t)}</b><small>${esc(x.de)} · ${dt(x.d)}</small></summary><p>${esc(x.txt||'(pas de texte)')}</p></details>`).join('')}</div>`:''}
 ${ms.length?`<div class="card"><p class="lab2">Messagerie</p>${ms.map(x=>`<details class="msg ${x.nonlu&&!S.msgSeen['m'+x.id+x.d]?'new':''}"><summary><b>${esc(x.t)}</b><small>${esc(x.de)} · ${dt(x.d)}${x.nonlu?` · ${x.nonlu} non lu${x.nonlu>1?'s':''}`:''}</small></summary><p>${esc(x.txt||'Ouvre Pronote pour lire toute la conversation.')}</p></details>`).join('')}</div>`:''}
 ${!is.length&&!ms.length?`<div class="card">${coach('Aucun message pour l’instant. Ils arrivent ici quand Pronote est connecté.')}</div>`:''}<p class="wh2 small" style="text-align:center">Pour répondre, utilise Pronote.</p>`);
 $('bk').onclick=back;is.forEach(x=>S.msgSeen['i'+x.id]=1);ms.forEach(x=>S.msgSeen['m'+x.id+x.d]=1);save()}
{const _hm=home;home=function(){const r=_hm.apply(this,arguments);try{const n=unreadCount();const ch=A.querySelector('.topbar .chips');if(ch&&(S.msgs||S.infos)&&!$('msgc')){const b=document.createElement('button');b.id='msgc';b.className='chipw msgc';b.innerHTML=`📬<span class="msgl">Messages</span>${n?` <b>${n}</b>`:''}`;b.setAttribute('aria-label','Messages');ch.prepend(b);b.onclick=()=>{snd('tap');messagesView(home)}}}catch(e){}return r}}
/* --- onglet Devoirs : à faire (Pronote) + contrôles --- */
const DSEGH=()=>`<div class="seg"><button data-dseg="todo" class="${DSEG==='todo'?'on':''}">Devoirs</button><button data-dseg="ctl" class="${DSEG==='ctl'?'on':''}">Contrôles</button><button data-dseg="edt" class="${DSEG==='edt'?'on':''}">Emploi du temps</button></div>`;
function wireDseg(){A.querySelectorAll('[data-dseg]').forEach(b=>b.onclick=()=>{DSEG=b.dataset.dseg;snd('sel');envoyo()})}
{const _env=envoyo;envoyo=function(){if(DSEG==='todo')return devoirsTab();if(DSEG==='edt')return edtTab();const r=_env.apply(this,arguments);try{const h=A.querySelector('h1');if(h&&!A.querySelector('[data-dseg]')){h.insertAdjacentHTML('afterend',DSEGH());wireDseg()}}catch(e){}return r}}
function devoirsTab(){const t=day(),tm=day(Date.now()+864e5);const all=(S.devoirs||[]).filter(d=>d.d>=t).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);const todo=all.filter(d=>!d.done),done=(S.devoirs||[]).filter(d=>d.done&&daysSince(d.dd||d.d)<=7).slice(-8).reverse();
 const grp=[['Pour demain',todo.filter(d=>d.d<=tm)],['Cette semaine',todo.filter(d=>d.d>tm&&-daysSince(d.d)<=7)],['Plus tard',todo.filter(d=>-daysSince(d.d)>7)]].filter(g=>g[1].length);
 const item=d=>{const cor=S.devCor&&S.devCor[d.id];return `<div class="dvi ${d.ctrl?'ctl':''}"><div class="row sp"><b>${d.ctrl?'📝 ':''}${esc(d.s)}</b><small class="mu">${countdown(d.d)}</small></div><p class="dvt">${esc(d.t)}</p>${d.done?`<p class="small okt">✓ Fait${cor&&cor.note?` · ${esc(cor.note)}`:''}</p>${cor?`<button class="linkb" data-dcv="${d.id}">Voir la correction</button>`:''}`:d.ctrl?`<button class="b3d gold sm" data-dprep="${d.id}">Préparer ce contrôle</button>`:`<div class="row"><button class="b3d gold sm" data-dcor="${d.id}">📸 Corriger mon devoir</button></div>`}</div>`};
 view('env',`<h1 class="wh">Agenda</h1>${DSEGH()}
 ${S.pronote&&S.pronote.token?`<p class="wh2 small" style="margin:6px 0">Synchronisé avec ${S.pronote.src==='ed'?'École Directe':'Pronote'}${S.pronote.last?' · '+new Date(S.pronote.last).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):''} <button class="linkb" id="dsync" style="color:#fff;text-decoration:underline">Actualiser</button></p>`:`<button class="card tap tipc" id="dcon" style="display:block;width:100%;text-align:left"><b>Relie Pronote ou École Directe</b><br><small class="mu">Tes devoirs arrivent ici tout seuls →</small></button>`}
 ${grp.length?grp.map(([gt,ds])=>`<p class="lab2 wh2" style="margin:14px 0 6px">${gt}</p><div class="card">${ds.map(item).join('')}</div>`).join(''):`<div class="card">${coach(S.pronote&&S.pronote.token?'Aucun devoir à faire pour le moment. Profites-en pour avancer tes révisions !':'Aucun devoir pour l’instant.')}</div>`}
 ${done.length?`<details class="card"><summary><b>Faits récemment (${done.length})</b></summary>${done.map(item).join('')}</details>`:''}`);
 wireDseg();if($('dsync'))$('dsync').onclick=async()=>{$('dsync').textContent='…';await pnSync(false);devoirsTab()};if($('dcon'))$('dcon').onclick=()=>pronoteScreen(devoirsTab);
 A.querySelectorAll('[data-dcor]').forEach(b=>b.onclick=()=>{snd('tap');devoirCorrect(+b.dataset.dcor)});A.querySelectorAll('[data-dcv]').forEach(b=>b.onclick=()=>devoirCorView(+b.dataset.dcv));
 A.querySelectorAll('[data-dprep]').forEach(b=>b.onclick=()=>devoirSheet(+b.dataset.dprep,devoirsTab))}
/* --- correction d'un devoir en photo --- */
async function devoirCorrect(id){const d=(S.devoirs||[]).find(x=>x.id===id);if(!d)return;
 const o=overlay(`<div class="box pop"><div style="font-size:40px">📸</div><h2 style="margin:6px 0">Corriger mon devoir</h2><p class="mu" style="margin:0 0 6px">${esc(d.s)} · « ${esc(d.t.slice(0,90))}${d.t.length>90?'…':''} »</p><p class="small" style="margin:0 0 14px">Prends en photo ta feuille ou ton cahier (jusqu’à 3 photos). Je vérifie que c’est fait et je te corrige.</p><button class="b3d blue" id="dc1">Prendre une photo</button><button class="b3d violet" id="dc2">Choisir dans la galerie</button><button class="b3d white" id="dc3">Annuler</button></div>`);
 $('dc3').onclick=()=>o.remove();const go=async cap=>{const fs=(await pickFiles(cap,'image/*')).filter(f=>f.type.startsWith('image/')).slice(0,3);if(!fs.length)return;o.remove();
  if(!(await imgCan())){const ok=await devoirProof(d);if(ok){d.done=true;d.dd=day();markDone('pd'+d.id);save();toast('Devoir validé ✓')}return devoirsTab()}
  loading('Je lis ton devoir et je le corrige…');let r=null;try{r=await aiImgJson(`Tu es un professeur bienveillant et exigeant. Un élève de ${NIV[S.niv]||S.niv} t'envoie la photo de son devoir.
Matière : ${d.s}. Consigne du professeur : « ${d.t.slice(0,600)} ».
1) Vérifie que la photo montre bien un travail d'élève qui correspond à cette consigne. 2) Corrige-le : ce qui est juste, ce qui est faux et pourquoi, ce qui manque. Tutoie l'élève, phrases courtes, encourageant.
Réponds UNIQUEMENT en JSON : {"fait":true|false,"raison":"si fait=false, pourquoi en une phrase","resume":"bilan en 1 ou 2 phrases","points":[{"ok":true|false,"titre":"exercice ou question","explication":"correction précise"}],"note":"estimation du type 14/20, ou null si ce n'est pas notable","conseil":"le conseil le plus utile pour progresser"}`,fs)}catch(e){r=null}
  if(!r){toastL('Je n’ai pas réussi à lire ta photo. Réessaie avec une photo plus nette.');return devoirsTab()}
  if(r.fait===false){snd('ko');const o2=overlay(`<div class="box pop">${perso(90,{mood:'sad'})}<h2>Pas encore validé</h2><p>${esc(r.raison||'Je ne vois pas le travail demandé sur cette photo.')}</p><button class="b3d gold" id="ok2">Compris</button></div>`);$('ok2').onclick=()=>{o2.remove();devoirsTab()};return}
  S.devCor=S.devCor||{};S.devCor[d.id]={t:Date.now(),...r};d.done=true;d.dd=day();markDone('pd'+d.id);xpAdd(10);save();snd('win');confetti(50);devoirCorView(d.id)};
 $('dc1').onclick=()=>go(true);$('dc2').onclick=()=>go(false)}
function devoirCorView(id){const d=(S.devoirs||[]).find(x=>x.id===id),c=S.devCor&&S.devCor[id];if(!d||!c)return devoirsTab();
 view('env',`<button class="back" id="bk">← Devoirs</button><p class="wh2" style="margin:0">${esc(d.s)} · correction</p><h1 class="wh">${esc(d.t.slice(0,70))}${d.t.length>70?'…':''}</h1>
 <div class="card">${c.note?`<div class="gpc" style="text-align:center;color:#6D28D9">${esc(c.note)}</div>`:''}${c.resume?`<p>${esc(c.resume)}</p>`:''}
 ${(c.points||[]).map(p=>`<div class="cpt ${p.ok?'ok':'ko'}"><b>${p.ok?'✓':'✗'} ${esc(p.titre||'')}</b><p>${esc(p.explication||'')}</p></div>`).join('')}
 ${c.conseil?`<div class="ffess" style="margin-top:12px"><b>💡 Mon conseil</b><p>${esc(c.conseil)}</p></div>`:''}<p class="small mu" style="margin-top:12px">Correction faite par l’IA : ton professeur reste la référence.</p></div><button class="b3d gold" id="bk2">Retour aux devoirs</button>`);
 $('bk').onclick=$('bk2').onclick=()=>devoirsTab()}

/* ===== Emploi du temps + sommeil optimal ===== */
{const _ap2=applyPronote;applyPronote=function(r){const c=_ap2.apply(this,arguments);try{if(Array.isArray(r.edt)){S.edt=r.edt;save()}}catch(e){}return c}}
const hm2m=t=>{const [h,m]=String(t).split(':').map(Number);return h*60+(m||0)},m2hm=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+'h'+String(m%60).padStart(2,'0')};
function firstCourse(d){const l=(S.edt||[]).filter(x=>x.d===d&&!x.annule).sort((a,b)=>a.h0<b.h0?-1:1)[0];if(l)return{h:l.h0,src:'edt',s:l.s};const wd=new Date(d+'T12:00').getDay();if(wd===0||wd===6)return null;if(S.firstH)return{h:S.firstH,src:'manuel'};return null}
/* Cycles de sommeil d'environ 90 min + 15 min pour s'endormir ; il faut 8 à 10 h aux ados */
function sleepPlan(d){const fc=firstCourse(d);if(!fc)return null;const wake=hm2m(fc.h)-60;return{fc,wake,best:wake-6*90-15,late:wake-5*90-15}}
function edtTab(){const t=day();const days=[];for(let i=0;i<7&&days.length<5;i++){const d=day(Date.now()+i*864e5);const wd=new Date(d+'T12:00').getDay();if(wd!==0&&wd!==6)days.push(d)}
 S.edtSel=days.includes(S.edtSel)?S.edtSel:days[0];const sel=S.edtSel;const ls=(S.edt||[]).filter(x=>x.d===sel).sort((a,b)=>a.h0<b.h0?-1:1);
 const tomorrow=day(Date.now()+864e5),sp=sleepPlan(tomorrow),fmtD=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'});
 view('env',`<h1 class="wh">Agenda</h1>${DSEGH()}
 <div class="card sleepc"><p class="lab2">😴 Ton sommeil ce soir</p>${sp?`<p class="small mu" style="margin:0 0 10px">Demain, premier cours à <b>${sp.fc.h.replace(':','h')}</b>${sp.fc.s?` (${esc(subjName(sp.fc.s))})`:''} → réveil <b>1 h avant</b>.</p>
  <div class="slrow"><div class="slb best"><small>Coucher idéal</small><b>${m2hm(sp.best)}</b><small>9 h de sommeil · 6 cycles</small></div><div class="slb"><small>Au plus tard</small><b>${m2hm(sp.late)}</b><small>7 h 30 · 5 cycles</small></div><div class="slb"><small>Réveil</small><b>${m2hm(sp.wake)}</b><small>en fin de cycle</small></div></div>
  <p class="small mu" style="margin:10px 0 0">À ton âge, il faut 8 à 10 h de sommeil. Se réveiller à la fin d’un cycle de 90 min évite d’être dans le brouillard. Pose ton téléphone 30 min avant.</p>`
  :`<p class="small" style="margin:0 0 8px">${new Date(tomorrow+'T12:00').getDay()%6===0?'Pas cours demain : garde à peu près tes horaires (lève-toi au plus 1 à 2 h plus tard).':'Dis-moi à quelle heure tu commences demain :'}</p>${new Date(tomorrow+'T12:00').getDay()%6===0?'':`<div class="row"><input type="time" id="fch" value="${S.firstH||'08:00'}" style="flex:1;margin:0"><button class="b3d gold sm" id="fchok" style="width:auto;margin:0 0 0 8px">Calculer</button></div>`}`}</div>
 <div class="dsel">${days.map(d=>`<button class="chip ${d===sel?'on':''}" data-ed="${d}">${d===t?'Aujourd’hui':d===tomorrow?'Demain':fmtD(d)}</button>`).join('')}</div>
 <div class="card">${ls.length?ls.map(l=>`<div class="edl ${l.annule?'ann':''}"><span class="edh">${l.h0.replace(':','h')}<small>${l.h1.replace(':','h')}</small></span><span class="edb" style="--c:${(COL[mapSubj(l.s)]||'#8B5CF6')}"><b>${esc(subjName(l.s))}</b><small>${esc([l.salle,l.prof].filter(Boolean).join(' · '))}${l.annule?' · <i>annulé</i>':''}${l.info&&!l.annule?' · '+esc(l.info):''}</small></span></div>`).join(''):coach(S.pronote&&S.pronote.token?'Pas de cours ce jour-là (ou emploi du temps pas encore synchronisé : touche Actualiser dans Devoirs).':'Relie Pronote ou École Directe pour voir ton emploi du temps ici.')}</div>`);
 wireDseg();A.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{S.edtSel=b.dataset.ed;edtTab()});if($('fchok'))$('fchok').onclick=()=>{S.firstH=$('fch').value||'08:00';save();edtTab()}}
/* rappel « heure du coucher » (30 min avant le coucher idéal), seulement les soirs d'école */
{const _np2=notifPlan;notifPlan=function(){const out=_np2.apply(this,arguments);try{if(S.sleepNotif!==false){const sp=sleepPlan(day(Date.now()+864e5));if(sp){const at=atH(Date.now()+864e5,0,0)+(sp.best-30)*60e3;if(at>Date.now()+5*60e3)out.push({at,title:'😴 Bientôt l’heure de dormir',body:`Cours à ${sp.fc.h.replace(':','h')} demain : couche-toi vers ${m2hm(sp.best)} pour être au top.`})}}}catch(e){}return out.sort((a,b)=>a.at-b.at).slice(0,6)}}

function subjName(x){try{const m=mapSubj(x);if(m)return m}catch(e){}return typeof pnNice==='function'?pnNice(x):x}

/* les devoirs déjà importés avec un code de matière (ESP2, AGL1…) sont rangés dans la bonne matière */
(function(){try{if(!S||!S.devoirs)return;let ch=0;S.devoirs.forEach(d=>{const m=mapSubj(d.s);if(m&&m!==d.s){d.s=m;ch++}});if(ch)save()}catch(e){}})();

/* ===== Nova prof particulier : aide à FAIRE ses devoirs ===== */
const TUTOR_RULES=`Tu es Nova, un professeur particulier bienveillant qui aide un élève à FAIRE ses devoirs, pas à les faire à sa place.
Règles :
- Méthode socratique : guide pas à pas, une seule étape ou une seule question à la fois. Ne donne jamais toute la réponse d'un exercice noté d'un coup.
- Si l'élève bloque après deux essais, montre la méthode sur un exemple proche (autres nombres, autre texte), puis laisse-le appliquer.
- « Vérifie ma réponse » : dis ce qui est juste, signale où est l'erreur et donne un indice pour la corriger, sans écrire la correction complète.
- « Un exercice pour m'entraîner » : invente un exercice court du même type, adapté à son niveau, et attends sa réponse.
- Adapte le vocabulaire à son niveau. Tutoie, encourage, reste concret.
- Réponds en français, en 90 mots maximum, en texte simple : pas de titres, pas de LaTeX (écris les maths comme x² + 3x = 0). Tu peux mettre un mot important entre **astérisques**.
- Si la question n'a rien à voir avec les devoirs, ramène gentiment l'élève à son travail.`;
function tutorDev(id){if(id==='libre'){const L=S.tutor&&S.tutor.libre;return {id:'libre',s:(L&&L.s)||'',t:'Exercice libre',free:1}}return (S.devoirs||[]).find(x=>String(x.id)===String(id))}
function tutorPrompt(d,T,extra){const s=d.s||'matière non précisée';let ctx=`Élève de ${NIV[S.niv]||S.niv||'lycée'}${S.voie==='t'&&S.serie?', série '+S.serie:''}. Matière : ${s}.`;
 try{const a=d.s&&avgOf(d.s);if(a!=null)ctx+=` Sa moyenne dans cette matière : ${Math.round(a*10)/10}/20${a<10?' (il a besoin d’explications très progressives)':a>=15?' (il est à l’aise, tu peux aller plus vite)':''}.`}catch(e){}
 if(!d.free)ctx+=`\nConsigne donnée par le professeur (Pronote) : « ${String(d.t).slice(0,600)} ».`;
 if(T.enonce)ctx+=`\nÉnoncé de l'exercice (lu sur sa photo) : « ${T.enonce.slice(0,2500)} ».`;
 const h=T.msgs.slice(-14).map(m=>(m.r==='e'?'Élève : ':'Nova : ')+(m.img?'[photo envoyée] ':'')+(m.t||'')).join('\n');
 return `${TUTOR_RULES}\n\n${ctx}\n\nConversation jusqu'ici :\n${h}\n${extra||''}\nÉcris maintenant uniquement la prochaine réponse de Nova.`}
const tmd=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
let TBUSY=false;
async function tutorAsk(d,T,img){TBUSY=true;tutorDraw(d);let r=null;
 try{if(img&&!T.enonce){r=await aiImgJson(`${TUTOR_RULES}\n\nL'élève (${NIV[S.niv]||S.niv}, ${d.s||'matière à deviner'}) t'envoie la photo de l'énoncé de son exercice${d.free?'':` (consigne Pronote : « ${String(d.t).slice(0,300)} »)`}.\nRecopie fidèlement l'énoncé, puis écris ton premier message : reformule simplement ce qu'on demande et pose-lui une première question pour démarrer.\nRéponds UNIQUEMENT en JSON : {"matiere":"matière devinée","enonce":"énoncé recopié","message":"ton premier message à l'élève"}`,[img]);
   if(r&&r.enonce){T.enonce=String(r.enonce);if(d.free&&!T.s&&r.matiere)T.s=String(r.matiere).slice(0,30);r=r.message}else r=null}
  else if(img){const bl=[await shrink(img)];r=await aiImg(tutorPrompt(d,T,'(La dernière photo de l’élève est jointe : lis ce qu’il a écrit.)'),bl,120000)}
  else{const sm=await sampler();if(sm){const o=await wait(sm(tutorPrompt(d,T)),70000);r=((o&&o.text)||'').trim()}}}catch(e){r=null}
 TBUSY=false;if(r){T.msgs.push({r:'n',t:String(r).slice(0,1500)});snd('ok',1)}else T.msgs.push({r:'n',t:window.AI_LASTERR?'Petit souci de mon côté ('+window.AI_LASTERR+'). Réessaie dans un instant.':'Je n’ai pas réussi à répondre. Réessaie dans un instant.',err:1});
 T.msgs=T.msgs.slice(-40);{let k=0;for(let i=T.msgs.length-1;i>=0;i--)if(T.msgs[i].img&&++k>2)delete T.msgs[i].img}T.at=Date.now();try{const ids=new Set((S.devoirs||[]).map(x=>String(x.id)));Object.keys(S.tutor).forEach(k=>{const u=S.tutor[k];if(k!=='libre'&&!k.startsWith('q:')&&!ids.has(k)||Date.now()-(u.at||0)>30*864e5&&k!==String(d.id))delete S.tutor[k]})}catch(e){}save();if(TUT===d.id)tutorDraw(d)}
let TUT=null;
const TCHIPS=[['q','🤔 Je ne comprends pas la consigne'],['i','💡 Donne-moi un indice'],['v','✅ Vérifie ma réponse'],['m','📐 Explique-moi la méthode'],['x','🏋️ Un exercice pour m’entraîner']];
async function tutorView(id){const d=tutorDev(id);if(!d)return devoirsTab();TUT=d.id;S.tutor=S.tutor||{};
 if(!S.tutor[d.id])S.tutor[d.id]={msgs:[{r:'n',t:d.free?'Salut ! 👋 On fait un exercice ensemble ? Envoie-moi une **photo de l’énoncé** avec 📷, ou écris-le moi. Je ne te donne pas la réponse : je t’aide à la trouver.':`Salut ! 👋 On s’attaque à ce devoir de **${d.s}** ensemble. Envoie-moi une **photo de l’énoncé** avec 📷, ou dis-moi où tu bloques. Je ne fais pas le devoir à ta place : je t’aide à le comprendre et à le réussir.`}]};
 const T=S.tutor[d.id];if(d.free)d.s=T.s||'';
 if(!(await aiCan())){view('env',`<button class="back" id="bk">← Devoirs</button><h1 class="wh">Nova, prof particulier</h1><div class="card">${coach('L’aide aux devoirs se réveille dès que l’IA est activée sur Cogito. En attendant, tu peux toujours faire valider ton devoir en photo.')}</div>`);$('bk').onclick=()=>{TUT=null;devoirsTab()};return}
 tutorDraw(d)}
function tutorDraw(d){const T=S.tutor[d.id];const ta=$('tin'),keep=ta?ta.value:'';
 view('env',`<button class="back" id="bk">← Devoirs</button><p class="wh2" style="margin:0">${d.free?'Exercice libre':esc(d.s)+' · '+esc(countdown(d.d))}</p><h1 class="wh" style="font-size:24px">🧑‍🏫 On le fait ensemble</h1>
 ${d.free?`<div class="tsub">${S.mats.map(m=>`<button class="chip ${T.s===m?'on':''}" data-ts="${esc(m)}">${esc(m)}</button>`).join('')}</div>`:`<p class="wh2 small" style="margin:-4px 0 10px">« ${esc(String(d.t).slice(0,140))}${String(d.t).length>140?'…':''} »</p>`}
 <div class="card" style="padding:0">${T.enonce?`<details class="tenon" style="margin:12px 12px 0"><summary>📄 Énoncé lu sur ta photo</summary>${tmd(T.enonce)}</details>`:''}<div class="tchat" id="tchat">${T.msgs.map(m=>m.r==='e'?`<div class="tm eleve"><div class="tpw">${m.img?`<img class="tpic" src="${m.img}" alt="Photo envoyée">`:''}${m.t?`<p>${tmd(m.t)}</p>`:''}</div></div>`:`<div class="tm nova">${perso(38)}<p>${tmd(m.t)}</p></div>`).join('')}${TBUSY?`<div class="tm nova">${perso(38)}<p class="ttyp" aria-label="Nova écrit"><i></i><i></i><i></i></p></div>`:''}</div></div>
 <div class="tchips">${TCHIPS.map(([k,l])=>`<button class="chip" data-tc="${k}" ${TBUSY?'disabled':''}>${l}</button>`).join('')}</div>
 <div class="tbar"><button class="tph" id="tph" aria-label="Envoyer une photo" ${TBUSY?'disabled':''}>📷</button><textarea id="tin" rows="1" placeholder="Ta réponse ou ta question…" aria-label="Message pour Nova"></textarea><button class="tsend" id="tsend" aria-label="Envoyer" ${TBUSY?'disabled':''}>➤</button></div>
 ${d.free?'':`<button class="b3d gold" id="tdone" style="margin-top:14px">✅ J’ai fini : faire corriger mon devoir</button>`}
 <p class="small wh2" style="margin:10px 0 0;text-align:center">Nova t’aide à comprendre : c’est toi qui fais le devoir. Ton professeur reste la référence.</p>`);
 const ch=$('tchat');ch.scrollTop=ch.scrollHeight;const inp=$('tin');inp.value=keep;
 inp.oninput=()=>{inp.style.height='auto';inp.style.height=Math.min(120,inp.scrollHeight)+'px'};
 $('bk').onclick=()=>{TUT=null;snd('tap');devoirsTab()};
 const send=t=>{t=String(t||'').trim();if(!t||TBUSY)return;T.msgs.push({r:'e',t:t.slice(0,1200)});inp.value='';snd('tap');tutorAsk(d,T)};
 $('tsend').onclick=()=>send(inp.value);inp.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(inp.value)}};
 A.querySelectorAll('[data-tc]').forEach(b=>b.onclick=()=>{const k=b.dataset.tc,l=TCHIPS.find(x=>x[0]===k)[1].replace(/^\S+\s/,'');
  if(k==='v'&&!inp.value.trim()){inp.placeholder='Écris ta réponse ici, puis touche ➤ (ou envoie une photo 📷)';inp.focus();T.vmode=1;return}
  send(k==='v'?'Vérifie ma réponse : '+inp.value.trim():l)});
 A.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{T.s=b.dataset.ts;d.s=T.s;save();snd('sel');tutorDraw(d)});
 $('tph').onclick=async()=>{if(TBUSY)return;const fs=(await pickFiles(false,'image/*')).filter(f=>f.type.startsWith('image/'));if(!fs.length)return;
  let th='';try{const bl=await shrink(fs[0]);th=await new Promise(r=>{const c=document.createElement('canvas'),im=new Image();im.onload=()=>{const k=Math.min(1,360/im.width);c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.6));URL.revokeObjectURL(im.src)};im.onerror=()=>r('');im.src=URL.createObjectURL(bl)})}catch(e){}
  const t=inp.value.trim();inp.value='';T.msgs.push({r:'e',t,img:th||undefined});tutorAsk(d,T,fs[0])};
 if($('tdone'))$('tdone').onclick=()=>{TUT=null;devoirCorrect(d.id)}}
/* bouton « M'aider à le faire » sur chaque devoir + accès libre */
{const _dt=devoirsTab;devoirsTab=function(){const r=_dt.apply(this,arguments);try{
 A.querySelectorAll('[data-dcor]').forEach(b=>{const id=b.dataset.dcor;const h=document.createElement('button');h.className='b3d violet sm';h.dataset.dhelp=id;h.textContent=(S.tutor&&S.tutor[id]&&S.tutor[id].msgs.length>1)?'🧑‍🏫 Reprendre avec Nova':'🧑‍🏫 M’aider à le faire';b.parentNode.insertBefore(h,b);h.onclick=()=>{snd('tap');tutorView(id)}});
 const sg=A.querySelector('.seg');if(sg&&!$('tfree')){sg.insertAdjacentHTML('afterend',`<button class="card tap thelp" id="tfree"><span class="ti">🧑‍🏫</span><span><b>Nova, ton prof particulier</b><br><small class="mu">Un exercice qui bloque ? Envoie l’énoncé, on le fait ensemble.</small></span></button>`);$('tfree').onclick=()=>{snd('tap');tutorView('libre')}}
}catch(e){}return r}}
