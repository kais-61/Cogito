/* ===== Cours complets intégrés : fiches, cartes et sujets cohérents avec le programme ===== */
(function(){
 /* chapitre manquant du programme de SES terminale */
 const ses=CH['SES:T'];if(ses&&!ses.some(c=>c[0]==='L’école et les destins individuels')){const i=ses.findIndex(c=>c[0]==='La structure sociale');ses.splice(i<0?ses.length:i+1,0,['L’école et les destins individuels','L’école s’est massifiée mais la démocratisation reste limitée : capital culturel, stratégies familiales et fonctionnement de l’école expliquent les inégalités de réussite.',[]])}
 /* on range chaque cours dans le bon chapitre : résumé + cartes du programme */
 Object.keys(COURS).forEach(key=>{const i=key.indexOf('|'),s=key.slice(0,i),t=key.slice(i+1),C=COURS[key];
  Object.keys(CH).filter(k=>k.split(':')[0]===s).forEach(k=>{const ch=CH[k].find(c=>c[0]===t);if(!ch)return;
   if(!ch[1]||ch[1].length<C.e.length)ch[1]=C.e;const have=new Set((ch[2]||[]).map(x=>norm(x[0])));ch[2]=(ch[2]||[]).concat((C.k||[]).filter(x=>!have.has(norm(x[0]))))})});
})();
function coursOf(s,t){return COURS[s+'|'+t]||null}
const coursHtml=C=>{const li=a=>(a||[]).map(x=>`<li>${esc(x)}</li>`).join('');return `<div class="ffess"><b>L’essentiel</b><p>${esc(C.e)}</p></div>
 ${(C.p||[]).map((p,i)=>`<h3 class="ffh">${['I','II','III','IV','V'][i]||i+1}. ${esc(p[0])}</h3><ul class="ffl">${li(p[1])}</ul>`).join('')}
 ${(C.d||[]).length?`<h3 class="ffh">Notions à savoir définir</h3><dl class="ffd">${C.d.map(d=>`<dt>${esc(d[0])}</dt><dd>${esc(d[1])}</dd>`).join('')}</dl>`:''}
 ${(C.r||[]).length?`<h3 class="ffh">Auteurs et repères</h3><dl class="ffd">${C.r.map(d=>`<dt>${esc(d[0])}</dt><dd>${esc(d[1])}</dd>`).join('')}</dl>`:''}
 ${(C.x||[]).length?`<h3 class="ffh">Exemples pour ta copie</h3><ul class="ffl">${li(C.x)}</ul>`:''}
 ${(C.c||[]).length?`<h3 class="ffh">Pièges et conseils</h3><ul class="ffl">${li(C.c)}</ul>`:''}`};
/* fiche express dérivée du cours complet quand il n’y en a pas d’écrite à la main */
{const _fo=ficheOf;ficheOf=function(s,t){const f=_fo(s,t);if(f)return f;const C=coursOf(s,t);if(!C)return null;
 return{retenir:C.e.split(/(?<=\.)\s/)[0],essentiel:(C.p||[]).map(p=>p[1][0]).slice(0,5),defs:(C.d||[]).slice(0,4),reperes:(C.r||[]).map(r=>r[0]).slice(0,5),exemple:(C.x||[])[0]||'',piege:(C.c||[])[0]||'',q:(C.s||[]).slice(0,3),ok:true}}}
/* plus de « textes à trous » tirés au hasard : seulement des cartes qui ont du sens */
ficheCards=function(f,s,t){if(coursOf(s,t))return [];const out=[];(f.defs||[]).forEach(d=>{if(d[0]&&d[1])out.push({q:`Que signifie « ${d[0]} » ?`,a:d[1],s,ch:t})});return out};
/* cartes hors-ligne tirées d’un cours de l’élève : d’abord les définitions, des trous seulement sur des mots-clés */
localCards=function(txt){const sents=String(txt||'').split(/(?<=[.!?;])\s+|\n+/).map(x=>x.trim()).filter(x=>x.length>=30&&x.length<=280);const out=[],used=new Set();
 sents.forEach(s=>{const m=s.match(/^(?:(?:le|la|les|l’|l'|un|une|des)\s*)?([^,:;]{3,60}?)\s*(?::|\best\b|\bsont\b|\bdésigne\b|\bdésignent\b|\bsignifie\b|\bcorrespond à\b|\bse définit comme\b)\s+(.{12,200})$/i);
  if(m&&m[1].split(/\s+/).length<=7&&!/^(il|elle|ils|elles|on|cela|ce|c’|c'|ceci|nous|je|tu)\b/i.test(m[1])){const n=m[1].trim();if(!used.has(norm(n))){used.add(norm(n));out.push([`Qu’est-ce que « ${n} » ?`,m[2].replace(/[.;]$/,'').trim()]);return}}
  const ws=s.split(/\s+/);const key=ws.map((w,i)=>({w:w.replace(/[^\p{L}\p{N}-]/gu,''),i})).filter(o=>o.i>0&&(/^\d{3,4}$/.test(o.w)||(/^\p{Lu}/u.test(o.w)&&o.w.length>=4&&o.i>0)||(o.w.length>=9&&!/ment$|ions?$|aient$|ait$/.test(o.w)))&&!STOP.has(norm(o.w)));
  if(!key.length)return;const k=key.find(o=>/^\d{3,4}$/.test(o.w))||key.find(o=>/^\p{Lu}/u.test(o.w))||key.sort((a,b)=>b.w.length-a.w.length)[0];
  if(used.has(norm(k.w)))return;used.add(norm(k.w));out.push(['Complète : '+ws.map((w,i)=>i===k.i?'________':w).join(' '),k.w])});
 return shuf(out).slice(0,24)};
/* QCM : des propositions fausses plausibles (même chapitre, même type de réponse, longueur proche) */
{const _sc=subjCards;const kind=a=>/\b(1[0-9]{3}|20[0-9]{2})\b/.test(a)?'date':/^\d|%/.test(a)?'num':a.split(/\s+/).length<=3?'court':'long';
 distract=function(s,a,ch){const L=a.length,K=kind(a);let p=_sc(s).filter(x=>x.a!==a&&norm(x.a)!==norm(a));if(p.length<3)Object.keys(COL).forEach(k=>{if(k!==s)p.push(..._sc(k).filter(x=>x.a!==a))});
  const seen=new Set();p=p.filter(x=>{const n=norm(x.a);if(seen.has(n))return false;seen.add(n);return true});
  const sc=x=>(x.ch===ch?3:0)+(kind(x.a)===K?2:0)-Math.abs(Math.log((x.a.length+5)/(L+5)))*2+Math.random();
  return p.sort((x,y)=>sc(y)-sc(x)).slice(0,3).map(x=>x.a)};
 mkQcm=function(c){const d=distract(c.s,c.a,c.ch);if(d.length<2)return null;const o=shuf([c.a,...d.slice(0,2)]);return{t:'qcm',q:c.q,o,i:o.indexOf(c.a),a:c.a,s:c.s,ch:c.ch,id:cid(c)}}}
/* référence de cours pour l’IA : les questions collent au programme et au cours */
function coursRef(s,chs){return (chs||[]).map(t=>{const C=coursOf(s,t);if(!C)return '';return `### ${t}\n${C.e}\n${(C.p||[]).map(p=>'- '+p[0]+' : '+p[1].join(' ')).join('\n')}\nNotions : ${(C.d||[]).map(d=>d[0]+' = '+d[1]).join(' ; ')}\nAuteurs : ${(C.r||[]).map(r=>r[0]).join(', ')}`}).filter(Boolean).join('\n\n').slice(0,7000)}
const QRULES=`Règles de qualité OBLIGATOIRES :
- Chaque question porte sur une notion, un mécanisme, un auteur, une méthode ou une application qui figure au programme officiel de l’Éducation nationale pour ce niveau et ces chapitres. Aucune question sur un chapitre non listé.
- Interdits : les questions de pure forme (remplacer un déterminant, recopier un mot, compléter une phrase au hasard), les questions dont la réponse est dans l’énoncé, les pièges sur des détails sans importance.
- Varie les niveaux : savoir (définir), comprendre (expliquer un mécanisme), appliquer (cas concret, calcul, exemple), comme dans les évaluations et les épreuves du bac ou du brevet.
- Pour un QCM, les mauvaises réponses doivent être plausibles, du même type et de longueur proche que la bonne.`;
