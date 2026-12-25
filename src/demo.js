/* ===== Mode démo : cogito…/app.html?demo (ou ?demo=6, ?demo=1…) =====
   Ouvre un profil d’élève fictif déjà rempli, sans toucher aux vraies données : elles sont mises de côté et
   restaurées quand on quitte la démo. Rien n’est envoyé au serveur (pas de compte, pas de Pronote, pas de ligue). */
let DEMO=false;
function demoState(niv){niv=NIV[niv]?String(niv):'3';
 let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
 const D=n=>day(Date.now()+n*864e5);
 const prof={6:['Inès',['Français','Maths','Histoire-géo','Sciences et technologie','Anglais','EMC']],5:['Yanis',['Français','Maths','Histoire-géo','SVT','Physique-chimie','Anglais','Espagnol']],4:['Sofia',['Français','Maths','Histoire-géo','SVT','Physique-chimie','Anglais']],3:['Léa',['Français','Maths','Histoire-géo','SVT','Physique-chimie','Anglais','EMC']],2:['Adam',['Français','Maths','Histoire-géo','SES','Physique-chimie','SVT','Anglais']],1:['Lina',['Français','Histoire-géo','Anglais','SES','HGGSP','Maths','Enseignement scientifique']],T:['Lucas',['Philosophie','Histoire-géo','Anglais','SES','HGGSP','Enseignement scientifique']]}[niv];
 const S0=newState({nom:prof[0],niv,mats:prof[1].filter(m=>allForLevel(niv).includes(m)),tourDone:true,tuto2:1,pasAsk:1,instHide:1,lockSkip:1,demo:1,pet:'d',rv:{n:'Pyro',c:2},xp:2650,pass:['Football','Musique'],t0:D(-95),start:D(-95)});
 S0.whereOk={};S0.mats.forEach(m=>{S0.whereOk[m]=1;S0.moy[m]={}});
 /* activité : 9 jours d’affilée, un peu plus avant */
 for(let i=0;i<70;i++){if(i<23||rnd()<.6){const s=600+Math.round(rnd()*1800);S0.act[D(-i)]=s;S0.xpd[D(-i)]=15+Math.round(s/50)}}
 /* séances déjà faites : séances guidées, cartes, tests */
 S0.hist=[];S0.tests=[];const modes=['guidee','cartes','test','guidee','cartes'];for(let i=0;i<46;i++){const m=prof[1][i%prof[1].length],n=8+Math.round(rnd()*8),ok=Math.round(n*(.55+rnd()*.4)),ago=Math.round(i*1.4),md=modes[i%modes.length];S0.hist.push({d:D(-ago),t:Date.now()-ago*864e5,s:m,m:md,n,ok,xp:ok*3,sec:420+Math.round(rnd()*900),x:0,val:ok/n>=.6,ref:''});if(md==='test')S0.tests.push({d:D(-ago),s:m,ref:'',est:Math.round((ok/n)*20*2)/2,lo:0,hi:20,v:ok/n,n})}
 /* notes réparties sur le 1er et le 2e trimestre */
 let id=1;const base={};S0.mats.forEach(m=>base[m]=10+Math.round(rnd()*7));
 S0.pnPeriods=[{n:'Trimestre 1',d0:D(-115),d1:D(-25),a:{},g:null},{n:'Trimestre 2',d0:D(-24),d1:D(70),a:{},g:null},{n:'Trimestre 3',d0:D(71),d1:D(170),a:{},g:null}];
 S0.mats.forEach(m=>{const ag=[30+Math.round(rnd()*30),62+Math.round(rnd()*35),3+Math.round(rnd()*17)];if(rnd()<.5)ag.push(8+Math.round(rnd()*12));ag.forEach(ago=>{const v=Math.max(4,Math.min(20,Math.round((base[m]+(rnd()*6-3)+(ago<25?1:0))*2)/2));S0.notes.push({id:id++,s:m,v,c:rnd()<.3?2:1,t:rnd()<.5?'Contrôle':'Interrogation',d:D(-ago),src:'eleve'})})});
 /* devoirs et contrôles à venir */
 const m0=S0.mats;S0.devoirs=[{id:101,s:m0[1]||m0[0],d:D(1),t:'Exercices 4 et 5 page 62',ctrl:false,done:false},{id:102,s:m0[0],d:D(2),t:'Apprendre la leçon et les définitions',ctrl:false,done:true},{id:103,s:m0[2]||m0[0],d:D(3),t:'Contrôle sur le chapitre en cours',ctrl:true,done:false},{id:104,s:m0[3]||m0[0],d:D(5),t:'Fiche de révision à préparer',ctrl:false,done:false}];
 /* chapitres déjà vus en classe */
 const prevS=S;S=S0;try{S0.mats.forEach(m=>{const cs=(typeof allChaps==='function'?allChaps(m):[]).map(c=>c.t||c[0]).filter(Boolean);const n=Math.min(cs.length,4+Math.round(rnd()*3));cs.slice(0,n).forEach((t,i)=>{S0.chap[ckey(m,t)]={vu:true,ec:i===n-1,src:'moi',d0:D(-60+i*9)}})})}finally{S=prevS}
 return S0}
(function(){let q=null;try{q=new URLSearchParams(location.search)}catch(e){}
 const on=q&&q.has('demo');
 try{if(on){if(localStorage.getItem('cg_demo')!=='1'){localStorage.setItem(KEY+'_real',localStorage.getItem(KEY)||'');localStorage.setItem(PARK+'_real',localStorage.getItem(PARK)||'')}
   localStorage.setItem('cg_demo','1');S=demoState(q.get('demo')||'3');save();PAR=null;localStorage.removeItem(PARK);
   DEMO=true;}
  /* démo éphémère : ouverte sans « ?demo », l’appli remet automatiquement les vraies données */
  else if(localStorage.getItem('cg_demo')==='1'){const r=localStorage.getItem(KEY+'_real'),p=localStorage.getItem(PARK+'_real');r?localStorage.setItem(KEY,r):localStorage.removeItem(KEY);p?localStorage.setItem(PARK,p):localStorage.removeItem(PARK);['cg_demo',KEY+'_real',PARK+'_real'].forEach(k=>localStorage.removeItem(k));try{S=r?JSON.parse(r):null}catch(e){S=null}try{PAR=p?JSON.parse(p):null}catch(e){PAR=null}}}catch(e){}})();
function demoQuit(){try{const r=localStorage.getItem(KEY+'_real'),p=localStorage.getItem(PARK+'_real');r?localStorage.setItem(KEY,r):localStorage.removeItem(KEY);p?localStorage.setItem(PARK,p):localStorage.removeItem(PARK);['cg_demo',KEY+'_real',PARK+'_real'].forEach(k=>localStorage.removeItem(k))}catch(e){}location.href=location.pathname}
function demoBar(){if(!DEMO||document.getElementById('demobar'))return;const b=document.createElement('div');b.id='demobar';b.innerHTML=`<span>Démo · rien n’est enregistré</span><button type="button" id="demoq">Quitter</button>`;document.body.appendChild(b);document.getElementById('demoq').onclick=()=>{demoQuit()}}
if(DEMO){const st=document.createElement('style');st.textContent='#demobar{position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 84px);z-index:9999;display:flex;align-items:center;gap:8px;background:#1E1446;color:#fff;font:600 12px/1 system-ui,sans-serif;padding:6px 6px 6px 12px;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.25)}#demobar button{background:#fff;color:#1E1446;border:0;border-radius:999px;padding:6px 10px;font:700 12px/1 system-ui,sans-serif}';document.head.appendChild(st);setTimeout(demoBar,300);
 /* pas d’appels serveur liés au compte en démo */
 if(typeof lgCall==='function'){const _l=lgCall;lgCall=async function(){return {ok:false,demo:true}}}}
