/* ===== Espace parent : Aujourd’hui · Emploi du temps · Devoirs · Évaluations · Notes · Activité · Alertes ===== */
let PSEG='jour',PEDAY=null;
const PPREF=()=>Object.assign({note:1,eve:1,eval:1,act:1},(PAR&&PAR.prefs)||{});
parentHome=async function(pre){theme('home');const T=$('tabs');if(T)T.remove();RUN=null;
 if(!pre&&!PAR.cache){A.innerHTML=`<div class="meet">${perso(110,{cls:'float2'})}<h2 class="ttl">Je récupère le suivi…</h2><div class="dots"><i></i><i></i><i></i></div></div>`}
 let C=null;if(!pre&&PAR.cache){try{C=await unpack(PAR.cache)}catch(e){}if(C)parentDraw(C,PAR.ct,true)}
 const r=pre||await accCall({mode:'pview',ptoken:PAR.ptoken});
 if(r&&r.unlinked){PAR=null;parSave();toastL(r.error||'Accès retiré.');return meet()}
 let N=null;try{N=r&&r.ok?await unpack(r.data):null}catch(e){N=null}
 if(N){PAR.cache=r.data;PAR.ct=r.t;parSave();C=N}
 if(!C){A.innerHTML=`<div class="meet"><p class="logo big">Cogito</p><div class="card">${coach(r&&r.ok?'Le compte de votre enfant ne contient pas encore de données. Demandez-lui d’ouvrir Cogito une fois avec internet.':'Impossible de joindre le serveur pour le moment.')}<button class="b3d gold" id="rt">Réessayer</button><button class="linkb" id="unl">Délier ce téléphone</button></div></div>`;$('rt').onclick=()=>parentHome();$('unl').onclick=parUnlink;return}
 PAR.nom=C.nom;parSave();parentDraw(C,PAR.ct,!N)};
/* ---- données utiles, calculées à partir de la sauvegarde de l’enfant ---- */
const pjour=d=>{const x=new Date(d+'T12:00:00');return x.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'})};
const pjourC=d=>{const t=day(),tm=day(Date.now()+864e5);if(d===t)return 'Aujourd’hui';if(d===tm)return 'Demain';const s=pjour(d);return s[0].toUpperCase()+s.slice(1)};
const pCol=s=>(typeof COL!=='undefined'&&COL[s])||'#8B5CF6';
const pSub=x=>{try{return subjName(x)}catch(e){return x}};
function pEdt(C){return (C.edt||[]).filter(l=>l&&l.d).slice().sort((a,b)=>a.d===b.d?(a.h0<b.h0?-1:1):(a.d<b.d?-1:1))}
function pNow(){const d=new Date();return d.getHours()*60+d.getMinutes()}
const pm=h=>{const [a,b]=String(h||'0:0').split(':').map(Number);return a*60+(b||0)};
function pNext(C){const t=day(),n=pNow();return pEdt(C).find(l=>!l.annule&&(l.d>t||(l.d===t&&pm(l.h1)>n)))||null}
function pEvals(C){const t=day();const a=(C.cours||[]).filter(c=>c.d&&/^\d{4}-/.test(c.d)&&c.d>=t&&!c.res).map(c=>{const pl=(c.plan||[]).filter(k=>k.type!=='flash');const dn=pl.filter(k=>k.done).length;return{s:c.s,t:c.t||('Contrôle de '+c.s),d:c.d,ready:pl.length?Math.round(dn/pl.length*100):null,steps:pl.length,done:dn,src:'cogito'}});
 const b=(C.devoirs||[]).filter(d=>d.ctrl&&d.d>=t&&!a.some(x=>x.s===d.s&&x.d===d.d)).map(d=>({s:d.s,t:d.t,d:d.d,ready:null,src:'pronote'}));
 return [...a,...b].sort((x,y)=>x.d<y.d?-1:1)}
/* ---- conseils : matières faibles, notes en baisse, chapitres qui coincent, soutien, rythme ---- */
function parAdvice(C){const nom=esc(C.nom||'votre enfant'),out=[];let tutor=null;try{
 const cp=curPer(C);let ns=(C.notes||[]).filter(n=>inPer(n,cp,C)),off=cp&&cp.a?cp.a:{};if(!ns.length&&!Object.keys(off).length){ns=C.notes||[];off={}}
 const wavg=x=>{if(!x.length)return null;let a=0,k=0;x.forEach(n=>{a+=n.v*(n.c||1);k+=(n.c||1)});return a/k};
 const M=(C.mats||[]).map(s=>{const all=(C.notes||[]).filter(n=>n.s===s).sort((a,b)=>a.d<b.d?-1:1),last=all.slice(-3),prev=all.slice(-6,-3);
  const hard=Object.entries(C.chs||{}).filter(([k,o])=>k.startsWith(s+'|')&&o.n>=5&&o.ok/o.n<.5).map(([k])=>k.split('|')[1]);
  return{s,v:off[s]?off[s].v:wavg(ns.filter(n=>n.s===s)),cl:off[s]&&off[s].cl,last,drop:prev.length>=2&&last.length>=2&&wavg(prev)-wavg(last)>=2,hard}}).filter(x=>x.v!=null);
 const weak=M.filter(x=>x.v<10||(x.cl!=null&&x.v<x.cl-1.5)||x.drop).sort((a,b)=>a.v-b.v).slice(0,2);
 weak.forEach(x=>{const why=x.v<10?`${f1(x.v)}/20${x.cl!=null?`, la classe est à ${f1(x.cl)}`:''}.`:x.drop?'Ses dernières notes sont plus basses que les précédentes.':`${f1(x.v)}/20, sous la moyenne de la classe (${f1(x.cl)}).`;
  out.push({k:'warn',t:`Mettre l’accent sur ${esc(x.s)}`,d:`${why}${x.hard[0]?` Le chapitre « ${esc(x.hard[0])} » lui pose problème dans Cogito.`:''} 15 minutes par jour sur ce chapitre, c’est déjà beaucoup.`})});
 M.filter(x=>!weak.includes(x)&&x.hard.length&&x.v<13).slice(0,1).forEach(x=>out.push({k:'tip',t:`${esc(x.s)} : un chapitre à consolider`,d:`« ${esc(x.hard[0])} » lui pose encore problème dans Cogito.`}));
 const low=M.filter(x=>(x.v<8&&x.last.length>=2)||(x.last.length>=3&&x.last.every(n=>n.v<10)));if(low.length||weak.length>=2)tutor=low[0]?low[0].s:weak[0].s;
 const fa={};(C.fautes||[]).filter(f=>!f.t||Date.now()-f.t<30*864e5).forEach(f=>{fa[f.s]=(fa[f.s]||0)+1});const fe=Object.entries(fa).filter(([s,n])=>n>=5&&!weak.some(w=>w.s===s)).sort((a,b)=>b[1]-a[1])[0];
 if(fe)out.push({k:'tip',t:`Des erreurs qui reviennent en ${esc(fe[0])}`,d:`Demandez à ${nom} de vous réexpliquer une notion : expliquer à quelqu’un, c’est la meilleure révision.`});
 const act=C.act||{};let m=0;for(let i=0;i<7;i++)m+=Math.round((act[day(Date.now()-i*864e5)]||0)/60);
 const ev=pEvals(C).find(e=>-daysSince(e.d)<=4&&(e.ready==null||e.ready<50));if(ev)out.push({k:'warn',t:`${esc(pSub(ev.s))} : évaluation ${countdown(ev.d)}`,d:ev.ready!=null?`Préparée à ${ev.ready} % pour l’instant. Un point ce soir sur ce qu’il reste à revoir peut aider.`:`Rien de révisé dans Cogito pour cette évaluation pour l’instant.`});
 if(m<30)out.push({k:'tip',t:'Peu de révision cette semaine',d:`${m} min en 7 jours. Un créneau court et fixe marche mieux qu’une longue séance : par exemple 20 minutes chaque jour à la même heure.`});
 else if(m>=120)out.push({k:'good',t:'Grosse semaine de travail',d:`${m} min de révision en 7 jours. Dites-lui que vous l’avez remarqué : ça compte.`});
 const strong=M.filter(x=>x.v>=15).sort((a,b)=>b.v-a.v)[0];if(strong)out.push({k:'good',t:`Point fort : ${esc(strong.s)}`,d:`${f1(strong.v)}/20. À encourager !`});
 }catch(e){}return{items:out.slice(0,4),tutor}}
function parAdviceCard(C){const A2=parAdvice(C),nom=esc(C.nom||'votre enfant');
 if(!A2.items.length&&!A2.tutor)return `<div class="card"><p class="lab2">Nos conseils</p><p style="margin:0">Pas de matière en difficulté pour l’instant. Le plus utile : encourager ${nom} à garder une petite séance chaque jour.</p></div>`;
 return `<div class="card"><p class="lab2">Nos conseils pour aider ${nom}</p>${A2.items.map(x=>`<div class="padv ${x.k}"><b>${x.t}</b><p>${x.d}</p></div>`).join('')}
 ${A2.tutor?`<div class="padv help"><b>Penser à un soutien en ${esc(A2.tutor)} ?</b><p>Quand les notes restent basses, un coup de pouce régulier aide souvent : un professeur particulier, un étudiant, l’aide aux devoirs du lycée ou un proche à l’aise dans la matière. Le professeur principal peut aussi vous conseiller.</p></div>`:''}
 <p class="small mu" style="margin:8px 0 0">D’après ses notes et son travail dans Cogito. Ce sont des pistes, pas un diagnostic.</p></div>`}
/* ---- petits blocs d’affichage ---- */
const pLesson=(l,C,big)=>{const s=pSub(l.s);const dv=(C.devoirs||[]).filter(d=>d.d===l.d&&(d.s===s||pSub(d.s)===s));const dw=dv.filter(d=>!d.ctrl);const ev=dv.some(d=>d.ctrl)||(C.cours||[]).some(c=>c.d===l.d&&c.s===s&&!c.res);
 return `<div class="ples ${l.annule?'off':''} ${big?'big':''}" style="--c:${pCol(s)}"><span class="plh">${hFr(l.h0)}<small>${hFr(l.h1)}</small></span><span class="plb"><b>${esc(s)}</b><small>${esc([l.salle&&('salle '+l.salle),l.prof].filter(Boolean).join(' · '))}</small>${l.annule?'<em class="ptag todo">Cours annulé</em>':''}${l.info&&!l.annule&&!/^cours/i.test(l.info)?`<em class="ptag">${esc(l.info)}</em>`:''}${ev?'<em class="ptag todo">Évaluation</em>':''}${dw.length?`<em class="ptag ${dw.every(d=>d.done)?'ok':''}">Devoir à rendre${dw.every(d=>d.done)?' · fait':''}</em>`:''}</span></div>`};
const pDev=(d,C)=>{const cor=C.devCor&&C.devCor[d.id];return `<div class="pdv"><span class="ptag ${d.done?'ok':'todo'}">${d.done?'Fait':'À faire'}</span><div><b>${esc(pSub(d.s))}</b><p>${esc(String(d.t).slice(0,220))}</p>${cor?`<small class="okt">Envoyé et corrigé dans Cogito${cor.note?` · ${esc(cor.note)}`:''}</small>`:''}</div></div>`};
const pEval=e=>`<div class="pev"><div class="pevh"><span class="pevd"><b>${new Date(e.d+'T12:00').getDate()}</b><small>${new Date(e.d+'T12:00').toLocaleDateString('fr-FR',{month:'short'})}</small></span><span style="flex:1;min-width:0"><b>${esc(pSub(e.s))}</b><small>${esc(String(e.t).slice(0,90))}</small></span><span class="pwhen">${countdown(e.d)}</span></div>
 ${e.ready!=null?`<div class="pevr"><i><u style="width:${e.ready}%;background:${e.ready>=70?'#2F9E44':e.ready>=35?'#F59F00':'#E03131'}"></u></i><small>${e.ready>=70?'Bien préparée':e.ready>0?'Révision en cours':'Révision pas commencée'} · ${e.done}/${e.steps} étapes du programme de révision</small></div>`:`<small class="mu">Annoncée dans Pronote. Pas encore de programme de révision dans Cogito.</small>`}</div>`;
function parentDraw(C,ct,stale){const nom=esc(C.nom||'votre enfant'),t0=day(),tm=day(Date.now()+864e5),act=C.act||{};
 const ago=ct?(()=>{const m=Math.round((Date.now()-ct)/60000);return m<2?'à l’instant':m<60?`il y a ${m} min`:m<1440?`à ${new Date(ct).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}`:`le ${new Date(ct).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}`})():'';
 const av=C.ph&&/^data:image\/jpeg;base64,/.test(C.ph)?`<img class="pav" src="${C.ph}" alt="">`:`<span class="pav">${perso(58,{st:stage(C.xp||0),c:C.rv&&C.rv.c,skin:C.rv&&C.rv.skin,mood:C.pose||'happy'})}</span>`;
 const today=Math.round((act[t0]||0)/60);
 const TABS=[['jour','Aujourd’hui'],['edt','Emploi du temps'],['dev','Devoirs'],['eval','Évaluations'],['notes','Notes'],['act','Activité'],['al','Alertes']];
 const head=`<div class="topbar"><span class="logo">Cogito</span><span class="chips"><span class="chipw">Espace parent</span></span></div>
 <div class="phead">${av}<div><h1>${nom}</h1><p>${esc(NIV[C.niv]||'')}${ago?` · mis à jour ${ago}`:''}${stale?' · hors ligne':''}</p><p class="pstat ${today?'ok':''}">${today?`A révisé ${today} min aujourd’hui`:'Pas encore révisé aujourd’hui'}</p></div></div>
 <div class="seg pseg">${TABS.map(([k,l])=>`<button data-pseg="${k}" class="${PSEG===k?'on':''}">${l}</button>`).join('')}</div>`;
 const dvAll=(C.devoirs||[]).filter(d=>d&&d.d).sort((a,b)=>a.d<b.d?-1:1),evs=pEvals(C),edt=pEdt(C);let body='';
 if(PSEG==='jour'){
  const nx=pNext(C),todayL=edt.filter(l=>l.d===t0&&!l.annule),dTm=dvAll.filter(d=>d.d===tm&&!d.ctrl),left=dTm.filter(d=>!d.done).length,ev=evs[0];
  if(nx){const cur=nx.d===t0&&pm(nx.h0)<=pNow();body+=`<div class="card"><p class="lab2">${cur?'En cours en ce moment':nx.d===t0?'Prochain cours':'Prochain cours · '+pjourC(nx.d).toLowerCase()}</p>${pLesson(nx,C,true)}${todayL.length>1&&nx.d===t0?`<p class="small mu" style="margin:8px 0 0">${todayL.length} cours aujourd’hui, fin à ${hFr(todayL[todayL.length-1].h1)}.</p>`:''}<button class="linkb" data-go="edt">Voir l’emploi du temps</button></div>`}
  body+=`<div class="card"><p class="lab2">Pour demain</p>${dTm.length?`<p class="pbig">${left?`${left} devoir${left>1?'s':''} pas encore coché${left>1?'s':''}`:'Tout est coché comme fait'}</p>${dTm.map(d=>pDev(d,C)).join('')}<p class="small mu" style="margin:8px 0 0">« Fait » veut dire que ${nom} l’a coché dans Cogito. Un coup d’œil à son cahier reste la meilleure vérification.</p>`:`<p class="pbig">Rien à rendre demain</p>`}
  ${evs.some(e=>e.d===tm)?`<div class="padv warn"><b>Évaluation demain : ${esc(evs.filter(e=>e.d===tm).map(e=>pSub(e.s)).join(', '))}</b><p>Bon moment pour lui demander ce qu’il lui reste à revoir.</p></div>`:''}</div>`;
  if(ev)body+=`<div class="card"><p class="lab2">Prochaine évaluation</p>${pEval(ev)}${evs.length>1?`<button class="linkb" data-go="eval">Voir les ${evs.length} évaluations à venir</button>`:''}</div>`;
  body+=parAdviceCard(C);
  const ln=(C.notes||[]).slice().sort((a,b)=>a.d<b.d?1:-1).slice(0,3);if(ln.length)body+=`<div class="card"><p class="lab2">Dernières notes</p>${ln.map(n=>`<div class="crow"><span class="nm2"><b>${esc(n.s)}</b> <small class="mu">${esc(n.t&&n.t!=='Note'?String(n.t).slice(0,30)+' · ':'')}${dfr(n.d)}</small></span><b style="color:${n.v>=14?'#2F9E44':n.v>=10?'#B7791F':'#E03131'}">${f1(n.v)}</b></div>`).join('')}<button class="linkb" data-go="notes">Toutes les notes</button></div>`;
  const w=[];for(let i=6;i>=0;i--){const d=day(Date.now()-i*864e5);w.push(Math.round((act[d]||0)/60))}const hv=(C.hist||[]).filter(x=>daysSince(x.d)<7&&x.val).length;
  body+=`<div class="pkpi"><div><b>${w.reduce((a,b)=>a+b,0)}</b><small>min cette semaine</small></div><div><b>${hv}</b><small>séances validées</small></div><div><b>${pStreak(C)}</b><small>jours d’affilée</small></div></div>`;
  if(!PAR.notif)body+=`<button class="card tap palert" data-go="al"><b>Recevoir les alertes</b><small>Devoirs du lendemain, évaluations qui approchent, nouvelles notes.</small></button>`}
 else if(PSEG==='edt'){
  const days=[...new Set(edt.filter(l=>l.d>=t0).map(l=>l.d))].slice(0,10);if(!PEDAY||!days.includes(PEDAY))PEDAY=days[0]||null;
  body+=days.length?`<div class="pdays">${days.map(d=>{const x=new Date(d+'T12:00');return `<button class="${d===PEDAY?'on':''}" data-pday="${d}"><small>${x.toLocaleDateString('fr-FR',{weekday:'short'})}</small><b>${x.getDate()}</b></button>`}).join('')}</div>
  <div class="card"><p class="lab2">${esc(pjourC(PEDAY))}</p>${edt.filter(l=>l.d===PEDAY).map(l=>pLesson(l,C)).join('')}</div>
  ${edt.some(l=>l.d>=t0&&l.annule)?`<div class="card"><p class="lab2">Cours annulés à venir</p>${edt.filter(l=>l.d>=t0&&l.annule).slice(0,6).map(l=>`<div class="crow"><span class="nm2"><b>${esc(pSub(l.s))}</b> <small class="mu">${esc(pjourC(l.d))}, ${hFr(l.h0)}</small></span></div>`).join('')}</div>`:''}`
  :`<div class="card">${coach(`Pas de cours prévu dans les deux prochaines semaines (vacances ?). L’emploi du temps arrive ici quand ${nom} ouvre Cogito avec Pronote relié.`)}</div>`}
 else if(PSEG==='dev'){
  const up=dvAll.filter(d=>d.d>=t0&&!d.ctrl),late=dvAll.filter(d=>d.d<t0&&!d.done&&!d.ctrl&&daysSince(d.d)<=7),byDay={};up.forEach(d=>(byDay[d.d]=byDay[d.d]||[]).push(d));
  const nd=up.filter(d=>d.done).length;
  body+=`<div class="pkpi"><div><b>${up.length}</b><small>devoirs à venir</small></div><div><b>${nd}</b><small>déjà faits</small></div><div><b>${up.length-nd}</b><small>à faire</small></div></div>`;
  body+=Object.keys(byDay).length?Object.entries(byDay).map(([d,l])=>`<div class="card"><p class="lab2">${esc(pjourC(d))}</p>${l.map(x=>pDev(x,C)).join('')}</div>`).join(''):`<div class="card"><p style="margin:0">Aucun devoir à venir.</p><p class="small mu" style="margin:4px 0 0">Ils arrivent de Pronote quand ${nom} ouvre Cogito.</p></div>`;
  if(late.length)body+=`<div class="card"><p class="lab2">Pas cochés cette semaine</p>${late.map(x=>pDev(x,C)).join('')}<p class="small mu" style="margin:6px 0 0">Peut-être faits mais pas cochés : à vérifier avec ${nom}.</p></div>`}
 else if(PSEG==='eval'){
  body+=evs.length?`<div class="card"><p class="lab2">Évaluations à venir</p>${evs.map(pEval).join('')}</div>`:`<div class="card"><p style="margin:0">Aucune évaluation annoncée pour l’instant.</p><p class="small mu" style="margin:4px 0 0">Elles viennent du cahier de textes Pronote, ou des contrôles que ${nom} ajoute dans Cogito.</p></div>`;
  const rec=(C.tests||[]).filter(x=>x&&x.est!=null).slice(-5).reverse();if(rec.length)body+=`<div class="card"><p class="lab2">Ses derniers tests d’entraînement</p>${rec.map(x=>`<div class="crow"><span class="nm2"><b>${esc(x.s||'')}</b> <small class="mu">${x.d?dfr(x.d):''}</small></span><b>~${esc(String(x.est))}/20</b></div>`).join('')}<p class="small mu" style="margin:6px 0 0">Estimations d’après ses réponses, pas des notes.</p></div>`}
 else if(PSEG==='notes'){
  const ps=perList(C),cp=curPer(C),sp=(PAR.per&&ps.find(p=>p.n===PAR.per))||cp;const ns=(C.notes||[]).filter(n=>inPer(n,sp,C)).sort((a,b)=>a.d<b.d?1:-1);
  const off=sp&&sp.a?sp.a:{};const avg=s=>{if(off[s])return off[s].v;const x=ns.filter(n=>n.s===s);if(!x.length)return null;let a=0,k=0;x.forEach(n=>{a+=n.v*(n.c||1);k+=(n.c||1)});return a/k};
  const mats=(C.mats||[]).filter(s=>avg(s)!=null||ns.some(n=>n.s===s));const vals=mats.map(avg).filter(x=>x!=null);const g=sp&&sp.g!=null?sp.g:vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null;
  const col=v=>v>=14?'#2F9E44':v>=10?'#B7791F':'#E03131';
  body+=`${ps.length>1?`<div class="perseg">${ps.map(p=>`<button class="${sp&&p.n===sp.n?'on':''}" data-pper="${esc(p.n)}">${esc(perShort(p.n))}${cp&&p.n===cp.n?'<small>en cours</small>':''}</button>`).join('')}</div>`:''}
  <div class="card pavg"><div><p class="lab2">Moyenne générale${sp?` · ${esc(perShort(sp.n))}`:''}</p><p class="gbig">${g!=null?f1(g):'—'}<small>/20</small></p></div><p class="small mu">${Object.keys(off).length?'Moyennes officielles de Pronote.':ns.length?'Calculée à partir des notes reçues.':'Pas encore de note sur cette période.'}</p></div>
  ${mats.length?`<div class="card"><p class="lab2">Par matière</p>${mats.map(s=>{const v=avg(s),cl=off[s]&&off[s].cl,n=ns.filter(x=>x.s===s).length;return `<div class="pmat"><span><b>${esc(s)}</b><small>${n} note${n>1?'s':''}${cl!=null?` · classe ${f1(cl)}`:''}</small></span><b style="color:${v!=null?col(v):'var(--mu)'}">${v!=null?f1(v):'—'}</b></div>`}).join('')}</div>`:''}
  <div class="card"><p class="lab2">Toutes les notes</p>${ns.length?ns.map(n=>`<div class="crow"><span class="nm2"><b>${esc(n.s)}</b> <small class="mu">${esc(n.t&&n.t!=='Note'?String(n.t).slice(0,40)+' · ':'')}${dfr(n.d)}${n.c&&n.c!==1?` · coef. ${n.c}`:''}</small></span><b style="color:${col(n.v)}">${f1(n.v)}</b></div>`).join(''):`<p class="small mu">Aucune note au ${esc(perShort(sp?sp.n:''))} pour l’instant.</p>`}</div>`}
 else if(PSEG==='act'){
  const w=[];for(let i=6;i>=0;i--){const d=day(Date.now()-i*864e5);w.push([d,Math.round((act[d]||0)/60)])}const mx=Math.max(10,...w.map(x=>x[1]));
  const hist=(C.hist||[]).filter(x=>daysSince(x.d)<7),sor=(C.sor||[]).filter(x=>Date.now()-x.t<7*864e5);const dt=t=>new Date(t).toLocaleString('fr-FR',{weekday:'short',hour:'2-digit',minute:'2-digit'});
  const bySub={};(C.hist||[]).filter(x=>daysSince(x.d)<14).forEach(x=>{bySub[x.s]=(bySub[x.s]||0)+(x.sec||0)});const bmx=Math.max(1,...Object.values(bySub));
  body+=`<div class="card"><p class="lab2">Temps de révision · 7 jours</p><div class="pbars">${w.map(([d,m])=>`<div><i style="height:${Math.round(m/mx*100)}%"></i><b>${m||''}</b><small>${['D','L','M','M','J','V','S'][new Date(d+'T12:00').getDay()]}</small></div>`).join('')}</div><p class="small mu" style="margin:6px 0 0">Seul le temps passé à répondre compte, pas le temps où l’appli reste ouverte.</p></div>
  ${Object.keys(bySub).length?`<div class="card"><p class="lab2">Matières travaillées · 14 jours</p>${Object.entries(bySub).sort((a,b)=>b[1]-a[1]).map(([s,sec])=>`<div class="pprog"><span><b>${esc(s)}</b><small>${Math.max(1,Math.round(sec/60))} min</small></span><i><u style="width:${Math.round(sec/bmx*100)}%;background:${pCol(s)}"></u></i></div>`).join('')}</div>`:''}
  <div class="card"><p class="lab2">Séances de la semaine</p>${hist.length?hist.slice(-8).reverse().map(x=>`<div class="crow"><span class="nm2"><b>${esc(x.s)}</b> <small class="mu">${x.t?dt(x.t):dfr(x.d)}</small></span><span class="ptag ${x.val?'ok':'todo'}">${Math.max(1,Math.round((x.sec||0)/60))} min${x.n?` · ${Math.round((x.ok||0)/x.n*100)} %`:''}</span></div>`).join(''):'<p class="small mu">Aucune séance cette semaine.</p>'}
  <p class="small ${sor.length?'':'okt'}" style="margin:8px 0 0">${sor.length?`${sor.length} sortie${sor.length>1?'s':''} de l’appli pendant une séance.`:'Aucune sortie de l’appli pendant les séances.'}</p></div>
  <div class="card"><p class="lab2">Avancement du programme</p>${(C.mats||[]).map(s=>{const chs=typeof chaps==='function'?chaps(s,C.niv):[];if(!chs.length)return '';const v=chs.filter(c=>{const o=(C.chap||{})[s+'|'+c.t];return o&&o.vu}).length;return `<div class="pprog"><span><b>${esc(s)}</b><small>${v}/${chs.length} chapitres vus en classe</small></span><i><u style="width:${Math.round(v/chs.length*100)}%"></u></i></div>`}).join('')}</div>
  <div class="card"><p class="lab2">Concentration</p><p class="small" style="margin-top:0">${C.lockForce?'Blocage des autres applis demandé à chaque séance.':'Le blocage des autres applis n’est pas obligatoire.'}</p><p class="small mu" style="margin:0">Pour l’imposer sur iPhone : Réglages → Accessibilité → Accès guidé, avec un code que vous gardez.</p></div>`}
 else{const P=PPREF();const sw=(k,t,d)=>`<div class="palr"><span><b>${t}</b><small>${d}</small></span><button class="sw ${PAR.notif&&P[k]?'on':''}" data-pp="${k}" role="switch" aria-checked="${!!(PAR.notif&&P[k])}" aria-label="${t}"><i></i></button></div>`;
  body+=`<div class="card">${PAR.notif?'':`<p style="margin-top:0">Activez les alertes pour être prévenu sur ce téléphone, sans ouvrir l’appli.</p><button class="b3d gold" id="pnon">Activer les alertes</button>`}
  ${sw('eve','Devoirs et évaluations du lendemain','Vers 19 h, la veille : ce qui est à rendre, les évaluations, et si c’est coché comme fait.')}
  ${sw('eval','Évaluations qui approchent','3 jours avant chaque évaluation, avec où en est sa révision.')}
  ${sw('note','Nouvelle note','Dès qu’une note arrive sur Pronote, avec la matière et la note.')}
  ${sw('act','Activité dans Cogito','Quand '+nom+' ouvre ou quitte l’appli, ou termine une séance.')}
  <p class="small mu" style="margin:10px 0 0">Les notes, devoirs et évaluations arrivent quand le téléphone de ${nom} synchronise Pronote, c’est-à-dire à chaque ouverture de Cogito.</p></div>
  ${PAR.notif?'<button class="linkb" id="pnoff" style="display:block;margin:0 auto 10px;color:#fff">Couper toutes les alertes</button>':''}
  <button class="b3d glassb" id="unl">Délier ce téléphone</button>`}
 view('home',head+body+`<button class="b3d glassb" id="pref" style="margin-top:6px">Actualiser</button><p class="wh2 small" style="text-align:center">Lecture seule. Les chiffres viennent de Pronote et de l’activité réelle dans l’appli.</p>`);const tb=$('tabs');if(tb)tb.remove();
 const redraw=()=>parentDraw(C,ct,stale);const on=A.querySelector('.pseg .on');if(on&&on.parentNode)on.parentNode.scrollLeft=Math.max(0,on.offsetLeft-60);
 A.querySelectorAll('[data-pseg]').forEach(b=>b.onclick=()=>{PSEG=b.dataset.pseg;snd('sel');redraw()});
 A.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{PSEG=b.dataset.go;snd('tap');redraw()});
 A.querySelectorAll('[data-pday]').forEach(b=>b.onclick=()=>{PEDAY=b.dataset.pday;snd('sel');redraw()});
 A.querySelectorAll('[data-pper]').forEach(b=>b.onclick=()=>{const c=curPer(C);PAR.per=b.dataset.pper===(c&&c.n)?null:b.dataset.pper;parSave();snd('sel');redraw()});
 A.querySelectorAll('[data-pp]').forEach(b=>b.onclick=async()=>{if(!PAR.notif)return parNotifOn();const P=PPREF();P[b.dataset.pp]=P[b.dataset.pp]?0:1;PAR.prefs=P;parSave();snd('sel');redraw();await parPrefSync()});
 if($('pnon'))$('pnon').onclick=()=>parNotifOn();if($('pnoff'))$('pnoff').onclick=()=>parNotifOff();
 if($('unl'))$('unl').onclick=parUnlink;$('pref').onclick=()=>{snd('tap');parentHome()}}
function pStreak(C){const act=C.act||{};let st=0;for(let i=0;i<400;i++){const d=day(Date.now()-i*864e5);if((C.xpd||{})[d]||(act[d]||0)>=60)st++;else if(i>0)break}return st}
async function parPrefSync(){try{const reg=await navigator.serviceWorker.ready;const sub=await reg.pushManager.getSubscription();if(!sub)return;const r=await accCall({mode:'psub',ptoken:PAR.ptoken,endpoint:sub.endpoint,prefs:PPREF()});if(!r||!r.ok)toastL((r&&r.error)||'Réglage non enregistré, réessayez.')}catch(e){}}
/* à l’activation, on envoie aussi les préférences */
{const _on=parNotifOn;parNotifOn=async function(){await _on.apply(this,arguments);if(PAR&&PAR.notif){await parPrefSync();PSEG='al';parentHome()}}}
