/* ===== Relier son emploi du temps et ses devoirs, sans jamais donner de mot de passe =====
   Depuis décembre 2026 : plus de connexion par mot de passe ENT ou École Directe (le mot de passe d'un élève
   ne doit pas transiter par nos serveurs, et ces accès ne sont pas autorisés par les éditeurs).
   Restent : le QR code Pronote (expérimental, non officiel), le lien iCal officiel de Pronote, les captures d'écran. */
let ICALI={busy:false,msg:''};
{const _pb=pnBlock;pnBlock=function(){const p=S.pronote;
 if(p&&p.token)return _pb.apply(this,arguments);
 if(PNW.mode==='qr')return pnBlockQR()+`<button class="lnk wh2" id="pnback">← Autres façons de relier</button>`;
 if(PNI.svc==='ical')return icalBlock();
 if(PNI.svc==='ed')return `<div class="card pnw"><h2 class="pnh">École Directe</h2><p class="small">Aplim, l’éditeur d’École Directe, ne propose pas d’accès officiel aux applications comme Cogito. Pour protéger ton compte, Cogito ne te demande jamais ton mot de passe.</p><p class="small"><b>À la place :</b> fais une capture d’écran de ton cahier de textes et de tes notes dans École Directe, et envoie-la juste en dessous. Je lis les devoirs et les notes pour toi.</p><button class="lnk" id="pnback">← Autres façons de relier</button></div>`;
 const exp=p&&!p.token?'<p class="small warn">Ta connexion a expiré : reconnecte-toi.</p>':'';const ic=S.icalUrl?`<p class="small ok">✓ Emploi du temps relié par iCal${S.icalLast?' · mis à jour '+esc(dfr(S.icalLast)):''}</p>`:'';
 return `<div class="card pnw">${exp}${ic}<h2 class="pnh">Relie ton emploi du temps et tes devoirs</h2><p class="small mu" style="margin-top:-4px">Trois façons. Cogito ne te demande jamais ton mot de passe.</p>
 <button class="pnopt" id="opqr"><b>Pronote · QR code</b><small>Le plus complet : notes, devoirs, emploi du temps. Connexion non officielle, qui peut cesser de marcher si Pronote change.</small></button>
 <button class="pnopt" id="opical"><b>Emploi du temps · lien iCal de Pronote</b><small>Fonction officielle de Pronote. Emploi du temps seulement, si ton établissement l’a activée.</small></button>
 <button class="pnopt" id="opshot"><b>Capture d’écran · Pronote ou École Directe</b><small>Tu envoies une capture de tes devoirs ou de tes notes, je les ajoute.</small></button></div>`}}
function icalBlock(){return `<div class="card pnw"><h2 class="pnh">Lien iCal de Pronote</h2>
 <div class="howto"><p><span>1</span>Ouvre Pronote sur le site (pas l’appli) et va dans <b>Emploi du temps</b>.</p><p><span>2</span>Touche l’icône <b>iCal</b> en haut à droite, puis copie le lien proposé.</p><p><span>3</span>Colle-le ici.</p></div>
 <input type="url" id="icu" placeholder="https://…index-education.net/pronote/ical/…" value="${esc(S.icalUrl||'')}" autocapitalize="none" autocorrect="off">
 <button class="b3d gold" id="icgo">${ICALI.busy?'Lecture…':'Relier mon emploi du temps'}</button>${ICALI.msg?`<p class="small">${esc(ICALI.msg)}</p>`:''}
 <p class="small mu">Pas d’icône iCal ? Ton établissement ne l’a pas activée : utilise le QR code ou une capture d’écran.</p>${S.icalUrl?'<button class="lnk" id="icoff">Retirer le lien iCal</button>':''}<button class="lnk" id="pnback">← Autres façons de relier</button></div>`}
async function icalFetch(url){try{const r=await fetch('/api/ical',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url})});return await r.json()}catch(e){return{ok:false,error:'Pas de connexion internet.'}}}
async function icalSync(silent){if(!S.icalUrl||!window.COGITO_SERVER)return null;const r=await icalFetch(S.icalUrl);if(!r.ok){if(!silent)toastL(r.error||'Lecture impossible',7000);return null}
 const keepPn=S.pronote&&S.pronote.token;if(!keepPn||!(S.edt||[]).length){S.edt=r.edt;}S.icalLast=day();save();return r.n}
{const _pw=pnWire;pnWire=function(redraw){const p=S.pronote;
 if(p&&p.token)return _pw.apply(this,arguments);
 const back=$('pnback');if(back)back.onclick=()=>{PNW.mode='';PNI.svc='';snd('tap');redraw()};
 if(PNW.mode==='qr')return pnWireQR(redraw);
 if(PNI.svc==='ical'){$('icgo').onclick=async()=>{const u=$('icu').value.trim();if(!/^(https|webcal):\/\//i.test(u)){ICALI.msg='Colle le lien complet, il commence par https://';redraw();return}ICALI.busy=true;ICALI.msg='';redraw();
   const r=await icalFetch(u);ICALI.busy=false;if(!r.ok){ICALI.msg=r.error||'Lecture impossible';snd('ko');redraw();return}S.icalUrl=u;S.edt=r.edt;S.icalLast=day();save();snd('win');ICALI.msg=`✓ ${r.n} cours importés pour les 4 prochaines semaines.`;redraw()};
  if($('icoff'))$('icoff').onclick=()=>{S.icalUrl='';S.icalLast='';save();ICALI.msg='Lien retiré.';redraw()};return}
 if(PNI.svc==='ed')return;
 $('opqr').onclick=()=>{PNW.mode='qr';PNW.k=0;snd('tap');redraw()};
 $('opical').onclick=()=>{PNI.svc='ical';snd('tap');redraw()};
 $('opshot').onclick=()=>{const g=$('pg');if(g){g.scrollIntoView({behavior:'smooth',block:'center'});g.classList.add('pulse');setTimeout(()=>g.classList.remove('pulse'),1600)}}}}
/* mise à jour automatique de l'emploi du temps iCal une fois par jour */
setTimeout(()=>{try{if(S&&S.icalUrl&&S.icalLast!==day())icalSync(true)}catch(e){}},6000);
