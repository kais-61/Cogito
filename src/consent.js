/* ===== Accord parental pour les moins de 15 ans =====
   En France, un mineur de moins de 15 ans ne peut consentir seul au traitement de ses données par un service en ligne :
   l'accord d'un titulaire de l'autorité parentale est demandé. Cogito le demande avant les fonctions qui envoient des
   données au serveur ou à l'IA (Nova, compte en ligne). Tout le reste (cours, exercices, dragon) marche sans.
   Mesure raisonnable, à faire valider par un juriste. */
const BY_NOW=()=>new Date().getFullYear();
const ageOf=()=>S&&S.by?BY_NOW()-S.by:null;               // âge atteint dans l'année (approximation prudente)
const isMinor15=()=>{const a=ageOf();return a!==null&&a<15};
const needConsent=()=>!PAR&&!!S&&isMinor15()&&!(S.pc&&S.pc.ok);
function askBirth(){return new Promise(res=>{const y=BY_NOW(),opts=[];for(let k=y-9;k>=y-20;k--)opts.push(k);
 const o=overlay(`<div class="box pop"><p style="font-size:19px"><b>Ton année de naissance</b></p><p class="small mu">Elle sert seulement à savoir si l’accord d’un parent est nécessaire. Elle reste sur ton téléphone.</p>
 <div class="row wrap" style="justify-content:center;gap:6px;margin:10px 0">${opts.map(k=>`<button class="chip" data-by="${k}">${k}</button>`).join('')}</div><button class="b3d white" id="byno">Plus tard</button></div>`);
 o.querySelectorAll('[data-by]').forEach(b=>b.onclick=()=>{S.by=+b.dataset.by;save();o.remove();res(true)});$('byno').onclick=()=>{o.remove();res(false)}})}
function consentScreen(why){return new Promise(res=>{const o=overlay(`<div class="box pop" style="text-align:left"><p style="font-size:19px"><b>Un parent doit donner son accord</b></p>
 <p class="small">Tu as moins de 15 ans : pour ${esc(why||'utiliser Nova et la sauvegarde en ligne')}, la loi demande l’accord d’un parent. Montre-lui cet écran.</p>
 <div class="card" style="margin:10px 0"><p class="small"><b>Pour le parent :</b> Cogito est une appli de révision. Avec votre accord, votre enfant peut utiliser Nova, une intelligence artificielle (Anthropic) qui reçoit ses questions et ses exercices, sans son nom, et sauvegarder sa progression sur nos serveurs. Vous pouvez retirer cet accord à tout moment dans Réglages. <a href="/confidentialite.html" target="_blank" rel="noopener">Ce qui est collecté</a>.</p>
 <label class="accc"><input type="checkbox" id="pcok"> <span>Je suis son parent (ou son responsable légal) et j’autorise mon enfant à utiliser ces fonctions.</span></label></div>
 <button class="b3d gold" id="pcgo">Valider l’accord</button><button class="b3d white" id="pcno">Pas maintenant</button></div>`);
 $('pcgo').onclick=()=>{if(!$('pcok').checked){toast('Le parent doit cocher la case');return}S.pc={ok:true,d:day()};save();o.remove();snd('ok');res(true)};$('pcno').onclick=()=>{o.remove();res(false)}})}
let CONSENT_ASKED=0;
async function consentGate(why){if(PAR||!S)return true;if(!S.by){if(Date.now()-CONSENT_ASKED<60000)return false;CONSENT_ASKED=Date.now();if(!(await askBirth()))return false}
 if(!needConsent())return true;if(Date.now()-CONSENT_ASKED<5000&&!S.pc)return false;CONSENT_ASKED=Date.now();return consentScreen(why)}
/* l'IA ne part qu'avec l'accord (moins de 15 ans) */
{const _j=aiJson;aiJson=async function(){if(!(await consentGate('utiliser Nova')))return null;return _j.apply(this,arguments)}}
{const _i=aiImg;aiImg=async function(){if(!(await consentGate('utiliser Nova')))return null;return _i.apply(this,arguments)}}
/* Réglages : voir et retirer l'accord */
{const _pf=profilo;profilo=function(sec){const r=_pf.apply(this,arguments);try{if(sec==='reg'&&!$('pcreg')&&S&&S.by){const w=document.createElement('div');w.id='pcreg';w.className='card';
 w.innerHTML=`<b>Âge et accord parental</b><p class="small mu">Né(e) en ${S.by}.${isMinor15()?(S.pc&&S.pc.ok?` Accord parental donné le ${esc(dfr(S.pc.d))}.`:' Accord parental pas encore donné : Nova et la sauvegarde en ligne sont désactivées.'):''}</p><div class="row" style="gap:8px">${isMinor15()?(S.pc&&S.pc.ok?'<button class="b3d white sm" id="pcoff">Retirer l’accord</button>':'<button class="b3d gold sm" id="pcon">Donner l’accord</button>'):''}<button class="b3d white sm" id="bych">Changer l’année</button></div>`;
 const at=$('avreg')||$('spreg');(at&&at.parentNode?at.parentNode:A).insertBefore(w,at?at.nextSibling:null);
 if($('pcoff'))$('pcoff').onclick=()=>{S.pc=null;save();profilo('reg')};if($('pcon'))$('pcon').onclick=async()=>{await consentScreen();profilo('reg')};$('bych').onclick=async()=>{await askBirth();profilo('reg')}}}catch(e){}return r}}
