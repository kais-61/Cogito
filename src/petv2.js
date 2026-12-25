/* ===== Le dragon au centre : plus de « Lumière », un nom, une humeur, des notifs à sa voix ; lien de ligue ===== */
{const _m=migrate;migrate=function(){const r=_m.apply(this,arguments);try{if(S&&!S.t0){const ds=Object.keys(S.act||{}).concat(Object.keys(S.xpd||{})).sort();S.t0=ds[0]||day();save()}if(S&&S.rv&&S.rv.pet!=='d'){S.rv.pet='d';save()}setPetStages()}catch(e){}return r}}
/* humeur : il est content quand tu révises, il a faim quand tu l’oublies */
function petMood(){const act=S.act||{};let d=0;const age=S.t0?Math.max(0,Math.round(daysSince(S.t0))):30;for(;d<30;d++){const k=day(Date.now()-d*864e5);if((act[k]||0)>=60||(S.xpd||{})[k])break}d=Math.min(d,age);
 if(d===0)return{k:'happy',t:'Rassasié',s:'Il a bien mangé aujourd’hui (des bonnes réponses, son plat préféré).',c:'#2F9E44'};
 if(d===1)return{k:'happy',t:'Content',s:'Une petite séance aujourd’hui et il reste en pleine forme.',c:'#1C7ED6'};
 if(d<=3)return{k:'happy',t:'Au repos',s:`Il se repose depuis ${d} jours. Une petite séance quand tu veux : il adore apprendre avec toi.`,c:'#7048E8'};
 return{k:'happy',t:'En pause',s:'Il garde tes progrès bien au chaud. Reprends quand tu veux, même 10 minutes.',c:'#7048E8'}}
{const _pc=petCard;petCard=function(){let h=_pc.apply(this,arguments);try{const M=petMood();h=h.replace('<div class="ybar"',`<div class="pmood"><span style="background:${M.c}">${M.t}</span><small>${M.s}</small></div><div class="ybar"`)}catch(e){}return h}}
/* sur l’accueil, le dragon montre son humeur */
{const _h=home;home=function(){const r=_h.apply(this,arguments);try{const M=petMood();if(M.k==='sad'&&!$('pethung')){const h=A.querySelector('.hello')||A.querySelector('h1');if(h){const d=document.createElement('div');d.id='pethung';d.className='card pethung';d.innerHTML=`${perso(58,{mood:'sad'})}<div><b>${esc(S.rv.n)} est prêt quand tu veux</b><small>${esc(M.s)}</small></div>`;h.after(d);d.onclick=()=>{snd('tap');if(typeof startCards==='function')try{return startCards(S.mats[0])}catch(e){}}}}}catch(e){}return r}}
/* les notifications parlent avec la voix du dragon */
{const _np=notifPlan;notifPlan=function(){const out=_np.apply(this,arguments);try{const N=(S.rv&&S.rv.n)||'Ton dragon';return out.map(x=>{let t=x.title||'',b=x.body||'';
 if(/série de (\d+)/.test(t)&&/s’éteindre/.test(t)){const n=t.match(/(\d+)/)[1];t=`${N} : « Notre série de ${n} jours va s’éteindre ! »`;b='Viens réviser 10 minutes avec moi ce soir. Je t’attends.'}
 else if(/Ta flamme/.test(t)){t=`${N} t’attend`;b='10 minutes ce soir, et je grandis encore un peu.'}
 else if(/Garde ta série/.test(t)){t=`${N} : « On continue la série ? »`;b='Je suis en forme grâce à toi. Une petite séance aujourd’hui ?'}
 else if(/Contrôle de (.+) demain/.test(t)){const s=t.match(/Contrôle de (.+) demain/)[1];t=`${N} : « Contrôle de ${s} demain ! »`;b=b.replace(/^Tu es prêt/,'D’après moi, tu es prêt')+' On s’entraîne ensemble ?'}
 else if(/dans 3 jours/.test(t)){t=`${N} : « ${t} »`}
 else if(/devoirs? (de .+ )?pour demain/.test(t)){t=`${N} : « ${t.replace(/^📚 /,'')} »`;b='Montre-moi quand c’est fait, je te donne des ✦.'}
 else if(/lumière s’impatiente/.test(t)){t=`${N} : « On révise un peu ? »`;b='Quand tu veux, une petite séance de 10 minutes. Sans pression.'}
 else if(/On reprend/.test(t)){t=`${N} t’attend tranquillement`;b='Tes progrès sont gardés. Une séance courte quand tu as un moment ?'}
 return Object.assign({},x,{title:t,body:b})})}catch(e){return out}}}
/* ===== Ligue : un vrai lien d’invitation ===== */
(()=>{try{const u=new URL(location.href);const c=(u.searchParams.get('ligue')||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length===6){localStorage.setItem('cogito_lgpend',c);u.searchParams.delete('ligue');history.replaceState(null,'',u.pathname+(u.search||'')+u.hash)}}catch(e){}})();
let LGPEND_BUSY=false;
async function lgPending(){let c=null;try{c=localStorage.getItem('cogito_lgpend')}catch(e){}if(!c||!S||PAR||LGPEND_BUSY)return;LGPEND_BUSY=true;try{localStorage.removeItem('cogito_lgpend')}catch(e){}
 try{if((S.leagues||[]).includes(c)){await openLeague(home);return}
  if((S.leagues||[]).length){if(!(await ask(`Un pote t’invite dans sa ligue (code ${c}). Quitter ta ligue actuelle pour la rejoindre ?`,'Rejoindre')))return;await lgCall({mode:'leave',code:S.leagues[0]});S.leagues=[];LG.boards=null}
  loading('Je te fais entrer dans la ligue…');const r=await lgCall({mode:'join',code:c});
  if(r&&r.ok){LG.err='';LG.boards=[r.board];S.leagues=[r.board.code];save();snd('win');confetti(60);toastL('Tu es dans la ligue !');leagueView(home)}else{toastL((r&&r.error)||'Impossible de rejoindre la ligue.');leagueView(home);const i=$('lgcode');if(i)i.value=c}}
 finally{LGPEND_BUSY=false}}
{const _h=home;home=function(){const r=_h.apply(this,arguments);try{if(localStorage.getItem('cogito_lgpend'))setTimeout(lgPending,400)}catch(e){}return r}}
{const _lv=leagueView;leagueView=function(back){const r=_lv.apply(this,arguments);try{const B=(LG.boards||[])[0];if(B&&$('lginv')){$('lginv').onclick=async()=>{const url=`${location.origin}/app.html?ligue=${B.code}`,text=`Rejoins ma ligue Cogito ! Touche le lien, ou tape le code ${B.code} dans Suivi → Ligue.`;
  try{if(navigator.share){await navigator.share({title:'Ma ligue Cogito',text,url});return}}catch(e){if(e&&e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+'\n'+url);toast('Lien copié : colle-le à ton pote')}catch(e){toastL('Code de ta ligue : '+B.code)}}}
 if(B&&!$('lgjoin2')){const d=document.createElement('div');d.id='lgjoin2';d.className='card';d.innerHTML=`<p class="lab2" style="margin-top:0">Un pote t’a envoyé un code ?</p><div class="row"><input type="text" id="lgcode2" maxlength="6" placeholder="EX : K7PM2Q" autocapitalize="characters" style="flex:1;margin:0;text-transform:uppercase"><button class="b3d blue sm" id="lgj2" style="width:auto;margin:0 0 0 8px">Rejoindre</button></div>`;const q=$('lgq');(q?q.closest('.card')||q:A.lastChild).after(d);
  $('lgj2').onclick=()=>{const c=$('lgcode2').value.trim().toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==6){toast('Le code fait 6 caractères');return}try{localStorage.setItem('cogito_lgpend',c)}catch(e){}lgPending()}}}catch(e){}return r}}
