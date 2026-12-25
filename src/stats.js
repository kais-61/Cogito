/* ===== Mesure d’audience anonyme + avis =====
   Un identifiant aléatoire par appareil (aucun nom, aucune donnée scolaire), envoyé une fois par jour à l’ouverture,
   plus un compteur de séances. Sert à mesurer l’usage réel (utilisateurs actifs, rétention). Rien en mode démo. */
function anonId(){try{let a=localStorage.getItem('cg_anon');if(!a){a=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now()).replace(/-/g,'');localStorage.setItem('cg_anon',a)}return a}catch(e){return ''}}
async function stSend(o){if(DEMO||!window.COGITO_SERVER||!window.cogitoToken)return;try{const t=await window.cogitoToken();if(!t)return;fetch('/api/stats',{method:'POST',headers:{'Content-Type':'application/json','X-Cogito-Token':t},body:JSON.stringify(Object.assign({id:'x'+anonId()},o)),keepalive:true}).catch(()=>{})}catch(e){}}
function stOpen(){try{const d=day(),k='cg_stday';if(localStorage.getItem(k)===d)return;let f=localStorage.getItem('cg_first');if(!f){f=(S&&(S.t0||S.start))||d;localStorage.setItem('cg_first',f)}
 if(PAR)stSend({e:'open',f,niv:'P',parent:1});else if(S&&S.nom)stSend({e:'open',f,niv:S.niv});else return;localStorage.setItem(k,d)}catch(e){}}
setTimeout(stOpen,4000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(stOpen,1500)});
{const _r=resScreen;resScreen=function(r){const out=_r.apply(this,arguments);try{if(!PAR)stSend({e:'session',q:(r&&r.tot)||0})}catch(e){}return out}}
/* ----- avis ----- */
function avisBox(where,compact){const id='av'+Math.random().toString(36).slice(2,7);let n=0;
 where.insertAdjacentHTML('beforeend',`<div class="card avis" id="${id}"><b>${compact?'Tu aimes Cogito ?':'Ton avis sur Cogito'}</b><small>Ça m’aide à améliorer l’appli. N’écris ni ton nom ni ton lycée.</small>
 <div class="stars" role="radiogroup" aria-label="Note sur 5">${[1,2,3,4,5].map(i=>`<button type="button" data-s="${i}" aria-label="${i} sur 5">★</button>`).join('')}</div>
 <textarea rows="3" maxlength="500" placeholder="Ce qui t’aide, ce qui manque, ce qui bugue…"></textarea>
 <div class="row" style="gap:8px"><button type="button" class="b3d gold av-ok" style="margin:0;flex:1">Envoyer</button>${compact?'<button type="button" class="b3d glassb av-no" style="margin:0">Plus tard</button>':''}</div></div>`);
 const box=document.getElementById(id),st=box.querySelectorAll('[data-s]');
 st.forEach(b=>b.onclick=()=>{n=+b.dataset.s;st.forEach(x=>x.classList.toggle('on',+x.dataset.s<=n))});
 box.querySelector('.av-ok').onclick=()=>{if(!n){toast('Choisis une note de 1 à 5 étoiles');return}stSend({e:'avis',note:n,txt:box.querySelector('textarea').value,niv:PAR?'P':S.niv});try{localStorage.setItem('cg_avis',day())}catch(e){}box.innerHTML='<b>Merci !</b><small>Ton avis est bien envoyé.</small>';if(compact)setTimeout(()=>box.remove(),1800)};
 const no=box.querySelector('.av-no');if(no)no.onclick=()=>{try{localStorage.setItem('cg_avisl',day())}catch(e){}box.remove()};return box}
/* dans Réglages */
{const _pf=profilo;profilo=function(sec){const r=_pf.apply(this,arguments);try{if(sec==='reg'&&!$('avreg')&&!DEMO){const w=document.createElement('div');w.id='avreg';const at=$('spreg')||A.querySelector('.card');(at&&at.parentNode?at.parentNode:A).insertBefore(w,at?at.nextSibling:null);avisBox(w,false)}}catch(e){}return r}}
/* une seule fois sur l’accueil, après 4 jours d’utilisation */
{const _h=home;home=function(){const r=_h.apply(this,arguments);try{if(!DEMO&&!PAR&&S&&!localStorage.getItem('cg_avis')){const later=localStorage.getItem('cg_avisl');const active=Object.values(S.act||{}).filter(v=>v>=120).length;
 if(active>=4&&(!later||(Date.now()-Date.parse(later))>7*864e5)&&!$('avhome')){const w=document.createElement('div');w.id='avhome';const at=$('today')||A.querySelector('.card');(at&&at.parentNode?at.parentNode:A).insertBefore(w,at?at.nextSibling:null);avisBox(w,true)}}}catch(e){}return r}}
