/* ===== Exercices type bac / brevet : consigne, document, indices, corrigé, barème ===== */
const EXO={};
/* format : EXO['Matière|Chapitre']=[{n:'EC1',p:4,q:'consigne',doc:'document (facultatif)',h:['indice 1','indice 2'],c:'corrigé',b:['critère 1','critère 2']}] */
function exosOf(s,t){return (EXO[s+'|'+t]||[]).filter(x=>!x.niv||!S||x.niv===S.niv).map((x,i)=>Object.assign({s,ch:t,i,id:hash('x|'+s+'|'+t+'|'+x.q)},x))}
function exosAll(s){const out=[];allChaps(s).forEach(c=>out.push(...exosOf(s,c.t)));return out}
const exoBadge=x=>`<span class="xbadge x-${norm(x.n).replace(/\s/g,'')}">${esc(x.n)}${x.p?` · ${x.p} pts`:''}</span>`;
const exoDone=x=>(S.exo||{})[x.id];
/* liste des exercices d’une matière : d’abord ce qui a été vu en classe */
function exoList(s,back){back=back||(()=>subj(s));const chs=allChaps(s).filter(c=>exosOf(s,c.t).length);
 const ord=chs.slice().sort((a,b)=>{const r=x=>{const st=typeof chState==='function'?chState(s,x.t):'vu';return st==='ec'?0:st==='vu'?1:2};return r(a)-r(b)});
 view('mats',`<button class="back" id="bk">← Retour</button><h1 class="wh">🏋️ Exercices type ${(S.niv==='3'?'brevet':isCol()?'contrôle':'bac')}</h1><p class="wh2">${esc(s)} · des exercices du programme, corrigés et notés. Commence par ce que tu as vu en classe.</p>
 ${ord.length?ord.map(c=>{const st=typeof chState==='function'?chState(s,c.t):'vu';return `<div class="card"><p class="lab2">${st==='ec'?'● En cours · ':st==='av'?'○ Pas encore vu · ':'✓ Vu · '}${esc(c.t)}</p>${exosOf(s,c.t).map(x=>{const d=exoDone(x);return `<button class="frow" data-x="${esc(c.t)}|${x.i}"><span class="fi">${d?'✅':'✍️'}</span><span class="ft2">${exoBadge(x)} ${esc(x.q.slice(0,110))}${x.q.length>110?'…':''}${d?`<small>Meilleure note : ${d.n}/${d.sur}</small>`:''}</span><span class="go">›</span></button>`}).join('')}</div>`}).join(''):`<div class="card">${coach('Les exercices de cette matière arrivent bientôt. En attendant, la séance guidée t’entraîne sur tes chapitres.')}</div>`}`);
 $('bk').onclick=back;A.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{const [t,i]=b.dataset.x.split('|');snd('tap');exoView(s,t,+i,()=>exoList(s,back))})}
/* un exercice */
let EXD=null;
function exoView(s,t,i,back){const x=exosOf(s,t)[i];if(!x)return back();const st=(S.exoDraft=S.exoDraft||{})[x.id]||{a:'',h:0};EXD={x,back};
 const draw=()=>{view(TAB||'mats',`<button class="back" id="bk">← Retour</button><p class="wh2" style="margin:0">${esc(s)} · ${esc(t)}</p><h1 class="wh" style="font-size:24px">${exoBadge(x)}</h1>
 ${x.doc?`<div class="card xdoc"><p class="lab2">📄 Document</p><div class="xdt">${tmdx(x.doc)}</div></div>`:''}
 <div class="card"><p class="lab2">Consigne</p><p class="xq">${tmdx(x.q)}</p>
 ${(x.h||[]).slice(0,st.h).map((h,k)=>`<div class="xhint">💡 <b>Indice ${k+1}</b> · ${tmdx(h)}</div>`).join('')}
 ${st.h<(x.h||[]).length?`<button class="chip" id="xh">💡 Un indice (${st.h}/${x.h.length})</button>`:''}</div>
 <div class="card"><p class="lab2">Ta réponse</p><textarea id="xa" rows="9" placeholder="${/Dissert|Explication|EC3|Développement/i.test(x.n)?'Écris ton introduction et ton plan détaillé, ou envoie une photo de ta copie.':'Rédige ta réponse ici, ou envoie une photo de ta copie.'}">${esc(st.a)}</textarea>
 <div class="row" style="gap:8px;margin-top:10px"><button class="b3d white sm" id="xph">📷 Photo de ma copie</button><button class="b3d gold sm" id="xgo">Corriger</button></div><p class="small mu" id="xpinfo" style="margin:6px 0 0">${st.ph?'📷 Photo prête : elle sera corrigée avec ta réponse.':''}</p></div>
 <button class="linkb" id="xc" style="color:#fff;display:block;margin:4px auto 10px">Voir directement le corrigé</button>`);
  $('bk').onclick=()=>{EXD=null;back()};const ta=$('xa');ta.oninput=()=>{st.a=ta.value;S.exoDraft[x.id]=st;save()};
  if($('xh'))$('xh').onclick=()=>{st.h++;S.exoDraft[x.id]=st;save();snd('tap');draw()};
  $('xph').onclick=async()=>{const fs=(await pickFiles(true,'image/*')).filter(f=>f.type.startsWith('image/')).slice(0,3);if(!fs.length)return;EXD.ph=fs;st.ph=1;$('xpinfo').textContent=`📷 ${fs.length} photo${fs.length>1?'s':''} prête${fs.length>1?'s':''} : elle${fs.length>1?'s':''} sera corrigée${fs.length>1?'s':''} avec ta réponse.`};
  $('xgo').onclick=()=>exoCorrect(x,st,back);$('xc').onclick=()=>exoShowCor(x,null,back)};
 draw()}
const tmdx=t=>esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>');
async function exoCorrect(x,st,back){const a=(st.a||'').trim(),ph=EXD&&EXD.ph;if(a.length<15&&!ph){toastL('Écris ta réponse (ou envoie une photo) avant de corriger.');return}
 if(!(await aiCan()))return exoSelf(x,back);
 view(TAB||'mats',`<div class="meet">${perso(110,{cls:'float2'})}<h2 class="ttl" style="color:#fff">Je corrige comme au ${(S.niv==='3'?'brevet':isCol()?'contrôle':'bac')}…</h2><div class="dots"><i></i><i></i><i></i></div></div>`);
 const P=`Tu es correcteur de ${x.s} pour le ${(S.niv==='3'?'brevet':isCol()?'contrôle de collège':'baccalauréat')} (${NIV[S.niv]||S.niv}). Corrige la copie d’un élève avec bienveillance mais exigence, comme un vrai correcteur.
Exercice (${x.n}${x.p?', sur '+x.p+' points':''}) : ${x.q}
${x.doc?'Document : '+x.doc+'\n':''}Corrigé de référence : ${x.c}
Barème / attendus : ${(x.b||[]).join(' ; ')}
${a?'Réponse de l’élève : « '+a.slice(0,6000)+' »':''}${ph?'\nLa copie manuscrite de l’élève est en photo jointe : lis-la.':''}
Réponds UNIQUEMENT en JSON : {"note":nombre,"sur":${x.p||20},"bien":["ce qui est réussi"],"manque":["ce qui manque ou est faux, précis"],"conseil":"le conseil le plus utile pour gagner des points","attendus":[true/false pour chaque attendu du barème, dans l’ordre]}`;
 let r=null;try{r=ph?await aiImgJson(P,ph):await aiJson(P,90000)}catch(e){}
 if(!r||typeof r.note!=='number')return exoSelf(x,back,window.AI_LASTERR?'La correction automatique a échoué ('+window.AI_LASTERR+'). Corrige-toi avec le barème :':null);
 exoSave(x,r.note,r.sur||x.p||20);exoShowCor(x,r,back)}
function exoSave(x,n,sur){n=Math.max(0,Math.min(sur,Math.round(n*2)/2));S.exo=S.exo||{};const o=S.exo[x.id];const first=!o;if(!o||n>o.n)S.exo[x.id]={n,sur,at:Date.now()};if(S.exoDraft)delete S.exoDraft[x.id];
 const g=xpAdd(Math.round((first?20:8)*(0.4+0.6*n/sur)));save();if(g)setTimeout(()=>toast(`+${g} ✦`),400);n/sur>=.7?(snd('win'),confetti(30)):snd('ok')}
/* sans IA : autocorrection guidée par le barème */
function exoSelf(x,back,msg){const st=(S.exoDraft||{})[x.id]||{};
 view(TAB||'mats',`<button class="back" id="bk">← Retour</button><h1 class="wh" style="font-size:24px">Corrige-toi comme un pro</h1>${msg?`<p class="wh2 small">${esc(msg)}</p>`:''}
 <div class="card"><p class="lab2">✅ Corrigé</p><div class="xcor">${tmdx(x.c)}</div></div>
 ${st.a?`<div class="card"><p class="lab2">Ta réponse</p><p class="small" style="white-space:pre-wrap">${esc(st.a)}</p></div>`:''}
 <div class="card"><p class="lab2">Coche ce que ta réponse contient vraiment</p>${(x.b||[]).map((b,k)=>`<label class="xchk"><input type="checkbox" data-k="${k}"> ${esc(b)}</label>`).join('')}<button class="b3d gold" id="xv" style="margin-top:10px">Valider ma note</button></div>`);
 $('bk').onclick=back;$('xv').onclick=()=>{const bs=x.b||[];const k=A.querySelectorAll('[data-k]:checked').length;const sur=x.p||20;const n=bs.length?sur*k/bs.length:0;exoSave(x,n,sur);toastL(`Note estimée : ${Math.round(n*2)/2}/${sur}`);exoNext(x,back)}}
function exoShowCor(x,r,back){const nx=exosOf(x.s,x.ch)[x.i+1];
 view(TAB||'mats',`<button class="back" id="bk">← Retour</button><h1 class="wh" style="font-size:24px">${r?`Note : ${Math.round(r.note*2)/2}/${r.sur||x.p||20}`:'Le corrigé'}</h1>
 ${r?`<div class="card">${(r.bien||[]).length?`<p class="lab2">👍 Réussi</p><ul class="ffl">${r.bien.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}${(r.manque||[]).length?`<p class="lab2">🎯 Pour gagner des points</p><ul class="ffl">${r.manque.map(b=>`<li>${esc(b)}</li>`).join('')}</ul>`:''}${r.conseil?`<div class="xhint">💡 ${esc(r.conseil)}</div>`:''}</div>`:''}
 <div class="card"><p class="lab2">✅ Corrigé${x.p?` (${x.p} pts)`:''}</p><div class="xcor">${tmdx(x.c)}</div>${(x.b||[]).length?`<p class="lab2" style="margin-top:12px">Ce que le correcteur attend</p><ul class="ffl">${x.b.map((b,k)=>`<li>${r&&Array.isArray(r.attendus)?(r.attendus[k]?'✅ ':'❌ '):''}${esc(b)}</li>`).join('')}</ul>`:''}</div>
 <div class="row" style="gap:8px"><button class="b3d white sm" id="xre">Refaire</button>${nx?`<button class="b3d gold sm" id="xnx">Exercice suivant</button>`:`<button class="b3d gold sm" id="xbk">Terminer</button>`}</div>`);
 $('bk').onclick=back;$('xre').onclick=()=>exoView(x.s,x.ch,x.i,back);if($('xnx'))$('xnx').onclick=()=>exoView(x.s,x.ch,x.i+1,back);if($('xbk'))$('xbk').onclick=back}
function exoNext(x,back){exoShowCor(x,null,back)}
/* entrées : dans chaque fiche de chapitre, et dans chaque matière */
{const _f=ficheScreen;ficheScreen=function(s,t,back,tab){const r=_f.apply(this,arguments);try{const xs=exosOf(s,t);if(xs.length&&!$('xfl')){const old=A.querySelector('[data-suj]');const card=old?old.closest('.card'):null;
 const html=`<div class="card" id="xfl"><p class="lab2">🏋️ Exercices type ${(S.niv==='3'?'brevet':isCol()?'contrôle':'bac')} · corrigés</p>${xs.map(x=>{const d=exoDone(x);return `<button class="frow" data-xi="${x.i}"><span class="fi">${d?'✅':'✍️'}</span><span class="ft2">${exoBadge(x)} ${esc(x.q.slice(0,100))}${x.q.length>100?'…':''}<small>${d?`Meilleure note : ${d.n}/${d.sur}`:'Indices, corrigé et note'}</small></span><span class="go">›</span></button>`}).join('')}</div>`;
 if(card)card.outerHTML=html;else{const c=A.querySelectorAll('.card');(c[c.length-1]||A.querySelector('h1')).insertAdjacentHTML('afterend',html)}
 A.querySelectorAll('[data-xi]').forEach(b=>b.onclick=()=>{snd('tap');exoView(s,t,+b.dataset.xi,()=>ficheScreen(s,t,back,tab))})}}catch(e){}return r}}
{const _s=subj;subj=function(s){const r=_s.apply(this,arguments);try{if(exosAll(s).length&&!$('sexo')){const at=$('swhere')||A.querySelector('h1');at&&at.insertAdjacentHTML('afterend',`<button class="card tap thelp" id="sexo"><span class="ti">🏋️</span><span><b>Exercices type ${(S.niv==='3'?'brevet':isCol()?'contrôle':'bac')}</b><br><small class="mu">${exosAll(s).length} exercices du programme, avec indices, corrigé et note.</small></span></button>`);$('sexo').onclick=()=>{snd('tap');exoList(s,()=>subj(s))}}}catch(e){}return r}}
/* garde-fou : pendant une séance, l’écran reste en mode clair lisible */
try{new MutationObserver(()=>{const b=document.body;if(RUN&&!b.classList.contains('inrun')&&!b.classList.contains('ingeo')&&document.querySelector('.rhead'))b.classList.add('inrun')}).observe(document.body,{attributes:true,attributeFilter:['class'],childList:false})}catch(e){}
/* lien vers la page de confidentialité dans les réglages */
{const _p=profilo;profilo=function(){const r=_p.apply(this,arguments);try{if($('s1')&&!$('privl')){const cs=A.querySelectorAll('.card');const last=cs[cs.length-1];last&&last.insertAdjacentHTML('afterend',`<a class="card tap thelp" id="privl" href="/confidentialite.html" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><span class="ti">🔐</span><span><b>Confidentialité et données</b><br><small class="mu">Ce qui reste sur ton téléphone, ce qui est stocké, comment tout supprimer.</small></span></a>`)}}catch(e){}return r}}
