/* ===== Socle : état, outils, sons, personnage, IA, activité ===== */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='reviseo1';
let S=null;try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.v===1)S=j}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
const pad=n=>String(n).padStart(2,'0');
const day=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const dfr=d=>{const [y,m,j]=d.split('-');return j+'/'+m};
const fdate=d=>!d?'':/^\d{4}-/.test(d)?dfr(d):d;
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const col=s=>COL[s]||'#6C4BFF';
const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return 'k'+(h>>>0).toString(36)};
const fmtMin=s=>{const m=Math.round(s/60);return m>=60?Math.floor(m/60)+' h '+pad(m%60):m+' min'};
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const daysSince=d=>Math.floor((new Date(day()+'T12:00:00')-new Date(d+'T12:00:00'))/864e5);
const f1=x=>(Math.round(x*10)/10).toString().replace('.',',');
function newState(o){return Object.assign({v:1,nom:'',niv:'T',mats:[],moy:{},notes:[],chs:{},rv:{n:'Nova',c:0},xp:0,xpd:{},act:{},sor:[],hist:[],fautes:[],cards:{},cours:[],chap:{},cust:{},gen:{},snd:true,ia:true,start:day(),dayinfo:{d:'',n:0},tests:[],surp:null,good:0,pin:null,pinlog:[],done:{},sv:{fix:0,redac:0},fiches:{},devoirs:[]},o||{})}
/* ----- le compagnon : une lumière qui évolue ----- */
const STG=[[0,'Étincelle'],[100,'Flamme'],[300,'Étoile'],[700,'Comète'],[1500,'Soleil'],[3000,'Supernova']];
const stage=xp=>{let k=0;STG.forEach((s,i)=>{if(xp>=s[0])k=i});return k};
const nextStage=xp=>STG[stage(xp)+1]||null;
const PAL=[['Aurore','#FFE08A','#FF8A3D',0],['Lagon','#A5F3FC','#3B82F6',0],['Menthe','#BBF7D0','#10B981',0],['Rose','#FBCFE8','#EC4899',0],['Améthyste','#E9D5FF','#8B5CF6',300],['Braise','#FED7AA','#EF4444',700],['Or','#FEF9C3','#EAB308',1500],['Cosmos','#C7D2FE','#4338CA',3000]];
let UID=0;
function perso(size,o={}){const R=(S&&S.rv)||{c:0,n:'Nova'},ci=(o.c??R.c??0)%PAL.length,[,c1,c2]=PAL[ci],st=Math.min(5,o.st??stage(S?S.xp:0)),m=o.mood||'happy',id='o'+(++UID),dk='#1E1446';
 let cx=60,cy=62,k=1,body='';
 const grad=`<defs><radialGradient id="${id}b" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient><radialGradient id="${id}h"><stop offset="0" stop-color="${c2}" stop-opacity=".55"/><stop offset=".6" stop-color="${c1}" stop-opacity=".18"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient><linearGradient id="${id}t" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}" stop-opacity=".9"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></linearGradient></defs>`;
 const F=`fill="url(#${id}b)"`;
 if(st===0){cy=64;k=.8;body=`<path class="spin" d="M60 22L66 58 100 64 66 70 60 104 54 70 20 64 54 58Z" fill="${c1}" opacity=".85"/><circle cx="60" cy="64" r="20" ${F}/>`}
 else if(st===1){cy=72;body=`<path class="flick" d="M60 12C72 32 90 46 90 70a30 30 0 0 1-60 0C30 52 44 44 48 28c4 10 8 14 12 16C61 34 60 22 60 12Z" ${F}/>`}
 else if(st===2){cy=64;const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?19:42;p.push((60+r*Math.cos(a)).toFixed(1)+' '+(64+r*Math.sin(a)).toFixed(1))}body=`<path d="M${p.join('L')}Z" ${F} stroke="${c2}" stroke-width="9" stroke-linejoin="round" paint-order="stroke"/>`}
 else if(st===3){cx=68;cy=54;body=`<path class="tail" d="M50 66Q24 92 4 116Q22 96 30 82Q14 96 2 100Q30 78 48 44Z" fill="url(#${id}t)"/><circle cx="68" cy="54" r="28" ${F}/>`}
 else if(st===4){cy=60;let rays='';for(let i=0;i<12;i++)rays+=`<rect x="57" y="8" width="6" height="16" rx="3" fill="${c2}" transform="rotate(${i*30} 60 60)"/>`;body=`<g class="spin2">${rays}</g><circle cx="60" cy="60" r="32" ${F}/>`;k=1.05}
 else{cy=60;k=1.1;body=`<ellipse cx="60" cy="60" rx="56" ry="15" fill="none" stroke="${c1}" stroke-width="3" opacity=".7" transform="rotate(-18 60 60)"/><circle cx="60" cy="60" r="33" ${F}/><path d="M24 60a36 12 -18 0 0 72 -0" fill="none" stroke="${c1}" stroke-width="3.5" transform="rotate(-18 60 60)"/><g class="orbit"><circle cx="112" cy="44" r="4" fill="#fff"/><circle cx="10" cy="78" r="3" fill="${c1}"/></g>`}
 let x=`<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="rv ${o.cls||''}" role="img" aria-label="${esc(R.n||'Nova')}">${grad}<circle class="halo" cx="${cx}" cy="${cy}" r="${st===0?40:56}" fill="url(#${id}h)"/>${body}`;
 const ex=8.5*k,ey=cy-3*k,ew=5.4*k,eh=(m==='sad'?6:10)*k;
 x+=`<g class="eyes"><g class="pp"><rect x="${cx-ex-ew/2}" y="${ey-eh/2}" width="${ew}" height="${eh}" rx="${ew/2}" fill="${dk}"/><rect x="${cx+ex-ew/2}" y="${ey-eh/2}" width="${ew}" height="${eh}" rx="${ew/2}" fill="${dk}"/><circle cx="${cx-ex+1}" cy="${ey-eh/4}" r="${1.3*k}" fill="#fff"/><circle cx="${cx+ex+1}" cy="${ey-eh/4}" r="${1.3*k}" fill="#fff"/></g></g>`;
 x+=`<ellipse cx="${cx-15*k}" cy="${cy+5*k}" rx="${4*k}" ry="${2.4*k}" fill="#FF6B9A" opacity=".45"/><ellipse cx="${cx+15*k}" cy="${cy+5*k}" rx="${4*k}" ry="${2.4*k}" fill="#FF6B9A" opacity=".45"/>`;
 if(m==='sad')x+=`<path d="M${cx-5*k} ${cy+11*k}Q${cx} ${cy+6*k} ${cx+5*k} ${cy+11*k}" stroke="${dk}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
 else if(m==='wow')x+=`<ellipse cx="${cx}" cy="${cy+9*k}" rx="${3*k}" ry="${4*k}" fill="${dk}"/>`;
 else if(m==='cheer')x+=`<path d="M${cx-6*k} ${cy+5*k}Q${cx} ${cy+15*k} ${cx+6*k} ${cy+5*k}Z" fill="${dk}"/>`;
 else x+=`<path d="M${cx-5*k} ${cy+6*k}Q${cx} ${cy+11*k} ${cx+5*k} ${cy+6*k}" stroke="${dk}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
 if(st>=2)x+=`<path class="spk" d="M102 22l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM16 30l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff"/>`;
 return x+'</svg>'}
function birthDot(size){return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" aria-hidden="true"><circle class="halo" cx="60" cy="60" r="30" fill="#fff" opacity=".25"/><circle cx="60" cy="60" r="6" fill="#fff"/></svg>`}
/* yeux qui suivent le doigt */
let eyeRaf=0,lastPtr=0;const lookAt=(nx,ny)=>document.querySelectorAll('.rv .pp').forEach(p=>{p.style.transform=`translate(${(nx*2.4).toFixed(1)}px,${(ny*2.2).toFixed(1)}px)`});
addEventListener('pointermove',e=>{lastPtr=Date.now();if(eyeRaf)return;eyeRaf=requestAnimationFrame(()=>{eyeRaf=0;lookAt((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.5)*2)})},{passive:true});
setInterval(()=>{if(Date.now()-lastPtr>3500)lookAt(Math.random()*2-1,Math.random()*1.4-.7)},2400);
/* ----- sons (façon jeu) ----- */
let AC=null;
function ac(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function tone(f,t0,d,o={}){const a=ac();if(!a)return;try{const os=a.createOscillator(),g=a.createGain(),fl=a.createBiquadFilter(),T=a.currentTime+t0;os.type=o.type||'triangle';os.frequency.setValueAtTime(f,T);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,T+d);fl.type='lowpass';fl.frequency.value=o.lp||6000;const G=o.g??.16;g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(G,T+(o.att||.012));g.gain.exponentialRampToValueAtTime(.0001,T+d);os.connect(fl);fl.connect(g);g.connect(OUT(a));os.start(T);os.stop(T+d+.05)}catch(e){}}
/* Bruitages façon jeu : sons synthétisés, plus forts et plus nets. Sur iPhone, on les fait passer même en mode silencieux. */
try{if(navigator.audioSession)navigator.audioSession.type='transient'}catch(e){}
['touchend','pointerup','keydown'].forEach(ev=>document.addEventListener(ev,()=>{const a=ac();if(a&&a.state!=='running')a.resume()},{passive:true}));
let MASTER=null;function OUT(a){if(MASTER)return MASTER;try{const c=a.createDynamicsCompressor();c.threshold.value=-20;c.knee.value=12;c.ratio.value=5;c.attack.value=.002;c.release.value=.2;const g=a.createGain();g.gain.value=1.7;c.connect(g);g.connect(a.destination);MASTER=c}catch(e){MASTER=a.destination}return MASTER}
function bell(f,t,d,g){tone(f,t,d,{type:'sine',g});tone(f*2,t,d*.6,{type:'sine',g:g*.25})}
function brass(f,t,d,g){tone(f,t,d,{type:'sawtooth',g,lp:2400,att:.025});tone(f*1.006,t,d,{type:'sawtooth',g:g*.55,lp:1900,att:.03});tone(f/2,t,d,{type:'triangle',g:g*.5,lp:900,att:.03})}
function noise(t0,d,o={}){const a=ac();if(!a)return;try{const n=Math.floor(a.sampleRate*d),b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;const src=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),T=a.currentTime+t0;src.buffer=b;fl.type='bandpass';fl.Q.value=o.q||1.2;fl.frequency.setValueAtTime(o.f0||400,T);fl.frequency.exponentialRampToValueAtTime(o.f1||3000,T+d);g.gain.setValueAtTime(.0001,T);g.gain.exponentialRampToValueAtTime(o.g||.2,T+d*.3);g.gain.exponentialRampToValueAtTime(.0001,T+d);src.connect(fl);fl.connect(g);g.connect(OUT(a));src.start(T);src.stop(T+d+.05)}catch(e){}}
/* Sons façon jeu : « ding-ding » quand c'est juste, « wah-wah » quand c'est faux, pièces, fanfare de victoire */
/* trombone de dessin animé : note qui glisse avec un vibrato */
function wah(f0,f1,t,d,g){const a=ac();if(!a)return;try{const T=a.currentTime+t,os=a.createOscillator(),lfo=a.createOscillator(),lg=a.createGain(),fl=a.createBiquadFilter(),gn=a.createGain();os.type='sawtooth';os.frequency.setValueAtTime(f0,T);os.frequency.linearRampToValueAtTime(f1,T+d);lfo.frequency.value=7;lg.gain.value=f0*.035;lfo.connect(lg);lg.connect(os.frequency);fl.type='lowpass';fl.frequency.setValueAtTime(1400,T);fl.frequency.linearRampToValueAtTime(500,T+d);fl.Q.value=6;gn.gain.setValueAtTime(.0001,T);gn.gain.exponentialRampToValueAtTime(g,T+.04);gn.gain.setValueAtTime(g,T+d*.75);gn.gain.exponentialRampToValueAtTime(.0001,T+d);os.connect(fl);fl.connect(gn);gn.connect(OUT(a));os.start(T);lfo.start(T);os.stop(T+d+.05);lfo.stop(T+d+.05)}catch(e){}}
/* Seulement les sons qui comptent : bonne réponse, mauvaise réponse, et de rares moments forts */
function snd(k,n){if(!S||S.snd===false)return;const up=Math.pow(2,Math.min(n||0,7)/12);
 if(k==='ok'){tone(523*up,0,.12,{type:'sine',g:.22,to:1046*up});tone(1046*up,.11,.09,{type:'square',g:.1,lp:5000});tone(1568*up,.19,.3,{type:'square',g:.11,lp:5000});bell(3136*up,.19,.3,.06)}
 else if(k==='ko'){wah(311,294,0,.28,.16);wah(294,277,.3,.28,.16);wah(277,196,.6,.7,.18);try{navigator.vibrate&&navigator.vibrate([60,40,90])}catch(e){}}
 else if(k==='combo'){[1047,1319,1568,2093].forEach((f,i)=>tone(f*up,i*.06,.1,{type:'square',g:.09,lp:5500}));noise(.04,.4,{f0:2500,f1:9000,g:.07})}
 else if(k==='win'){brass(392,0,.11,.11);brass(392,.13,.11,.11);brass(392,.26,.11,.11);brass(523,.39,.8,.13);[659,784,1047].forEach(f=>brass(f,.39,.8,.06));noise(.39,.7,{f0:3000,f1:10000,g:.06})}
 else if(k==='evo'){noise(0,1.3,{f0:200,f1:7000,g:.13});[784,988,1175,1568,2093].forEach((f,i)=>bell(f,1.3+i*.08,.6,.17));brass(523,1.75,.9,.08)}
 else if(k==='tab'){tone(620,0,.07,{type:'sine',g:.07,to:930});tone(1240,.035,.05,{type:'sine',g:.025})}
 /* les autres petits bruits (boutons…) restent coupés */}
/* ----- IA (aucune clé dans la page) ----- */
let AIERR=false;
const wait=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
async function sampler(){try{return await window.claude.use('sample')}catch(e){return null}}
async function aiJson(p,ms=70000){if(S&&S.ia===false)return null;const sm=await sampler();if(!sm){AIERR=true;return null}try{const r=await wait(sm.json(p),ms);AIERR=false;return r}catch(e){AIERR=true;return null}}
async function aiImg(p,blobs,ms=90000){if(S&&S.ia===false)return null;const sm=await sampler();if(!sm)return null;try{const r=await wait(sm(p,{images:blobs}),ms);return ((r&&r.text)||'').trim()}catch(e){return null}}
async function aiCan(){if(S&&S.ia===false)return false;return !!(await sampler())}
async function imgCan(){if(S&&S.ia===false)return false;const sm=await sampler();try{return !!(sm&&sm.limits&&(await sm.limits()).images)}catch(e){return false}}
const shrink=f=>new Promise((res,rej)=>{const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error('x')),'image/jpeg',.85)};im.onerror=()=>rej(new Error('x'));im.src=u});
async function aiImgJson(p,fs){const bl=await Promise.all(fs.slice(0,4).map(shrink));const t=await aiImg(p,bl,120000);const m=t&&t.match(/\{[\s\S]*\}/);if(!m)return null;try{return JSON.parse(m[0])}catch(e){return null}}
/* contexte envoyé à l’IA : niveau et filière seulement, jamais le prénom */
const CTX=()=>`Élève de ${NIV[S.niv]||'lycée'}${S.voie==='t'&&S.serie?', série '+S.serie:S.voie==='p'?', voie professionnelle':''}.`;
const SYS='Tu es le coach de révision de l’application Cogito, bienveillant, pour un élève mineur français. Réponds toujours en français (sauf l’anglais demandé), de façon claire, courte et encourageante, sans jamais te moquer. Ne donne aucune information personnelle. Réponds UNIQUEMENT avec du JSON valide quand on te le demande.\n';
/* ----- fichiers : photo, galerie ou fichier texte ----- */
function pickFiles(cap,accept){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.accept=accept||'image/*';if(cap)i.setAttribute('capture','environment');i.style.display='none';i.onchange=()=>{res([...i.files]);setTimeout(()=>i.remove(),1000)};i.oncancel=()=>{res([]);i.remove()};document.body.appendChild(i);i.click()})}
async function readDocs(fs,prompt){const out=[];for(const f of fs.filter(f=>!f.type.startsWith('image/'))){if(/text|markdown/.test(f.type)||/\.(txt|md)$/i.test(f.name))out.push(await f.text())}
 const im=fs.filter(f=>f.type.startsWith('image/'));if(im.length){const bl=await Promise.all(im.slice(0,4).map(shrink));const t=await aiImg(prompt,bl);if(t)out.push(t)}return out.join('\n\n').trim()}
const hasPdf=fs=>fs.some(f=>/pdf/i.test(f.type+f.name));
/* ----- activité, flamme, XP, sorties ----- */
let RUN=null,lastTouch=Date.now();
['pointerdown','keydown','touchstart','scroll'].forEach(e=>addEventListener(e,()=>{lastTouch=Date.now()},{passive:true,capture:true}));
setInterval(()=>{if(!S||!RUN)return;if(document.visibilityState==='visible'&&Date.now()-lastTouch<30000){const d=day();S.act[d]=(S.act[d]||0)+1;RUN.sec=(RUN.sec||0)+1;if(RUN.sec%10===0)save()}},1000);
const actToday=()=>S.act[day()]||0;
function streak(){let n=0,t=Date.now();if((S.act[day(t)]||0)<300)t-=864e5;while((S.act[day(t)]||0)>=300){n++;t-=864e5}return n}
function xpAdd(n){const b=S.xp;S.xp=Math.max(0,S.xp+n);const g=S.xp-b;if(g>0){const d=day();S.xpd[d]=(S.xpd[d]||0)+g}save();return g}
const xpWeek=()=>{let s=0;for(let i=0;i<7;i++)s+=S.xpd[day(Date.now()-i*864e5)]||0;return s};
const boostOn=()=>S.dayinfo.d===day()&&S.dayinfo.n<=2;
function startSeries(){const d=day();if(S.dayinfo.d!==d)S.dayinfo={d,n:0};S.dayinfo.n++;save()}
/* sortie détectée dès que Cogito passe en arrière-plan (sauf appareil photo / galerie ouverts par Cogito) */
function sortieOut(){if(!RUN||RUN.out||(RUN.skip&&Date.now()<RUN.skip))return;RUN.out=Date.now();RUN.x=(RUN.x||0)+1;const p=Math.min(S.xp,10);S.xp-=p;RUN.pen=(RUN.pen||0)+p;RUN.lastP=p;S.sor.push({t:Date.now(),d:0,p,m:RUN.mode});S.sor=S.sor.slice(-200);save()}
function sortieBack(){if(!RUN||!RUN.out)return;const dur=Date.now()-RUN.out;RUN.out=0;const l=S.sor[S.sor.length-1];if(l)l.d=Math.round(dur/1000);save();wakeOn();alerteSortie(dur,RUN.lastP||0)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')sortieOut();else sortieBack()});
window.addEventListener('pagehide',sortieOut);
/* l'écran reste allumé pendant une séance : pas de mise en veille comptée comme une sortie */
let WAKE=null;async function wakeOn(){try{if(RUN&&'wakeLock' in navigator&&(!WAKE||WAKE.released))WAKE=await navigator.wakeLock.request('screen')}catch(e){}}
function wakeOff(){try{WAKE&&WAKE.release()}catch(e){}WAKE=null}
function alerteSortie(dur,p){snd('ko');const n=RUN?RUN.x:1;const o=overlay(`<div class="box pop">${perso(110,{mood:'sad'})}<h2>Reviens vite…</h2><p>Tu as quitté l’appli pendant ta séance${dur>=1000?` (${Math.round(dur/1000)} s)`:''} : <b>−${p} ✦</b></p><p class="mu small">${n>=3?'3 sorties : séance non validée dans l’espace parents.':'Au bout de 3 sorties, la séance n’est plus validée dans l’espace parents.'}</p><button class="b3d blue" id="alok">Je reviens</button></div>`);$('alok').onclick=()=>{o.remove();lastTouch=Date.now()}}
document.addEventListener('paste',e=>{if(RUN&&e.target&&e.target.matches&&e.target.matches('textarea,input[type=text]')){e.preventDefault();toast('Pas de copier-coller pendant une séance')}},true);
document.addEventListener('copy',e=>{if(RUN)e.preventDefault()},true);
/* ----- petits composants ----- */
function overlay(html,cls=''){const o=document.createElement('div');o.className='ov '+cls;o.setAttribute('role','alertdialog');o.setAttribute('aria-modal','true');o.innerHTML=html;document.body.appendChild(o);const b=o.querySelector('button');b&&b.focus();return o}
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2300)}
function ask(msg,ok='OK',no='Annuler'){return new Promise(res=>{const o=overlay(`<div class="box pop"><p style="white-space:pre-line;font-size:19px">${esc(msg)}</p><button class="b3d blue" id="aok">${esc(ok)}</button><button class="b3d white" id="ano">${esc(no)}</button></div>`);$('aok').onclick=()=>{o.remove();res(true)};$('ano').onclick=()=>{o.remove();res(false)}})}
function confetti(n=36){const w=document.createElement('div');w.className='conf';let h='';const cs=['#FFC800','#58CC02','#1CB0F6','#FF4B4B','#CE82FF','#FF9600'];for(let i=0;i<n;i++)h+=`<i style="left:${Math.random()*100}%;background:${cs[i%6]};animation-delay:${Math.random()*.5}s;animation-duration:${1.5+Math.random()*1.2}s;transform:rotate(${Math.random()*360}deg)"></i>`;w.innerHTML=h;document.body.appendChild(w);setTimeout(()=>w.remove(),3200)}
/* évolution */
function evolve(from,to,done){snd('evo');const o=overlay(`<div class="evo"><p class="evt">${esc(S.rv.n)} se transforme…</p><div class="evs"><div class="eo">${perso(190,{st:from,mood:'wow'})}</div><div class="en">${perso(190,{st:to,mood:'cheer'})}</div><div class="rays"></div></div><div class="evend"><h2>${esc(S.rv.n)} devient <span>${STG[to][1]}</span> !</h2><p>Grâce à tes bonnes réponses.</p><button class="b3d gold" id="evok">Magnifique</button></div></div>`,'dark');
 setTimeout(()=>{o.classList.add('done');confetti(60)},2600);$('evok').onclick=()=>{o.remove();done&&done()}}
const CHAT=['Je brille plus fort à chaque bonne réponse.','On attaque ta mission du jour ?','Je deviens une étoile à 300 points de savoir.','Tes erreurs d’hier ? On les transforme aujourd’hui.','Je révise, donc je réussis.'];
document.addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('svg.rv');if(!r||RUN||r.closest('.ov'))return;r.classList.remove('squish');void r.getBoundingClientRect();r.classList.add('squish');r.addEventListener('animationend',()=>r.classList.remove('squish'),{once:true});snd('sel');toast(CHAT[Math.floor(Math.random()*CHAT.length)])});
