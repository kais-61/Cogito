/* ===== Suivi de l’année : Cogito sait où en est l’élève, chapitre par chapitre ===== */
/* état d’un chapitre : 'vu' (fait en classe), 'ec' (en cours), 'av' (à venir) */
function chState(s,t){const o=S.chap[ckey(s,t)];return o&&o.ec?'ec':o&&o.vu?'vu':'av'}
function setCh(s,t,st,src){const k=ckey(s,t);const o=S.chap[k]=S.chap[k]||{};o.vu=st!=='av';o.ec=st==='ec';o.src=src||'moi';if(o.vu&&!o.d0)o.d0=day();}
function seenChaps(s){return allChaps(s).filter(c=>c.custom||chState(s,c.t)!=='av')}
function needWhere(s){const ch=allChaps(s).filter(c=>!c.custom);return ch.length>0&&!ch.some(c=>chState(s,c.t)!=='av')&&!(S.whereOk&&S.whereOk[s])}
/* les révisions ne portent que sur ce qui a été vu en classe */
/* la séance colle au cours : le chapitre en cours en classe, sinon le dernier vu. Jamais un chapitre hors de ce qu’il travaille. */
function curChap(s){const chs=allChaps(s).filter(c=>!c.custom);const ec=chs.filter(c=>chState(s,c.t)==='ec');if(ec.length)return ec.map(c=>c.t);
 const vu=chs.map((c,i)=>({c,i,o:S.chap[ckey(s,c.t)]||{}})).filter(x=>x.o.vu);if(!vu.length)return [];
 vu.sort((a,b)=>((b.o.d1||b.o.d0||'')>(a.o.d1||a.o.d0||'')?1:(b.o.d1||b.o.d0||'')<(a.o.d1||a.o.d0||'')?-1:b.i-a.i));return [vu[0].c.t]}
chosen=function(s){const cur=curChap(s);if(cur.length)return cur;return allChaps(s).filter(c=>c.custom).slice(-1).map(c=>c.t)};
{const _sc=subjCards;subjCards=function(s){const seen=new Set(seenChaps(s).map(c=>c.t));return _sc(s).filter(c=>!c.ch||seen.has(c.ch)||!allChaps(s).some(x=>x.t===c.ch))}}
/* avant une révision dans une matière où l’on ne sait pas encore où en est l’élève : on lui demande */
{const _sc=startCards;startCards=function(s,cards,back,onR){if(!cards){if(s&&needWhere(s))return whereAmI(s,()=>startCards(s,cards,back,onR),back);if(s){const cur=new Set(curChap(s));if(cur.size){const all=subjCards(s),now=Date.now();const mine=all.filter(c=>cur.has(c.ch));const due=all.filter(c=>!cur.has(c.ch)&&S.cards[cid(c)]&&S.cards[cid(c)].next<=now).slice(0,3);if(mine.length>=3)return _sc.call(this,s,mine.concat(due),back,onR)}}if(!s){const m=S.mats.find(needWhere);const pool=[];S.mats.forEach(x=>pool.push(...subjCards(x)));if(pool.length<3&&m)return whereAmI(m,()=>startCards(s,cards,back,onR),back)}}return _sc.apply(this,arguments)}}
{const _l=launcher;launcher=function(s){if(needWhere(s))return whereAmI(s,()=>_l.apply(this,arguments),()=>home());return _l.apply(this,arguments)}}
/* écran « Où en es-tu ? » */
function whereAmI(s,after,back){const chs=allChaps(s).filter(c=>!c.custom);const auto=chs.some(c=>{const o=S.chap[ckey(s,c.t)];return o&&o.src==='pronote'});
 const lbl={vu:'✓ Vu',ec:'● En cours',av:'Pas encore'};
 const draw=()=>{view(TAB||'mats',`${back?'<button class="back" id="bk">← Retour</button>':''}<h1 class="wh">📍 Où en es-tu en ${esc(s)} ?</h1>
 ${coach(auto?'J’ai lu ton cahier de textes Pronote et coché ce que ton prof a déjà fait. Vérifie et corrige si besoin.':'Touche les chapitres déjà faits en classe. Je ne t’interrogerai <b>que</b> sur ceux-là, et je te préviendrai quand il faudra réviser le suivant.')}
 <div class="card" style="padding:6px 12px">${chs.map((c,i)=>{const st=chState(s,c.t);return `<button class="wrow ${st}" data-w="${i}"><span class="wn">${i+1}</span><span class="wt">${esc(c.t)}</span><span class="wst">${lbl[st]}</span></button>`}).join('')}</div>
 <p class="wh2 small" style="text-align:center;margin:4px 0 10px">Une touche : vu · deux : en cours · trois : pas encore</p>
 <button class="b3d gold" id="wok">C’est bon</button>`);
  if($('bk'))$('bk').onclick=back;A.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const c=chs[+b.dataset.w],st=chState(s,c.t);const nx=st==='av'?'vu':st==='vu'?'ec':'av';
   if(nx==='ec')chs.forEach(x=>{if(x.t!==c.t&&chState(s,x.t)==='ec')setCh(s,x.t,'vu')});setCh(s,c.t,nx,'moi');save();snd('sel');draw()});
  $('wok').onclick=()=>{S.whereOk=S.whereOk||{};S.whereOk[s]=day();save();snd('ok');if(!seenChaps(s).length){toastL('Aucun chapitre vu pour l’instant : je te propose de découvrir le premier en avance.');return ficheScreen(s,chs[0].t,after||home,'mats')}(after||home)()}};
 draw()}
/* ----- lecture du cahier de textes Pronote : ce que le prof a fait en classe ----- */
function cdtMatch(s,txt){const ws=norm(txt).split(' ').filter(w=>w.length>=5&&!STOP.has(w));if(ws.length<1)return null;let best=null,bs=0;
 allChaps(s).filter(c=>!c.custom).forEach(c=>{const tw=norm(c.t).split(' ').filter(w=>w.length>=5&&!STOP.has(w));const C=coursOf(s,c.t);const extra=C?norm((C.d||[]).map(d=>d[0]).join(' ')+' '+(C.r||[]).map(r=>r[0]).join(' ')).split(' ').filter(w=>w.length>=5):[];
  let sc=0;ws.forEach(w=>{const p=w.slice(0,6);if(tw.some(x=>x.startsWith(p)||w.startsWith(x.slice(0,6))))sc+=2;else if(extra.some(x=>x.startsWith(p)))sc+=1});if(sc>bs){bs=sc;best=c}});
 return bs>=2?best:null}
async function applyCdt(list){if(!Array.isArray(list)||!list.length)return 0;S.cdt=list.slice(-400);const by={};let n=0;
 list.forEach(x=>{const s=mapSubj(x.s)||x.s;if(!S.mats.includes(s))return;const c=cdtMatch(s,x.t+' '+x.x);if(!c)return;(by[s]=by[s]||{});const o=by[s][c.t]=by[s][c.t]||{d0:x.d,d1:x.d,n:0};o.n++;if(x.d<o.d0)o.d0=x.d;if(x.d>o.d1)o.d1=x.d});
 /* si l’IA est là, elle range les titres que les mots-clés n’ont pas su ranger (une fois par titre) */
 try{if(await aiCan()){S.cdtAI=S.cdtAI||{};const todo=[];list.forEach(x=>{const s=mapSubj(x.s)||x.s;if(!S.mats.includes(s)||!x.t||cdtMatch(s,x.t+' '+x.x))return;const h=hash(s+'|'+x.t);if(S.cdtAI[h]===undefined&&!todo.some(y=>y.h===h))todo.push({h,s,t:x.t,d:x.d})});
  const bySub={};todo.slice(-60).forEach(x=>(bySub[x.s]=bySub[x.s]||[]).push(x));
  for(const s of Object.keys(bySub)){const chs=allChaps(s).filter(c=>!c.custom).map(c=>c.t);const it=bySub[s];const r=await aiJson(`Voici les chapitres du programme de ${s} (${NIV[S.niv]||S.niv}) :\n${chs.map((t,i)=>i+': '+t).join('\n')}\nVoici des titres du cahier de textes d’un professeur :\n${it.map((x,i)=>i+': '+x.t).join('\n')}\nPour chaque titre, donne le numéro du chapitre du programme correspondant, ou -1 si le titre est trop vague (correction, exercices, évaluation…).\nJSON strict : {"m":[numéros dans l’ordre des titres]}`,40000);
   if(r&&Array.isArray(r.m))it.forEach((x,i)=>{const j=r.m[i];S.cdtAI[x.h]=Number.isInteger(j)&&chs[j]?chs[j]:''})}}}catch(e){}
 if(S.cdtAI)list.forEach(x=>{const s=mapSubj(x.s)||x.s;const t=S.cdtAI[hash(s+'|'+x.t)];if(!t)return;(by[s]=by[s]||{});const o=by[s][t]=by[s][t]||{d0:x.d,d1:x.d,n:0};o.n++;if(x.d<o.d0)o.d0=x.d;if(x.d>o.d1)o.d1=x.d});
 Object.entries(by).forEach(([s,m])=>{const last=Object.entries(m).sort((a,b)=>a[1].d1<b[1].d1?1:-1)[0];
  Object.entries(m).forEach(([t,o])=>{const k=ckey(s,t),cur=S.chap[k];if(cur&&cur.src==='moi')return;const ec=last&&last[0]===t&&daysSince(o.d1)<=21;if(!cur||!cur.vu||cur.ec!==ec){n++}S.chap[k]=Object.assign(cur||{},{vu:true,ec,src:'pronote',d0:o.d0,d1:o.d1})});
  /* le chapitre en cours précédent repasse en « vu » */
  allChaps(s).forEach(c=>{const o=S.chap[ckey(s,c.t)];if(o&&o.src==='pronote'&&o.ec&&!(last&&last[0]===c.t))o.ec=false});
  S.prog=S.prog||{};if(last)S.prog[s]={cur:last[0],d:last[1].d1}});
 save();return n}
{const _ap=applyPronote;applyPronote=function(r){const c=_ap.apply(this,arguments);try{if(r&&Array.isArray(r.cdt)&&r.cdt.length)applyCdt(r.cdt).then(n=>{if(n&&!RUN)toast(`📍 Cahier de textes lu : ${n} chapitre${n>1?'s':''} mis à jour`)})}catch(e){}return c}}
/* ----- « Mon année » : où j’en suis, matière par matière ----- */
function chStats(s,c){const k=ckey(s,c.t),o=S.chs[k],cs=cardsOf(s,c),kn=cs.filter(x=>(S.cards[cid(x)]||{}).b>=2).length,vus=cs.filter(x=>S.cards[cid(x)]).length;const m=o&&o.n?Math.round(o.ok/o.n*100):null;return{m,kn,vus,tot:cs.length,lu:!!(S.lus&&S.lus[k])}}
function yearView(back,only){back=back||home;const mats=(only?[only]:S.mats).filter(s=>allChaps(s).length);
 view('prof',`<button class="back" id="bk">← Retour</button><h1 class="wh">📍 Mon année</h1><p class="wh2">Ce que tu as vu en classe, ce que tu maîtrises, ce qui arrive.${S.pronote&&S.pronote.token?' Mis à jour avec ton cahier de textes Pronote.':''}</p>
 ${mats.map(s=>{const chs=allChaps(s).filter(c=>!c.custom),seen=chs.filter(c=>chState(s,c.t)!=='av');const mast=seen.filter(c=>{const x=chStats(s,c);return x.m!=null&&x.m>=70}).length;const p=chs.length?Math.round(seen.length/chs.length*100):0;
  return `<div class="card yc"><div class="row sp"><b style="color:${col(s)}">${esc(s)}</b><button class="linkb" data-wh="${esc(s)}">Modifier</button></div>
  <div class="ybar"><i style="width:${p}%;background:${col(s)}"></i></div><p class="small mu" style="margin:4px 0 8px">${seen.length}/${chs.length} chapitres vus en classe · ${mast} maîtrisé${mast>1?'s':''}${S.prog&&S.prog[s]?` · en cours : ${esc(S.prog[s].cur)}`:''}</p>
  ${chs.map(c=>{const st=chState(s,c.t),x=chStats(s,c);const stars=x.m==null?'':'★'.repeat(x.m>=80?3:x.m>=60?2:x.m>=40?1:0)+'☆'.repeat(3-(x.m>=80?3:x.m>=60?2:x.m>=40?1:0));
   return `<button class="yrow ${st}" data-yc="${esc(s)}|${esc(c.t)}"><span class="yd">${st==='vu'?'✓':st==='ec'?'●':'○'}</span><span class="yt">${esc(c.t)}<small>${st==='av'?'À venir · tu peux le découvrir en avance':`${x.lu?'Fiche lue · ':''}${x.vus}/${x.tot} cartes vues · ${x.kn} sues${x.m!=null?' · '+x.m+' % de réussite':''}`}</small></span><span class="ys">${stars}</span></button>`}).join('')}</div>`}).join('')}`);
 $('bk').onclick=back;A.querySelectorAll('[data-wh]').forEach(b=>b.onclick=()=>whereAmI(b.dataset.wh,()=>yearView(back,only),()=>yearView(back,only)));
 A.querySelectorAll('[data-yc]').forEach(b=>b.onclick=()=>{const [s,t]=b.dataset.yc.split('|');snd('tap');ficheScreen(s,t,()=>yearView(back,only),'prof')})}
/* entrées : accueil (si une matière n’est pas encore renseignée), profil */
{const _h=home;home=function(){const r=_h.apply(this,arguments);try{if(S.role!=='parent'&&!$('ywhere')){const m=S.mats.find(needWhere);const nx=A.querySelector('.nextc');
 if(m&&nx){nx.insertAdjacentHTML('afterend',`<button class="card tap thelp" id="ywhere"><span class="ti">📍</span><span><b>Où en es-tu en ${esc(m)} ?</b><br><small class="mu">30 secondes pour que je ne t’interroge que sur ce que tu as vu en classe.</small></span></button>`);$('ywhere').onclick=()=>{snd('tap');whereAmI(m,home,home)}}}}catch(e){}return r}}
{const _p=profilo;profilo=function(sec){const r=_p.apply(this,arguments);try{const h=A.querySelector('h1');if((sec||'suivi')==='suivi'&&h&&!$('yopen')){h.insertAdjacentHTML('afterend',`<button class="card tap thelp" id="yopen"><span class="ti">📍</span><span><b>Mon année</b><br><small class="mu">Chapitres vus en classe, cartes sues, ce qui arrive.</small></span></button>`);$('yopen').onclick=()=>{snd('tap');yearView(profilo)}}}catch(e){}return r}}
/* dans une matière : bouton « Où j’en suis » */
{const _s=subj;subj=function(s){const r=_s.apply(this,arguments);try{const h=A.querySelector('h1');if(h&&!$('swhere')){h.insertAdjacentHTML('afterend',`<button class="chip" id="swhere" style="margin:0 0 10px">📍 Où j’en suis (${seenChaps(s).length}/${allChaps(s).length} vus)</button>`);$('swhere').onclick=()=>yearView(()=>subj(s),s)}}catch(e){}return r}}
/* un chapitre pas encore vu : on le dit, et on propose de le découvrir plutôt que de s’y faire interroger */
{const _f=ficheScreen;ficheScreen=function(s,t){const r=_f.apply(this,arguments);try{if(chState(s,t)==='av'&&!$('avb')){const h=A.querySelector('h1');h&&h.insertAdjacentHTML('afterend',`<div class="avb" id="avb">🔭 Pas encore vu en classe : lis tranquillement pour prendre de l’avance. <button class="linkb" id="avok">Je l’ai déjà vu</button></div>`);$('avok').onclick=()=>{setCh(s,t,'vu','moi');save();snd('ok');$('avb').remove()}}}catch(e){}return r}}
/* exercice type bac / brevet tiré du cours, corrigé par Nova */
async function sujetGo(s,t,sujet,back){const q={t:'redac',q:sujet,c:(CRIT[s]||CRIT['*']),a:'',s,ch:t,id:hash('suj'+sujet)};run({mode:'seance',s,qs:[q],img:await imgCan(),onEnd:r=>r?resScreen(r,{mode:'guidee',s},back):back()})}
