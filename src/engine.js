/* ===== Contenu et moteur de séance ===== */
const ckey=(s,t)=>s+'|'+t;
function allChaps(s){const b=chaps(s,S.niv);const c=(S.cust[s]||[]).map(t=>({t,f:'',c:[],ill:null,custom:true}));return b.concat(c)}
const isVu=(s,t)=>!!(S.chap[ckey(s,t)]&&S.chap[ckey(s,t)].vu);
function cardsOf(s,ch){const k=ckey(s,ch.t);return (ch.c||[]).map(x=>({q:x[0],a:x[1],s,ch:ch.t})).concat((S.gen[k]||[]).map(x=>({q:x[0],a:x[1],s,ch:ch.t})))}
function coursCards(c){return ((c.pack&&c.pack.cards)||[]).map(x=>({q:x[0],a:x[1],s:c.s,ch:c.t}))}
function subjCards(s){let r=[];allChaps(s).forEach(c=>r.push(...cardsOf(s,c)));(S.cours||[]).filter(c=>c.s===s).forEach(c=>r.push(...coursCards(c)));return r}
const cid=c=>hash(c.q);
function cardUpd(id,ok){const st=S.cards[id]||{b:0,n:0};st.b=ok?Math.min(5,st.b+1):0;st.next=Date.now()+[0,1,3,7,14,30][st.b]*864e5;st.n++;S.cards[id]=st}
function fauteUpd(q,ok){const id=q.id||hash(q.q);const i=S.fautes.findIndex(f=>f.id===id);if(!ok){if(i<0)S.fautes.push({id,s:q.s,q:q.q,a:q.a,u:q.u||'',n:1,r:0,d:day()});else{S.fautes[i].n++;S.fautes[i].r=0;if(q.u)S.fautes[i].u=q.u}}else if(i>=0){S.fautes[i].r++;if(S.fautes[i].r>=2)S.fautes.splice(i,1)}S.fautes=S.fautes.slice(-150)}
function pick(cards,n){const now=Date.now();const sc=c=>{const id=cid(c),st=S.cards[id],f=S.fautes.some(x=>x.id===id)?-2:0;return f+(st?(st.next<=now?-1:1)+st.b*.1:0)+Math.random()*.6};return [...cards].sort((a,b)=>sc(a)-sc(b)).slice(0,n)}
function distract(s,a){let p=subjCards(s).map(x=>x.a).filter(x=>x!==a);if(p.length<3)Object.keys(COL).forEach(k=>{if(k!==s)p.push(...subjCards(k).map(x=>x.a).filter(x=>x!==a))});return shuf([...new Set(p)]).slice(0,3)}
function mkQcm(c){const d=distract(c.s,c.a);if(d.length<2)return null;const o=shuf([c.a,...d.slice(0,2)]);return{t:'qcm',q:c.q,o,i:o.indexOf(c.a),a:c.a,s:c.s,ch:c.ch,id:cid(c)}}
function mkShort(c){return{t:'short',q:c.q,a:c.a,s:c.s,ch:c.ch,id:cid(c)}}
function mkRedac(s,ch){const c=(CRIT[s]||CRIT['*']);return{t:'redac',q:`Rédige un paragraphe structuré (idée, explication, exemple) sur : « ${ch} ».`,c,a:'',s,ch,id:hash('r'+ch+Date.now())}}
const STOP=new Set('dans pour avec sont plus tout cette ainsi comme leur leurs entre elle elles nous vous mais donc quand sans sous être avoir fait faire peut dont chez aussi alors cela celui celle'.split(' '));
function soft(ans,ref,th=.4){const A=new Set(norm(ans).split(' ').filter(Boolean)),R=norm(ref).split(' ').filter(w=>w.length>=4&&!STOP.has(w));if(!R.length)return norm(ans)===norm(ref);let h=0;R.forEach(w=>{if(A.has(w)||[...A].some(x=>x.length>=5&&(x.startsWith(w.slice(0,5))&&w.length>=5)))h++});return h/R.length>=(R.length<=2?1:th)}
/* paquet généré hors-ligne à partir d'un cours : textes à trous */
function localCards(txt){const sents=txt.split(/(?<=[.!?:;])\s+|\n+/).map(x=>x.trim()).filter(x=>x.length>=45&&x.length<=260);const out=[];sents.forEach(s=>{const ws=s.split(/\s+/);const cand=ws.map((w,i)=>({w:w.replace(/[^\p{L}\p{N}-]/gu,''),i})).filter(o=>o.w.length>=6&&o.i>1&&!STOP.has(norm(o.w)));if(!cand.length)return;cand.sort((a,b)=>b.w.length-a.w.length);const k=cand[Math.min(1,cand.length-1)];const q='Complète : '+ws.map((w,i)=>i===k.i?'________':w).join(' ');out.push([q,k.w])});return shuf(out).slice(0,24)}
/* ----- construction d'une série de questions ----- */
async function buildQs({s,chs,n,nr,min}){
 const cards=[];chs.forEach(t=>{const ch=allChaps(s).find(c=>c.t===t);if(ch)cards.push(...cardsOf(s,ch));const co=(S.cours||[]).find(c=>c.id===t);if(co)cards.push(...coursCards(co))});
 const fa=S.fautes.filter(f=>f.s===s).slice(-6);
 let qs=[];
 const want=n-nr;
 if(await aiCan()&&S.ia!==false){
  const fiches=chs.map(t=>{const ch=allChaps(s).find(c=>c.t===t);const co=(S.cours||[]).find(c=>c.id===t);return '- '+t+(ch&&ch.f?' : '+ch.f:'')+(co?' : '+co.txt.slice(0,1800):'')}).join('\n');const ref=typeof coursRef==='function'?coursRef(s,chs):'';
  const r=await aiJson(SYS+`${CTX()}\nMatière : ${s}. Chapitres travaillés (déjà vus en classe) :\n${fiches||'(programme général du niveau)'}\n${ref?'Cours de référence (appuie-toi dessus) :\n'+ref+'\n':''}${typeof QRULES!=='undefined'?QRULES+'\n':''}${fa.length?'Fautes récentes à retravailler : '+fa.map(f=>f.q).join(' | ')+'\n':''}Crée ${want} questions variées (≈moitié QCM, ≈moitié réponses courtes) et ${nr} question(s) de rédaction courte, adaptées au niveau, fidèles au programme officiel français. Tu peux relier un exemple aux passions de l’élève.\nJSON strict : {"questions":[{"t":"qcm","q":"…","o":["…","…","…","…"],"i":0,"e":"explication courte"},{"t":"short","q":"…","a":"réponse attendue courte"},{"t":"redac","q":"consigne","c":["critère 1","critère 2","critère 3","critère 4"]}]}`);
  const L=r&&(r.questions||r);if(Array.isArray(L))L.forEach(x=>{if(!x||typeof x.q!=='string')return;const base={s,ch:chs.length===1?chs[0]:s,id:hash(x.q)};if(x.t==='qcm'&&Array.isArray(x.o)&&x.o.length>=3&&Number.isInteger(x.i)&&x.o[x.i]!=null)qs.push({...base,t:'qcm',q:x.q,o:x.o.map(String),i:x.i,a:String(x.o[x.i]),e:x.e||''});else if(x.t==='short'&&x.a)qs.push({...base,t:'short',q:x.q,a:String(x.a)});else if(x.t==='redac')qs.push({...base,t:'redac',q:x.q,c:(Array.isArray(x.c)&&x.c.length?x.c:(CRIT[s]||CRIT['*'])).map(String),a:''})});
 }
 const have=qs.filter(q=>q.t!=='redac').length,red=qs.filter(q=>q.t==='redac');
 if(have<want){const need=want-have,fl=fa.map(f=>({q:f.q,a:f.a,s:f.s,ch:s}));const pool=pick(cards.concat(fl),need*2);const seen=new Set(qs.map(q=>q.q));let k=0;pool.forEach(c=>{if(qs.filter(q=>q.t!=='redac').length>=want||seen.has(c.q))return;const q=(k++%2===0)?(mkQcm(c)||mkShort(c)):mkShort(c);qs.push(q)})}
 let rr=red.slice(0,nr);while(rr.length<nr){const t=chs.length?chs[Math.floor(Math.random()*chs.length)]:s;const ch=allChaps(s).find(c=>c.t===t);rr.push(mkRedac(s,ch?ch.t:s))}
 qs=shuf(qs.filter(q=>q.t!=='redac')).slice(0,want).concat(rr);return qs}
/* ===== Questions : on choisit, on vérifie, la réponse n’apparaît qu’après ===== */
const PRAISE=['Excellent !','Bravo !','Parfait !','Très bien !','Bien vu !','Impeccable !'];
const ENC=['Pas encore, mais tu y es presque','Presque !','On apprend en se trompant','Pas grave, regarde bien la réponse'];
/* « Je ne comprends pas » : explication simple + question du même type pour réessayer */
async function explain(q,after){const o=overlay(`<div class="box pop" style="text-align:left">${coach('Je t’explique autrement…','wow')}<div class="dots" style="justify-content:center"><i></i><i></i><i></i></div></div>`);
 const close=()=>{o.remove();after&&after()};
 let r=null;if(await aiCan())r=await aiJson(SYS+`${CTX()}
Matière : ${q.s}. Question : ${q.q}
Bonne réponse : ${q.a}
${q.u?'Réponse de l’élève : '+q.u+'\n':''}L’élève s’est trompé et n’a pas compris. Tu es un prof qui explique en face à face, en tutoyant.
Règles :
- Ne recopie pas la question et ne te contente pas de redire la bonne réponse : explique LE POURQUOI.
- « tonchoix » : ${q.u?'dis ce qu’il a répondu et pourquoi c’est tentant mais faux (la confusion précise), en 1 ou 2 phrases, sans le juger ; rappelle que se tromper fait partie de l’apprentissage':'dis en une phrase que c’est normal de bloquer sur ce point'}.
- « pourquoi » : explique le raisonnement qui mène à la bonne réponse : la règle, le mécanisme, la cause et la conséquence, avec un exemple concret ou une image parlante. 3 à 5 phrases courtes, vocabulaire du programme de ${NIV[S.niv]||'lycée'}.
- « astuce » : un moyen simple de ne plus se tromper.
- Puis une NOUVELLE question du même type, proche mais différente, en QCM à 3 choix.
JSON strict : {"tonchoix":"…","pourquoi":"…","astuce":"…","question":{"q":"…","o":["…","…","…"],"i":0}}`);
 const box=o.querySelector('.box');
 if(r&&!r.explication&&r.pourquoi)r.explication=(r.tonchoix?r.tonchoix+'\n\n':'')+r.pourquoi;if(!r||!r.explication){const L=localWhy(q);if(L){box.innerHTML=`${coach(L.head,'happy')}<div class="card fic whyc"><p><b>La bonne réponse :</b> ${esc(q.a)}</p><p><b>Pourquoi :</b> ${esc(L.why)}</p>${L.more?`<p class="small mu">${esc(L.more)}</p>`:''}</div><button class="b3d gold" id="ex1">J’ai compris</button>`;$('ex1').onclick=close;return}box.innerHTML=`${coach('Reprenons calmement.','happy')}<div class="card fic"><p><b>La bonne réponse :</b> ${esc(q.a)}</p>${q.u?`<p class="small mu">Tu avais répondu : « ${esc(q.u)} »</p>`:''}<p class="small">Relis la fiche du chapitre « ${esc(q.ch||'')} » : je te reposerai cette question dans tes prochaines missions.</p></div><p class="small mu">${S.ia===false?'L’IA est coupée dans les réglages.':'L’explication par l’IA n’a pas répondu.'}</p><button class="b3d gold" id="ex1">J’ai compris</button>`;$('ex1').onclick=close;return}
 const nq=r.question&&Array.isArray(r.question.o)&&Number.isInteger(r.question.i)?r.question:null;
 box.innerHTML=`${r.tonchoix?coach(esc(r.tonchoix),'happy')+`<div class="card fic whyc"><p><b>Pourquoi :</b> ${esc(r.pourquoi||'')}</p></div>`:coach(esc(r.explication),'happy')}${r.astuce?`<p class="tip">💡 ${esc(r.astuce)}</p>`:''}${nq?`<p class="lab2" style="margin-top:14px">À toi : une question du même type</p><p class="big2">${esc(nq.q)}</p>${nq.o.map((x,i)=>`<button class="opt" data-j="${i}"><span class="k">${'ABC'[i]}</span>${esc(x)}</button>`).join('')}<div id="exr"></div>`:'<button class="b3d gold" id="ex1">J’ai compris</button>'}`;
 if(!nq){$('ex1').onclick=close;return}
 box.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{const j=+b.dataset.j,ok=j===nq.i;box.querySelectorAll('[data-j]').forEach(x=>x.disabled=true);b.classList.add(ok?'good':'bad');if(!ok)box.querySelector(`[data-j="${nq.i}"]`).classList.add('good');snd(ok?'ok':'ko');
  if(ok){const g=xpAdd(5);S.sv=S.sv||{};S.sv.fix=(S.sv.fix||0)+1;save()}
  $('exr').innerHTML=`<p class="ft" style="font-size:19px;color:${ok?'#15803D':'#B91C1C'}">${ok?'Tu as compris ! +5 ✦':'Pas encore : regarde la bonne réponse en vert. On reverra ça demain.'}</p><button class="b3d ${ok?'green':'gold'}" id="ex1">Continuer</button>`;$('ex1').onclick=close})}
function chStat(q,good){const k=ckey(q.s||'',q.ch||'');const o=S.chs[k]||(S.chs[k]={ok:0,n:0});o.n++;if(good)o.ok++}
async function correctRedac(q,t){let cor=null;if(await aiCan())cor=await aiJson(SYS+`${CTX()}\nMatière : ${q.s}. Consigne : ${q.q}\nCritères : ${q.c.join(' ; ')}\nRéponse de l’élève :\n"""${t.slice(0,3500)}"""\nCorrige avec bienveillance, faute par faute (fond et forme). JSON strict : {"note":entier de 0 à 10,"bien":["point réussi"],"fautes":[{"extrait":"citation exacte de l’élève","probleme":"explication courte","correction":"version corrigée"}],"conseil":"un conseil précis"}`);
 if(!cor||typeof cor.note!=='number')return null;const fa=Array.isArray(cor.fautes)?cor.fautes.filter(f=>f&&f.extrait).slice(0,6):[];
 fa.forEach(f=>{const id=hash('f'+f.extrait);if(!S.fautes.some(x=>x.id===id))S.fautes.push({id,s:q.s,q:'Corrige : « '+f.extrait+' »',a:f.correction||'',n:1,r:0,d:day()})});
 return{fr:Math.max(0,Math.min(1,cor.note/10)),note:Math.round(cor.note),bien:(cor.bien||[]).slice(0,3).map(String),fautes:fa,conseil:cor.conseil?String(cor.conseil):''}}
const corHtml=c=>`<div class="card"><div class="note10">${c.note}<small>/10</small></div>${c.bien.map(b=>`<p class="okl">✓ ${esc(b)}</p>`).join('')}${c.fautes.length?'<h3>Faute par faute</h3>':''}${c.fautes.map((f,i)=>`<div class="faute"><p class="small mu">${i+1}. « ${esc(f.extrait)} »</p><p>${esc(f.probleme||'')}</p><p class="okt">→ ${esc(f.correction||'')}</p></div>`).join('')}${c.conseil?`<p class="tip">💡 ${esc(c.conseil)}</p>`:''}</div>`;
function photoBtns(){return `<div class="row"><button class="b3d white sm" id="ph">📷 Photo de ma feuille</button><button class="b3d white sm" id="pg">🖼 Galerie</button></div><p class="mu small" id="pm"></p>`}
function wirePhotos(t,onOk){const lire=async cap=>{if(RUN)RUN.skip=Date.now()+300000;const fs=(await pickFiles(cap,'image/*')).slice(0,3);if(RUN)RUN.skip=Date.now()+8000;if(!fs.length)return;if(!(await imgCan())){$('pm').textContent='Écris ta réponse dans la case : je te donne ensuite le corrigé et la grille pour t’auto-évaluer.';return}$('pm').textContent='Je lis ton écriture…';const bl=await Promise.all(fs.map(shrink)).catch(()=>[]);const tx=bl.length?await aiImg('Transcris fidèlement le texte manuscrit, sans corriger les fautes ni rien ajouter. Réponds uniquement avec la transcription.',bl):null;if(tx&&tx.length>5){t.value=(t.value?t.value+'\n':'')+tx;onOk&&onOk();$('pm').textContent='✓ Relis et corrige si besoin.'}else $('pm').textContent='Je n’ai pas réussi à lire. Réessaie avec plus de lumière.'};$('ph').onclick=()=>lire(true);$('pg').onclick=()=>lire(false)}
function run(cfg){
 const test=cfg.mode==='test',quick=cfg.mode==='cartes',emb=!!cfg.embed;
 if(!emb){startSeries();RUN={mode:cfg.mode,sec:0,x:0,pen:0};document.body.classList.add('inrun')}
 const boost=boostOn()&&!test&&cfg.mode!=='surprise';
 const st={i:0,ok:0,tot:0,xp:0,det:[],pts:0,max:0,combo:0,best:0,xp0:S.xp,sec0:RUN?RUN.sec:0};let sel=null,lock=false;const qn=cfg.qs.length;
 function head(){return `${cfg.pre||''}<div class="rhead"><button class="x" id="qx" aria-label="Quitter">✕</button><div class="prog"><i style="width:${Math.max(4,Math.round(st.i/qn*100))}%"></i></div>${st.combo>=2?`<span class="cmb">🔥 ${st.combo}</span>`:boost?'<span class="cmb boost" title="XP doublés">×2</span>':''}</div>`}
 function show(){sel=null;lock=false;const q=cfg.qs[st.i];if(!q)return fin();
  const lab=test?`Test · ${st.i+1}/${qn}`:{qcm:'Choisis la bonne réponse',short:'Écris la réponse',redac:'À toi de rédiger'}[q.t];
  A.innerHTML=`<div class="runw">${head()}<p class="rlab">${lab}</p><div class="qrow"><div class="qp" id="qp">${perso(70)}</div><div class="qb">${esc(q.q)}</div></div>${q.prev?`<p class="prevu">La dernière fois, tu avais répondu « ${esc(q.prev)} ». Prends ton temps.</p>`:''}<div id="zone"></div></div><div class="foot"><div class="fin"><button class="b3d gray" id="chk" disabled>${q.t==='redac'?'Corriger':'Vérifier'}</button></div></div><div class="sheet" id="sh" aria-live="polite"></div>`;
  $('qx').onclick=quit;const z=$('zone'),chk=$('chk');const enable=v=>{chk.disabled=!v;chk.className='b3d '+(v?'green':'gray')};
  if(q.t==='qcm'){z.innerHTML=q.o.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${'ABCD'[i]}</span>${esc(o)}</button>`).join('');
   z.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(lock)return;snd('sel');z.querySelectorAll('.opt').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=+b.dataset.i;if(quick)check();else enable(true)});chk.onclick=check}
  else if(q.t==='short'){z.innerHTML=`<input type="text" id="ans" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Ta réponse" placeholder="Ta réponse…">`;const i=$('ans');i.focus();i.oninput=()=>enable(i.value.trim().length>0);i.onkeydown=e=>{if(e.key==='Enter'&&i.value.trim())check()};chk.onclick=check}
  else{z.innerHTML=`<textarea id="rt" rows="7" aria-label="Ta rédaction" placeholder="Écris ta réponse…"></textarea>${cfg.img?photoBtns():'<p id="pm"></p>'}`;const t=$('rt');t.oninput=()=>enable(t.value.trim().length>=15);if(cfg.img)wirePhotos(t,()=>enable(true));
   chk.onclick=async()=>{const tx=t.value.trim();if(tx.length<15)return;lock=true;chk.disabled=true;chk.textContent='Je corrige…';const c=await correctRedac(q,tx);if(c){z.innerHTML=corHtml(c);done(q,c.fr>=.6,c.fr)}else if(!(await aiUnavail(z))){chk.textContent='Corriger';chk.disabled=false;lock=false}else{chk.textContent='Valider';z.innerHTML=`<p class="mu">Relis-toi et coche ce que tu as réussi :</p>${q.c.map(x=>`<label class="chk"><input type="checkbox"><span>${esc(x)}</span></label>`).join('')}`;enable(true);lock=false;chk.onclick=()=>{const n=z.querySelectorAll('input:checked').length;lock=true;done(q,n/q.c.length>=.6,n/q.c.length)}}}}}
 function react(ok){const p=$('qp');if(p)p.innerHTML=perso(70,{mood:ok?'cheer':'sad',cls:ok?'jump2':'shake'})}
 function check(){if(lock)return;const q=cfg.qs[st.i];
  if(q.t==='qcm'){if(sel==null)return;lock=true;const ok=sel===q.i;q.u=ok?'':String(q.o[sel]);const bs=$('zone').querySelectorAll('.opt');bs.forEach(b=>b.disabled=true);bs[sel].classList.add(ok?'good':'bad');if(!ok&&!test)bs[q.i].classList.add('good');q.u=q.o[sel];done(q,ok,ok?1:0,q.e)}
  else{const v=$('ans').value.trim();if(!v)return;lock=true;$('ans').disabled=true;const ok=soft(v,q.a,test?.35:.4);q.u=v;done(q,ok,ok?1:0,q.num?(q.e||null):null,!ok&&!test&&!q.num)}}
 function done(q,ok,frac,expl,canOverride){const base=q.t==='redac'?30:10;const qid=q.id||hash(q.q),wasF=S.fautes.some(f=>f.id===qid);st.tot++;st.max+=base;st.pts+=base*frac;const good=frac>=.6;
  if(good){st.ok++;st.combo++;st.kos=0;st.best=Math.max(st.best,st.combo);S.good=(S.good||0)+1}else{st.combo=0;st.kos=(st.kos||0)+1}const fixed=good&&wasF&&!test;
  let g=0;if(!test){g=Math.round(base*frac*(boost?2:1));if(good&&[3,5,8,12].includes(st.combo)){g+=5;setTimeout(()=>{snd('combo',st.combo);banner('🔥 Série de '+st.combo+' · +5 XP')},250)}if(fixed){g+=5;S.sv=S.sv||{};S.sv.fix=(S.sv.fix||0)+1}g=xpAdd(g);st.xp+=g}
  cardUpd(q.id||hash(q.q),good);chStat(q,good);if(cfg.mode!=='surprise')fauteUpd(q,good);
  st.det.push({q:q.q,a:q.a||(q.o&&q.o[q.i])||'',ok:good,s:q.s,ch:q.ch,t:q.t});
  if(test&&q.t!=='redac'){snd('sel');$('chk').disabled=true;setTimeout(()=>{st.i++;show()},420);return}
  snd(good?'ok':'ko',st.combo);try{novaReact(good,st)}catch(e){};react(good);
  const sh=$('sh');sh.className='sheet show '+(good?'ok':'ko');
  sh.innerHTML=`<div class="fin"><div class="shr"><span class="shi">${good?'✓':'✕'}</span><div><b class="sht">${fixed?'Erreur corrigée ! 💪':good?PRAISE[Math.floor(Math.random()*PRAISE.length)]:ENC[Math.floor(Math.random()*ENC.length)]}</b>${fixed?'<p>Tu avais raté celle-ci. Maintenant, tu la sais.</p>':''}${good?(g?`<p>+${g} ✦ de savoir</p>`:''):(q.a?`<p><b>La bonne réponse :</b> ${esc(q.a)}</p>`:'')}${expl&&!good?`<p class="small">${esc(expl)}</p>`:''}${!good&&st.kos>=2?'<p class="small">Deux de suite, c’est normal : appuie sur « Je ne comprends pas », je t’explique autrement.</p>':''}</div></div>${canOverride?'<button class="linkb" id="ovr">J’avais la même idée, compte-la juste</button>':''}${!good&&q.t!=='redac'?'<button class="b3d white sm" id="why">🤔 Je ne comprends pas</button>':''}<button class="b3d ${good?'green':'red'}" id="nx">Continuer</button></div>`;
  if($('why'))$('why').onclick=()=>explain(q,next);
  $('chk').style.visibility='hidden';$('nx').focus();$('nx').onclick=next;
  if($('ovr'))$('ovr').onclick=()=>{st.det.pop();st.tot--;st.max-=base;st.pts-=base*frac;$('sh').className='sheet';done(q,true,1,null,false)};
  if(quick&&good)setTimeout(()=>{if($('nx')&&cfg.qs[st.i]===q)next()},900)}
 function next(){st.i++;show()}
 async function quit(){if(!await ask('Tu veux vraiment arrêter ?\nTes réponses sont gardées.','Arrêter','Je continue'))return;if(!emb){RUN=null;document.body.classList.remove('inrun')}save();cfg.onEnd&&cfg.onEnd(null)}
 function fin(){const sec=(RUN?RUN.sec:0)-st.sec0,x=RUN?RUN.x:0,pen=RUN?RUN.pen:0;const pc=st.max?st.pts/st.max:0;const res={ok:st.ok,tot:st.tot,xp:st.xp,sec,x,pen,pc,det:st.det,best:st.best,xp0:st.xp0};
  if(emb){save();return cfg.onEnd(res)}
  const val=x<3&&st.tot>=3&&sec>=st.tot*5;res.val=val;RUN=null;document.body.classList.remove('inrun');
  if(cfg.mode!=='surprise')S.hist.push({d:day(),t:Date.now(),s:cfg.s||'',m:cfg.mode,n:st.tot,ok:st.ok,xp:st.xp,sec,x,val,ref:cfg.ref||''});S.hist=S.hist.slice(-400);
  if(test){const est=Math.round(pc*20),lo=Math.max(0,est-2),hi=Math.min(20,est+2);const v=est>=14?'go':est>=10?'mid':'no';Object.assign(res,{est,lo,hi,verdict:v});S.tests.push({d:day(),s:cfg.s,ref:cfg.ref||'',est,lo,hi,v,n:st.tot})}
  if(cfg.mode==='surprise'&&S.surp){const h=S.hist[S.surp.hi];if(h)h.conf=st.ok>=2;S.surp=null}
  save();cfg.onEnd&&cfg.onEnd(res)}
 show()}
function aiUnavail(z){return new Promise(res=>{const d=document.createElement('div');d.className='card warnc';d.innerHTML=`<p><b>La correction par l’IA n’a pas répondu.</b></p><p class="small mu">${S.ia===false?'L’IA est coupée dans tes réglages : réactive-la.':'Vérifie ta connexion puis réessaie. Cogito a besoin de l’IA pour corriger ta copie faute par faute.'}</p><div class="row"><button class="b3d gold sm" id="ar">Réessayer</button><button class="b3d white sm" id="am">M’auto-évaluer</button></div>`;z.appendChild(d);d.scrollIntoView({behavior:'smooth'});$('ar').onclick=()=>{d.remove();res(false)};$('am').onclick=()=>{d.remove();res(true)}})}
function banner(t){const b=document.createElement('div');b.className='banner';b.textContent=t;document.body.appendChild(b);setTimeout(()=>b.remove(),1600)}
/* ===== Séance guidée : Prépare-toi → Rappel → Rédige → Correction → Réécris → Bilan ===== */
const STEPS=['Prépare-toi','Rappel','Rédige','Correction','Réécris','Bilan'];
const stepper=i=>`<div class="stepw"><div class="stepper">${STEPS.map((s,k)=>`<span class="${k<i?'done':k===i?'on':''}" title="${s}">${k<i?'✓':k+1}</span>`).join('<i></i>')}</div><p class="steplab">Étape ${i+1}/6 · ${STEPS[i]}</p></div>`;
const coach=(m,mood)=>`<div class="qrow"><div class="qp">${perso(70,{mood})}</div><div class="qb">${m}</div></div>`;
async function guided(cfg){const {s,min=30}=cfg,c=cfg.cours;const nQ={30:5,45:8,60:10}[min]||5;loading('Je prépare ta séance guidée…');
 let qs=[],fiche=[],rq=null;
 if(c){qs=coursQs(c,nQ,0);fiche=c.pack.notions.map(n=>[n.t,n.f||ficheLocal(n.t,n.r,n.cards)]);const r=(c.pack.redacs||[])[0]||c.pack.redac;rq=r&&r.q?{t:'redac',q:r.q,c:(r.c&&r.c.length?r.c:(CRIT[c.s]||CRIT['*'])),s:c.s,ch:c.t,id:hash('r'+r.q)}:mkRedac(c.s,c.t)}
 else{const all=await buildQs({s,chs:cfg.chs,n:nQ+1,nr:1});qs=all.filter(q=>q.t!=='redac').slice(0,nQ);rq=all.find(q=>q.t==='redac')||mkRedac(s,cfg.chs[0]||s);fiche=cfg.chs.map(t=>{const ch=allChaps(s).find(x=>x.t===t);return ch?[ch.t,ficheFor(ckey(s,t))||ficheLocal(ch.t,ch.f||(S.chap[ckey(s,t)]&&S.chap[ckey(s,t)].fiche)||'',cardsOf(s,ch))]:null}).filter(Boolean)}
 if(qs.length<2)return cfg.onEnd&&cfg.onEnd(null,'empty');
 startSeries();RUN={mode:'seance',sec:0,x:0,pen:0};document.body.classList.add('inrun');
 const G={xp0:S.xp,ok:0,tot:0,xp:0,det:[],txt:'',cor:null,best:0};
 const shell=(i,body,btn)=>{A.innerHTML=`<div class="runw"><div class="rhead"><button class="x" id="qx" aria-label="Quitter">✕</button>${stepper(i)}</div>${body}</div>${btn?`<div class="foot"><div class="fin">${btn}</div></div>`:''}`;$('qx').onclick=abort};
 async function abort(){if(!await ask('Arrêter la séance guidée ?\nTes réponses sont gardées.','Arrêter','Je continue'))return;RUN=null;document.body.classList.remove('inrun');save();cfg.onEnd&&cfg.onEnd(null)}
 function s1(){shell(0,coach(`On commence par ta fiche express. Lis-la lentement, une minute : juste après, je te pose des questions <b>sans</b> la fiche.`)+(fiche.length?fiche.map(f=>`<div class="card fic"><b>${esc(f[0])}</b>${ficheHtml(f[1])}</div>`).join(''):`<div class="card"><p class="mu">Pas de fiche pour ces chapitres : ouvre ton cahier deux minutes, puis continue.</p></div>`),`<button class="b3d green" id="go">C’est lu, je suis prêt</button>`);$('go').onclick=()=>{snd('tap');s2()}}
 function s2(){run({embed:true,mode:'seance',s,qs,pre:stepper(1),onEnd:r=>{if(!r){RUN=null;document.body.classList.remove('inrun');return cfg.onEnd&&cfg.onEnd(null)}G.ok+=r.ok;G.tot+=r.tot;G.xp+=r.xp;G.det.push(...r.det);G.best=r.best;s3()}})}
 function s3(){shell(2,coach(`À toi d’écrire. Méthode : <b>une idée</b>, puis <b>une explication</b>, puis <b>un exemple</b>. Vise 5 à 10 lignes. Tu peux aussi écrire sur papier et prendre une photo.`)+`<div class="card consigne"><p class="lab2">Consigne</p><p class="big2">${esc(rq.q)}</p><p class="lab2">Ce que je vais vérifier</p>${rq.c.map(x=>`<p class="small">• ${esc(x)}</p>`).join('')}</div><textarea id="rt" rows="8" placeholder="Écris ta réponse…" aria-label="Ta rédaction">${esc(G.txt)}</textarea>${photoBtns()}`,`<button class="b3d gray" id="go" disabled>Faire corriger</button>`);
  const t=$('rt'),go=$('go'),en=()=>{const v=t.value.trim().length>=15;go.disabled=!v;go.className='b3d '+(v?'green':'gray')};t.oninput=()=>{G.txt=t.value;en()};wirePhotos(t,()=>{G.txt=t.value;en()});en();
  go.onclick=async()=>{G.txt=t.value.trim();go.disabled=true;go.textContent='Je corrige ta copie…';G.cor=await correctRedac(rq,G.txt);if(!G.cor&&!(await aiUnavail(document.querySelector('.runw')))){go.disabled=false;go.className='b3d green';go.textContent='Faire corriger';return}s4()}}
 function s4(){if(G.cor){const c=G.cor;shell(3,coach(c.fr>=.7?'Très bon travail ! Regarde quand même chaque remarque.':c.fr>=.4?'C’est un bon début. Lis chaque faute : on va les corriger ensemble juste après.':'Pas de panique : chaque faute repérée maintenant, c’est un point gagné au contrôle.',c.fr>=.4?'happy':'sad')+corHtml(c),`<button class="b3d green" id="go">${c.fautes.length?'Je corrige mes fautes':'Continuer'}</button>`);
   const g=xpAdd(Math.round(30*c.fr*(boostOn()?2:1)));G.xp+=g;G.tot++;if(c.fr>=.6)G.ok++;snd(c.fr>=.6?'ok':'ko');$('go').onclick=()=>c.fautes.length?s5():s6()}
  else{shell(3,coach('Je ne peux pas corriger automatiquement ici. Relis ta copie et coche honnêtement chaque point réussi.')+`<div class="card"><p style="white-space:pre-wrap">${esc(G.txt)}</p></div><div class="card">${rq.c.map(x=>`<label class="chk"><input type="checkbox"><span>${esc(x)}</span></label>`).join('')}</div>`,`<button class="b3d green" id="go">Valider</button>`);
   $('go').onclick=()=>{const n=A.querySelectorAll('.chk input:checked').length,fr=n/rq.c.length;G.cor={fr,note:Math.round(fr*10),fautes:[],bien:[],conseil:'',manual:rq.c.filter((x,i)=>!A.querySelectorAll('.chk input')[i].checked)};const g=xpAdd(Math.round(30*fr));G.xp+=g;G.tot++;if(fr>=.6)G.ok++;snd(fr>=.6?'ok':'ko');G.cor.manual.length?s5():s6()}}}
 function s5(){const c=G.cor,list=c.fautes.length?c.fautes.map((f,i)=>`<div class="faute"><p class="small">${i+1}. « ${esc(f.extrait)} » → <b class="okt">${esc(f.correction||'')}</b></p></div>`).join(''):c.manual.map(x=>`<p>• ${esc(x)}</p>`).join('');let tries=0,prev=G.txt.trim();
  shell(4,coach('Dernier effort : réécris ta réponse en corrigeant chaque point. C’est là que ça rentre vraiment. Je vérifierai.')+`<div class="card">${list}</div><div id="rwr"></div><textarea id="rw" rows="8" aria-label="Ta réponse corrigée">${esc(G.txt)}</textarea>`,`<button class="b3d green" id="go">J’ai corrigé, vérifie</button>`);
  $('go').onclick=async()=>{const go=$('go'),v=$('rw').value.trim();if(v===prev){toast('Modifie ta réponse pour corriger les fautes');snd('ko');return}prev=v;go.disabled=true;go.textContent='Je vérifie…';
   let r=null;if(c.fautes.length&&await aiCan())r=await aiJson(SYS+`Consigne : ${rq.q}\nPremière version de l’élève :\n"""${G.txt.slice(0,3000)}"""\nFautes relevées : ${c.fautes.map(f=>'« '+f.extrait+' » → '+(f.correction||'')).join(' | ')}\nNouvelle version :\n"""${v.slice(0,3000)}"""\nCompte combien des fautes relevées sont maintenant corrigées. Encourage l’élève sincèrement et simplement. JSON strict : {"corrigees":entier,"restantes":[{"extrait":"…","conseil":"…"}],"message":"une phrase d’encouragement"}`);
   S.sv=S.sv||{};
   if(r&&typeof r.corrigees==='number'){const n=Math.max(0,Math.min(r.corrigees,c.fautes.length)),rest=(r.restantes||[]).filter(x=>x&&x.extrait);const g=xpAdd(5*n);G.xp+=g;if(n)S.sv.redac=(S.sv.redac||0)+1;save();snd(n?'ok':'ko');if(n===c.fautes.length)confetti(30);tries++;
    $('rwr').innerHTML=`<div class="card ${rest.length?'tipc':'okc'}"><p class="ft" style="font-size:20px;margin:0">${n} / ${c.fautes.length} faute${c.fautes.length>1?'s':''} corrigée${n>1?'s':''} ${n===c.fautes.length?'🎉':'👏'}</p>${g?`<p class="small">+${g} ✦ de savoir</p>`:''}<p>${esc(r.message||'')}</p>${rest.map(x=>`<p class="small">• « ${esc(x.extrait)} » : ${esc(x.conseil||'')}</p>`).join('')}</div>`;$('rwr').scrollIntoView({behavior:'smooth'});
    go.disabled=false;if(rest.length&&tries<2){go.textContent='Je corrige encore';return}go.textContent='Voir mon bilan';go.onclick=s6;return}
   const g=xpAdd(10);G.xp+=g;S.sv.redac=(S.sv.redac||0)+1;save();snd('ok');s6()}}
 function s6(){const sec=RUN.sec,x=RUN.x,pen=RUN.pen,val=x<3&&sec>=60;RUN=null;document.body.classList.remove('inrun');
  S.hist.push({d:day(),t:Date.now(),s,m:'guidee',n:G.tot,ok:G.ok,xp:G.xp,sec,x,val,ref:c?c.id:''});S.hist=S.hist.slice(-400);
  const sh=G.det.filter(d=>d.t==='short'||d.t==='qcm');if(sh.length>=3)S.surp={d:day(),s,items:sh.slice(0,3).map(d=>({q:d.q,a:d.a,s:d.s})),hi:S.hist.length-1};save();
  cfg.onEnd&&cfg.onEnd({ok:G.ok,tot:G.tot,xp:G.xp,sec,x,pen,val,pc:G.tot?G.ok/G.tot:0,det:G.det,best:G.best,xp0:G.xp0,guided:true,note:G.cor?G.cor.note:null})}
 s1()}

/* explication sans IA : on retrouve dans le cours complet les phrases qui justifient la bonne réponse */
function localWhy(q){try{const s=q.s,t=q.ch;const words=x=>norm(x).split(' ').filter(w=>w.length>=4&&!STOP.has(w));
 const C=typeof coursOf==='function'&&t?coursOf(s,t):null;const pool=[];
 if(C){(C.p||[]).forEach(p=>p[1].forEach(x=>pool.push(x)));(C.d||[]).forEach(d=>pool.push(d[0]+' : '+d[1]+'.'));(C.r||[]).forEach(r=>pool.push(r[0]+' : '+r[1]+'.'))}
 const ch=t&&allChaps(s).find(c=>c.t===t);if(ch&&ch.f)ch.f.split(/(?<=\.)\s/).forEach(x=>pool.push(x));
 if(q.e)return{head:q.u?`Tu as répondu « ${String(q.u).slice(0,60)} ». Ça arrive, regardons le calcul étape par étape.`:'Regardons le calcul étape par étape.',why:q.e};
 if(!pool.length)return null;const kw=new Set([...words(q.q),...words(q.a),...words(q.a)]);const ka=new Set(words(q.a));
 const sc=pool.map(x=>{const w=words(x);let n=0;w.forEach(z=>{const p=z.slice(0,6);if([...ka].some(a=>a.startsWith(p)||z.startsWith(a.slice(0,6))))n+=2;else if([...kw].some(a=>a.startsWith(p)))n+=1});return[n,x]}).sort((a,b)=>b[0]-a[0]);
 const aw=new Set(words(q.a)),qw=new Set(words(q.q));const fresh=x=>{const w=words(x);if(!w.length)return 0;const same=w.filter(z=>aw.has(z)||qw.has(z)).length;return 1-same/w.length};
 const ok=sc.filter(([n,x])=>n>=2&&fresh(x)>=.45&&norm(x)!==norm(q.a));if(!ok.length)return null;const best=ok[0][1],more=ok[1]?ok[1][1]:'';
 const wrong=q.u&&norm(q.u)!==norm(q.a);
 return{head:wrong?`Tu as répondu « ${String(q.u).slice(0,70).replace(/[.\s]+$/,'')} ». C’est normal de se tromper, beaucoup d’élèves font cette confusion. Voici ce qui fait la différence :`:'Pas de panique, voici le point clé du cours :',why:best,more}}catch(e){return null}}
