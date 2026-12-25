/* ===== Accueil et Suivi allégés : une chose importante à la fois ===== */
/* Accueil : « Ta prochaine étape » + une seule carte « Aujourd’hui » qui regroupe prochain cours, contrôle et rappel */
{const _h=home;home=function(){const r=_h.apply(this,arguments);try{if(!S||(typeof PAR!=='undefined'&&PAR))return r;
 ['pashome','pethung','lgline'].forEach(id=>{const e=$(id);if(e)e.remove()});
 const nx=A.querySelector('.nextc');const rows=[$('ednl'),A.querySelector('.nctl'),$('ywhere')].filter(Boolean);
 if(rows.length&&!$('today')){const c=document.createElement('div');c.id='today';c.className='card today';c.innerHTML='<p class="lab2">Aujourd’hui</p>';rows.forEach(e=>{e.classList.add('hrow');e.classList.remove('card','glass');c.appendChild(e)});(nx||A.querySelector('.hello')||A.firstChild).after(c)}
 const hello=A.querySelector('.hello p, .hello small');if(hello&&typeof petMood==='function'){const M=petMood();if(M.k==='sad')hello.textContent=`${S.rv.n} est prêt pour une petite séance, quand tu veux.`}}catch(e){}return r}}
/* Suivi : les onglets en haut, la moyenne avec Pronote dedans, un seul conseil, les matières en liste */
{const _pf=profilo;profilo=function(sec){const r=_pf.apply(this,arguments);try{if((sec||'suivi')!=='suivi'||$('slim'))return r;
 const h1=A.querySelector('h1'),seg=A.querySelector('.seg'),yo=$('yopen');if(h1&&seg)h1.after(seg);const per=$('pper');if(per&&seg)seg.after(per);
 const g=A.querySelector('.gavg'),pi=$('pi'),an=$('an');
 if(g&&pi){const bar=document.createElement('div');bar.className='gact';const p2=pi.cloneNode(false);p2.className='chip gsync';p2.id='pi';p2.textContent=S.pronote&&S.pronote.token?'Synchroniser Pronote':'Relier Pronote';p2.onclick=pi.onclick;pi.remove();bar.appendChild(p2);if(an){an.className='chip';an.textContent='+ Ajouter une note';bar.appendChild(an)}g.appendChild(bar);g.classList.add('gcol')}
 const insC=[...A.querySelectorAll('.card')].find(c=>/Ton coach a remarqué/.test(c.textContent));if(insC){const L=[...insC.querySelectorAll('.ins')];insC.querySelector('.lab2').textContent='Le conseil du jour';if(L.length>1){L.slice(1).forEach(x=>x.style.display='none');const b=document.createElement('button');b.className='linkb';b.textContent=`Voir ${L.length-1} autre${L.length>2?'s':''} conseil${L.length>2?'s':''}`;b.onclick=()=>{L.forEach(x=>x.style.display='');b.remove()};insC.appendChild(b)}}
 const ms=[...A.querySelectorAll('.msub')];if(ms.length){const ttl=[...A.querySelectorAll('h2.wh')].find(x=>/Par matière/.test(x.textContent));const box=document.createElement('div');box.className='card mlist';box.innerHTML='<p class="lab2">Par matière</p>';ms[0].before(box);ms.forEach(m=>{m.classList.remove('card');box.appendChild(m)});if(ttl)ttl.remove();
  if(yo){yo.remove();const y=document.createElement('button');y.className='linkb';y.textContent='Mon année : chapitres vus et à venir';y.onclick=()=>{if(typeof yearView==='function')yearView(()=>profilo('suivi'))};box.appendChild(y)}}
 else if(yo)yo.remove();
 if(window.COGITO_SERVER){const lg=document.createElement('button');lg.className='card tap slg';const B=(typeof LG!=='undefined'&&LG.boards&&LG.boards[0])||null;const me=B&&(B.rows||[]).findIndex(x=>x.me);
  lg.innerHTML=`<span><b>Ligue de la semaine</b><small>${(S.leagues||[]).length?(me>=0?`Tu es ${me+1}${me?'e':'er'} sur ${B.rows.length}`:'Voir le classement'):'Défie tes potes : qui gagnera le plus de ✦ ?'}</small></span><span class="chev">›</span>`;lg.onclick=()=>openLeague(()=>profilo('suivi'));const last=[...A.querySelectorAll('h2.wh')].find(x=>/Ton travail/.test(x.textContent));(last||A.lastChild).before(lg)}
 const mark=document.createElement('i');mark.id='slim';mark.hidden=true;A.appendChild(mark)}catch(e){}return r}}
