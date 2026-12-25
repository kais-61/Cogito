/* ===== Trimestres : on ne voit que les notes et moyennes de la période choisie (par défaut celle en cours) ===== */
function schoolYear(){const d=new Date();return d.getMonth()>=7?d.getFullYear():d.getFullYear()-1}
/* dates par défaut si Pronote ne les donne pas (le serveur envoie les vraies dates du lycée) */
function defPeriods(){const y=schoolYear();return[{n:'Trimestre 1',d0:y+'-09-01',d1:y+'-11-30',a:{},g:null},{n:'Trimestre 2',d0:y+'-12-01',d1:(y+1)+'-03-08',a:{},g:null},{n:'Trimestre 3',d0:(y+1)+'-03-09',d1:(y+1)+'-07-14',a:{},g:null}]}
function perList(st){st=st||S;const off=st.pnPeriods||[];const dated=off.filter(p=>p.d0&&p.d1);if(dated.length)return dated.slice().sort((a,b)=>a.d0<b.d0?-1:1);
 const df=defPeriods();if(off.length&&!off.some(o=>df.some(p=>norm(p.n)===norm(o.n))))return off;
 const L=df.map(p=>{const o=off.find(x=>norm(x.n)===norm(p.n));return o?Object.assign({},o,{d0:p.d0,d1:p.d1}):p});
 /* sans les vraies dates : si Pronote n’a encore aucune moyenne pour un trimestre, les notes récentes restent dans le dernier trimestre qui en a */
 let li=-1;L.forEach((p,i)=>{if(p.a&&Object.keys(p.a).length)li=i});const t=day();if(li>=0&&li<L.length-1&&L[li].d1<t){const y=day(Date.now()-864e5);L[li]=Object.assign({},L[li],{d1:y});L[li+1]=Object.assign({},L[li+1],{d0:t})}
 return L}
function curPer(st){const ps=perList(st),t=day();if(!ps.length)return null;if(!ps[0].d0)return ps.find(p=>p.cur)||ps[ps.length-1];
 return ps.find(p=>p.d0<=t&&t<=p.d1)||ps.find(p=>p.d0>t)||ps[ps.length-1]}
function selPer(st){st=st||S;const ps=perList(st),c=curPer(st);if(!c)return null;
 if(st.pnPerMan&&st.pnPerManCur===c.n){const m=ps.find(p=>p.n===st.pnPerMan);if(m)return m}return c}
function inPer(n,p,st){if(!p)return true;if(n.p&&p.n&&norm(n.p)===norm(p.n))return true;if(n.p&&perList(st).some(x=>norm(x.n)===norm(n.p)))return false;return !p.d0||(n.d>=p.d0&&n.d<=p.d1)}
const perShort=n=>{const m=String(n||'').match(/(trimestre|semestre)\s*(\d)/i);return m?(m[2]==='1'?'1er':m[2]+'e')+' '+m[1].toLowerCase():String(n||'')};
/* Pronote : dates des trimestres, période de chaque note, et alerte « nouvelle note » pour les parents */
{const _ap=applyPronote;applyPronote=function(r){const before=new Set((S.notes||[]).map(n=>n.s+'|'+n.d+'|'+n.v));const first=!S.pnNoteInit;const c=_ap.apply(this,arguments);try{
 if(Array.isArray(r.periodes)&&r.periodes.length){S.pnPeriods=r.periodes.map(p=>{const old=(S.pnPeriods||[]).find(x=>x.n===p.nom)||{};const a={};(p.moyennes||[]).forEach(m=>{const s=mapSubj(m.s);if(s&&typeof m.v==='number')a[s]={v:m.v,cl:m.classe}});return{n:p.nom,a:Object.keys(a).length?a:(old.a||{}),g:typeof p.generale==='number'?p.generale:(old.g!=null?old.g:null),cur:!!p.actuelle,d0:p.debut||old.d0||'',d1:p.fin||old.d1||''}})}
 (r.notes||[]).forEach(n=>{if(!n.p)return;const s=mapSubj(n.s);const x=S.notes.find(y=>y.s===s&&y.d===n.d&&Math.abs(y.v-n.v)<.01);if(x)x.p=n.p});
 const fresh=S.notes.filter(n=>n.src==='pronote'&&!before.has(n.s+'|'+n.d+'|'+n.v)&&daysSince(n.d)<=21);
 if(!first&&fresh.length&&typeof pevt==='function')pevt('note',{det:fresh.slice(0,4).map(n=>`${n.s} : ${f1(n.v)}/20`).join(' · ')+(fresh.length>4?` (+${fresh.length-4})`:''),n:fresh.length});
 S.pnNoteInit=1;const p=selPer();if(p)S.pnPerSel=p.n;save()}catch(e){}return c}}
/* pendant l’affichage, S.notes ne contient que les notes de la période choisie (la sauvegarde garde toujours tout) */
let PERSWAP=null;
{const _sv=save;save=function(){if(PERSWAP){const f=S.notes;S.notes=PERSWAP;try{return _sv.apply(this,arguments)}finally{S.notes=f}}return _sv.apply(this,arguments)}}
function withPer(fn){return function(){if(PERSWAP)return fn.apply(this,arguments);const p=selPer();if(!p)return fn.apply(this,arguments);if((S.pnPeriods||[]).some(x=>x.n===p.n))S.pnPerSel=p.n;else S.pnPerSel=null;
 PERSWAP=S.notes;S.notes=PERSWAP.filter(n=>inPer(n,p));try{return fn.apply(this,arguments)}finally{S.notes=PERSWAP;PERSWAP=null}}}
{const _avg=avgOf;avgOf=function(s,upTo){if(PERSWAP&&!upTo){const p=(S.pnPeriods||[]).find(x=>x.n===S.pnPerSel);if(p&&p.a&&p.a[s])return p.a[s].v;if(!S.notes.some(n=>n.s===s))return null}return _avg.apply(this,arguments)}}
{const _gen=genAvg;genAvg=function(upTo){if(PERSWAP&&!upTo){const p=(S.pnPeriods||[]).find(x=>x.n===S.pnPerSel);if(p&&p.g!=null)return p.g}return _gen.apply(this,arguments)}}
mats=withPer(mats);subj=withPer(subj);
{const _pf=withPer(profilo);profilo=function(sec){const r=_pf.apply(this,arguments);try{if((sec||'suivi')==='suivi'){const old=$('pper');if(old)old.remove();const ps=perList(),sp=selPer(),cp=curPer();if(ps.length>1&&sp){
 const n=(S.notes||[]).filter(x=>inPer(x,sp)).length;const d=document.createElement('div');d.id='pper';d.className='pperw';
 d.innerHTML=`<div class="perseg">${ps.map(p=>`<button class="${p.n===sp.n?'on':''}" data-per="${esc(p.n)}">${esc(perShort(p.n))}${cp&&p.n===cp.n?'<small>en cours</small>':''}</button>`).join('')}</div>${n?'':`<p class="pempty">Pas encore de note au ${esc(perShort(sp.n))}. Elles s’afficheront ici dès qu’elles seront sur Pronote.</p>`}`;
 const seg=A.querySelector('.seg');(seg||A.firstChild).after(d);d.querySelectorAll('[data-per]').forEach(b=>b.onclick=()=>{const c=curPer();if(b.dataset.per===c.n){S.pnPerMan=null}else{S.pnPerMan=b.dataset.per;S.pnPerManCur=c.n}save();snd('sel');profilo('suivi')})}}}catch(e){}return r}}
/* données Pronote d’avant la mise à jour (sans dates de trimestre) : on resynchronise une fois pour avoir les vraies dates */
{const _b=boot;boot=function(){const r=_b.apply(this,arguments);try{if(S&&!PAR&&window.COGITO_SERVER&&S.pronote&&S.pronote.token&&S.pronote.src!=='ed'&&!(S.pnPeriods||[]).some(p=>p.d0)&&S.pnDatesTry!==day()){S.pnDatesTry=day();save();setTimeout(()=>pnSync(true).then(()=>{if(TAB==='prof'&&!RUN)profilo('suivi');else if(TAB==='mats'&&!RUN)mats()}),1500)}}catch(e){}return r}}
/* sans les vraies dates du lycée, les notes de début décembre pouvaient tomber dans le 2e trimestre :
   on resynchronise Pronote une fois pour récupérer les dates officielles et la période de chaque note */
{const _b=boot;boot=function(){const r=_b.apply(this,arguments);try{if(S&&!PAR&&window.COGITO_SERVER&&S.pronote&&S.pronote.token&&!(S.pnPeriods||[]).some(p=>p.d0)&&S.pnDatesTry!==day()){S.pnDatesTry=day();save();
 setTimeout(()=>pnSync(true).then(()=>{if(TAB==='prof'&&!RUN&&!document.querySelector('.ov'))profilo('suivi');else if(TAB==='mats'&&!RUN)mats()}),1500)}}catch(e){}return r}}
/* une note sans période connue n’est comptée dans un trimestre que si on connaît les dates officielles,
   sinon on ne la met que dans le trimestre où elle est sûre (pas dans les 15 premiers jours d’un trimestre) */
{const _ip=inPer;inPer=function(n,p,st){const T=st||S;if(p&&!n.p&&!(T.pnPeriods||[]).some(x=>x.d0)){const ps=perList(T);const k=ps.findIndex(x=>x.d0&&n.d>=x.d0&&n.d<=x.d1);if(k<0)return _ip(n,p,st);
 let e=ps[k];if(k>0){const lim=new Date(e.d0+'T12:00');lim.setDate(lim.getDate()+15);if(n.d<lim.toISOString().slice(0,10))e=ps[k-1]}return e.n===p.n}return _ip(n,p,st)}}
/* tous les devoirs pour demain sont faits, et au moins un a été envoyé dans Cogito : on prévient les parents */
{const _sv2=save;save=function(){const r=_sv2.apply(this,arguments);try{if(S&&!PAR&&!PERSWAP&&S.parN){const tm=day(Date.now()+864e5),dv=(S.devoirs||[]).filter(d=>d.d===tm&&!d.ctrl);
 if(dv.length&&dv.every(d=>d.done)&&dv.some(d=>S.devCor&&S.devCor[d.id])&&S.allDoneSent!==tm){S.allDoneSent=tm;_sv2.apply(this,arguments);pevt('alldone',{n:dv.length})}}}catch(e){}return r}}
