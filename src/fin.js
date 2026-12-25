/* ===== Après une bonne séance : le dragon félicite et envoie l’élève se reposer ===== */
const BRAVO={
 top:['{d} vient d’assister à une séance de haut niveau. Il est encore sous le choc.','Ton cerveau vient de faire {m} minutes de pompes. Respect.','{m} minutes de vrai travail, {p} % de réussite. Là, c’est du sérieux.','Franchement, même moi je suis fatigué rien qu’à te regarder bosser.','Séance validée. Tes profs ne le savent pas encore, mais ils vont le sentir.','Tu viens de gagner {x} ✦. Je les range dans le coffre, personne n’y touche.'],
 jour:['Maintenant, va prendre l’air. Un foot, un tour dehors, tes potes : tu l’as mérité.','Ferme l’appli et va voir tes potes. Je garde tes fiches au chaud.','Va taper un foot ou faire un tour. Ton cerveau range tout pendant que tu te détends.','Pause méritée. Va jouer, sortir, respirer : je surveille tes révisions.'],
 soir:['Ce soir, un film ou un épisode : tu l’as bien mérité. (Un épisode. Pas toute la saison.)','Va jouer avec tes potes ou regarde un film, tu as fait le job aujourd’hui.','Appelle un pote, lance un film, fais ce que tu veux : tu as assuré.'],
 nuit:['Au lit maintenant. Pendant que tu dors, ton cerveau range tout ce que tu viens d’apprendre.','Il est tard : va dormir. Un cerveau reposé retient mieux, c’est la meilleure révision gratuite.'],
 we:['C’est le week-end : sors, vois tes potes, joue, profite. Tu as fait ta part.'],
 bye:{jour:'À plus tard !',soir:'À demain !',nuit:'Bonne nuit, à demain !',we:'Bon week-end, à plus !'}};
function bravoPop(r,cfg){const h=new Date().getHours(),wd=new Date().getDay(),k=h>=22||h<6?'nuit':h>=19?'soir':(wd===0||wd===6)&&h>=12?'we':'jour';
 const pick=a=>a[Math.floor(Math.random()*a.length)];const m=Math.max(1,Math.round((r.sec||0)/60)),fill=t=>t.replace('{d}',esc(S.rv.n||'Nova')).replace('{m}',m).replace('{p}',Math.round((r.pc||0)*100)).replace('{x}',Math.max(0,(S.xp||0)-(r.xp0||0)));
 const o=overlay(`<div class="box pop bravo"><div class="bravod">${perso(130,{st:stage(S.xp),c:S.rv.c,skin:S.rv.skin,pet:S.rv.pet,mood:pick(['cheer','cool','wink']),cls:'float2'})}</div>
 <h2>Bravo ${esc(S.nom||'')} !</h2><p class="b1">${fill(pick(BRAVO.top))}</p><p class="b2">${fill(pick(BRAVO[k]))}</p><p class="b3">${BRAVO.bye[k]}</p>
 <button class="b3d gold" id="brok">Merci ${esc(S.rv.n||'Nova')}</button><button class="linkb" id="brc" style="display:block;margin:8px auto 0;color:var(--mu)">Je continue encore un peu</button></div>`);
 snd('win');confetti(60);o.querySelector('#brok').onclick=()=>{o.remove();snd('tap');home()};o.querySelector('#brc').onclick=()=>o.remove()}
{const _r=resScreen;resScreen=function(r,cfg){const out=_r.apply(this,arguments);try{
 const good=r&&r.pc>=.6&&((r.tot||(r.det||[]).length||0)>=6||(r.sec||0)>=480);const ok=!S.bravoT||Date.now()-S.bravoT>75*60e3;
 if(good&&ok){S.bravoT=Date.now();save();setTimeout(()=>{if(!document.querySelector('.ov'))bravoPop(r,cfg||{})},1800)}}catch(e){}return out}}
