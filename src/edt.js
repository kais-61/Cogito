/* ===== Emploi du temps : le prochain cours tout de suite, puis la suite de la journée et demain ===== */
const edm=h=>{const [a,b]=String(h||'0:0').split(':').map(Number);return a*60+(b||0)};
const nowM=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
const hFr=h=>String(h).replace(':','h');
function edtList(){return (S.edt||[]).slice().sort((a,b)=>a.d===b.d?(a.h0<b.h0?-1:1):(a.d<b.d?-1:1))}
/* cours en cours, ou prochain cours (non annulé) */
function edtNext(){const t=day(),m=nowM();const L=edtList().filter(l=>!l.annule&&(l.d>t||(l.d===t&&edm(l.h1)>m)));if(!L.length)return null;const l=L[0];const cur=l.d===t&&edm(l.h0)<=m;return{l,cur,after:L.slice(1).filter(x=>x.d===l.d)}}
function inTxt(l){const t=day(),m=nowM();if(l.d===t){const dm=edm(l.h0)-m;if(dm<=0)return `jusqu’à ${hFr(l.h1)}`;if(dm<60)return `dans ${dm} min`;const h=Math.floor(dm/60),r=dm%60;return `dans ${h} h${r?String(r).padStart(2,'0'):''}`}
 if(l.d===day(Date.now()+864e5))return `demain à ${hFr(l.h0)}`;return new Date(l.d+'T12:00').toLocaleDateString('fr-FR',{weekday:'long'})+` à ${hFr(l.h0)}`}
const lessonSubj=l=>mapSubj(l.s)||null;
function lessonCard(l,big){const s=lessonSubj(l),c=COL[s]||'#8B5CF6';const dv=(S.devoirs||[]).filter(d=>!d.done&&d.d===l.d&&(d.s===s||mapSubj(d.s)===s));
 const cur=s&&typeof curChap==='function'?curChap(s)[0]:null;
 return `<div class="edn ${big?'big':''}" style="--c:${c}"><div class="ednh"><span class="edt-t">${hFr(l.h0)}<small>${hFr(l.h1)}</small></span><span class="edt-b"><b>${esc(subjName(l.s))}</b><small>${esc([l.salle&&('salle '+l.salle),l.prof].filter(Boolean).join(' · '))}${l.annule?' · annulé':''}</small></span></div>
 ${big&&dv.length?`<div class="edd">${dv.map(d=>`<p>À rendre pour ce cours : ${esc(String(d.t).slice(0,90))}</p>`).join('')}</div>`:''}
 ${big&&s&&S.mats.includes(s)?`<button class="b3d white sm" data-edrev="${esc(s)}">Réviser ${cur?'« '+esc(cur.length>38?cur.slice(0,38)+'…':cur)+' »':esc(s)} avant le cours</button>`:''}</div>`}
edtTab=function(){const t=day(),tomorrow=day(Date.now()+864e5);const L=edtList();const nx=edtNext();
 const days=[];for(let i=0;i<14&&days.length<6;i++){const d=day(Date.now()+i*864e5);const wd=new Date(d+'T12:00').getDay();if(wd!==0&&wd!==6)days.push(d)}
 S.edtSel=days.includes(S.edtSel)?S.edtSel:null;const sel=S.edtSel;const fmtD=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
 const linked=(S.pronote&&S.pronote.token)||S.icalUrl;const stale=linked&&(!L.length||L[L.length-1].d<t);
 let main='';
 if(!linked)main=`<div class="card">${coach('Relie ton emploi du temps (QR code Pronote ou lien iCal) : il s’affichera ici, avec le prochain cours en premier.')}<button class="b3d gold" id="edcon">Relier Pronote</button></div>`;
 else if(sel){const ls=L.filter(x=>x.d===sel);main=`<div class="card"><p class="lab2">${sel===t?'Aujourd’hui':sel===tomorrow?'Demain':fmtD(sel)}</p>${ls.length?ls.map(l=>lessonCard(l,false)).join(''):'<p class="small mu">Pas de cours ce jour-là.</p>'}</div>`}
 else if(nx){const rest=nx.after,first=nx.l;const tmr=first.d===t?L.filter(x=>x.d===tomorrow):[];
  main=`<div class="card ednext"><p class="lab2">${nx.cur?'En ce moment':'Prochain cours'} · ${inTxt(first)}</p>${lessonCard(first,true)}</div>
  ${rest.length?`<div class="card"><p class="lab2">Ensuite ${first.d===t?'aujourd’hui':first.d===tomorrow?'demain':''}</p>${rest.map(l=>lessonCard(l,false)).join('')}</div>`:first.d===t?`<p class="wh2 small" style="margin:4px 4px 12px">C’est ton dernier cours aujourd’hui.</p>`:''}
  ${tmr.length?`<div class="card"><p class="lab2">Demain</p>${tmr.map(l=>lessonCard(l,false)).join('')}</div>`:''}`}
 else main=`<div class="card" id="edd0">${coach(window._edtSyncing?'J’actualise ton emploi du temps…':'Pas de cours prévu dans les deux prochaines semaines (vacances ?). Profites-en pour prendre de l’avance.')}</div>`;
 view('env',`<h1 class="wh">Agenda</h1>${DSEGH()}
 <div class="dsel"><button class="chip ${!sel?'on':''}" data-ed="">Prochains cours</button>${days.map(d=>`<button class="chip ${d===sel?'on':''}" data-ed="${d}">${d===t?'Aujourd’hui':d===tomorrow?'Demain':new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'short',day:'numeric'})}</button>`).join('')}</div>
 ${main}${linked?`<button class="linkb wl" id="edsync">Actualiser l’emploi du temps</button>`:''}
 <div id="sleepslot"></div>`);
 wireDseg();A.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{S.edtSel=b.dataset.ed||null;snd('tap');edtTab()});
 A.querySelectorAll('[data-edrev]').forEach(b=>b.onclick=()=>{snd('tap');startCards(b.dataset.edrev,null,edtTab)});
 if($('edcon'))$('edcon').onclick=()=>pronoteScreen(edtTab);
 if($('edsync'))$('edsync').onclick=async()=>{$('edsync').textContent='Actualisation…';await pnSync(false);edtTab()};
 try{const sp=sleepPlan(tomorrow);if(sp){$('sleepslot').innerHTML=`<div class="card sleepc"><p class="lab2">Ton sommeil ce soir</p><p class="small mu" style="margin:0 0 10px">Demain, premier cours à <b>${hFr(sp.fc.h)}</b> : couche-toi vers <b>${m2hm(sp.best)}</b> (au plus tard ${m2hm(sp.late)}), réveil à ${m2hm(sp.wake)}.</p></div>`}}catch(e){}
 if(stale&&!window._edtSyncing&&Date.now()-(window._edtTry||0)>20*60e3){window._edtSyncing=1;window._edtTry=Date.now();Promise.resolve(pnSync(true)).catch(()=>null).then(()=>{window._edtSyncing=0;if(TAB==='env'&&DSEG==='edt'&&!RUN)edtTab()})}};
/* accueil : le prochain cours en une ligne */
{const _h=home;home=function(){const r=_h.apply(this,arguments);try{if(!$('ednl')&&S.role!=='parent'){const nx=edtNext();const h=A.querySelector('.hello');if(nx&&h&&(nx.l.d===day()||nx.l.d===day(Date.now()+864e5))){const s=lessonSubj(nx.l);h.insertAdjacentHTML('afterend',`<button class="ednl" id="ednl" style="--c:${COL[s]||'#8B5CF6'}"><span class="ednd"></span><span><b>${nx.cur?'En cours':'Prochain cours'} : ${esc(subjName(nx.l.s))}</b> ${inTxt(nx.l)}${nx.l.salle?' · salle '+esc(nx.l.salle):''}</span><span class="go">›</span></button>`);$('ednl').onclick=()=>{snd('tap');S.edtSel=null;DSEG='edt';nav('env')}}}}catch(e){}return r}}
/* l’emploi du temps reste frais : resynchronisation au retour dans l’appli si plus de 2 h */
document.addEventListener('visibilitychange',()=>{try{if(document.visibilityState==='visible'&&S&&S.pronote&&S.pronote.token&&Date.now()-(S.pronote.last||0)>2*3600e3)pnSync(true)}catch(e){}});
