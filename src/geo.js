/* ===== Onglet Géo : jeu de géographie sur carte ===== */
const AMC5='https://cdnjs.cloudflare.com/ajax/libs/amcharts5/5.25.3/';
let GEOJSON=null,GEOLOAD=null;
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error(src));document.head.appendChild(s)})}
function pickGeo(){const g=window.am5geodata_worldLow||(window.am5geodata&&window.am5geodata.worldLow);return g&&(g.features?g:g.default)}
function loadGeo(){if(GEOJSON)return Promise.resolve(GEOJSON);if(GEOLOAD)return GEOLOAD;GEOLOAD=(async()=>{let g=pickGeo();if(!g){try{await loadScript(AMC5+'geodata/worldLow.js')}catch(e){}g=pickGeo()}if(!g){await loadScript(AMC5+'index.js');await loadScript(AMC5+'geodata/worldLow.js');g=pickGeo()}if(!g||!g.features)throw new Error('geo');GEOJSON=g;return g})();GEOLOAD.catch(()=>{GEOLOAD=null});return GEOLOAD}
/* projection de Mercator */
const PX=lon=>lon*Math.PI/180*100,PY=lat=>{const l=Math.max(-80,Math.min(84,lat))*Math.PI/180;return -Math.log(Math.tan(Math.PI/4+l/2))*100};
function ringPath(r){let d='';r.forEach((p,i)=>{d+=(i?'L':'M')+PX(p[0]).toFixed(1)+' '+PY(p[1]).toFixed(1)});return d+'Z'}
function fixLon(f){const g=f.geometry;if(!g)return f;const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];let big=null,ba=-1;polys.forEach(p=>{const r=p[0];let a=0;for(let i=1;i<r.length;i++)a+=Math.abs(r[i][0]-r[i-1][0])+Math.abs(r[i][1]-r[i-1][1]);if(a>ba){ba=a;big=r}});if(!big)return f;const c=big.reduce((s,q)=>s+q[0],0)/big.length;
 polys.forEach(p=>p.forEach(r=>{const mn=Math.min(...r.map(q=>q[0])),mx=Math.max(...r.map(q=>q[0]));if(mx-mn>180){r.forEach(q=>{if(q[0]<0)q[0]+=360})}else if(c>20&&mx<-150)r.forEach(q=>{q[0]+=360});else if(c<-20&&mn>150)r.forEach(q=>{q[0]-=360})}));return f}
function featPath(f){const g=f.geometry;if(!g)return '';const polys=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];return polys.map(p=>p.map(ringPath).join('')).join('')}
function featBox(f){const g=f.geometry;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;let best=null,ba=-1;polys.forEach(p=>{let a0=1e9,b0=1e9,a1=-1e9,b1=-1e9;p[0].forEach(c=>{const x=PX(c[0]),y=PY(c[1]);a0=Math.min(a0,x);a1=Math.max(a1,x);b0=Math.min(b0,y);b1=Math.max(b1,y)});const ar=(a1-a0)*(b1-b0);if(ar>ba){ba=ar;best=[a0,b0,a1,b1]}x0=Math.min(x0,a0);y0=Math.min(y0,b0);x1=Math.max(x1,a1);y1=Math.max(y1,b1)});return{all:[x0,y0,x1,y1],main:best}}
let GEOPATHS=null;function geoPaths(){if(GEOPATHS)return GEOPATHS;GEOPATHS=GEOJSON.features.map(f=>{const id=(f.id||(f.properties&&f.properties.id)||'').toUpperCase();if(id==='AQ')return null;fixLon(f);return{id,d:featPath(f),box:featBox(f)}}).filter(x=>x&&x.d);return GEOPATHS}
const fmtPop=p=>p>=1?(Math.round(p*10)/10).toString().replace('.',',')+' millions':Math.round(p*1e6).toLocaleString('fr-FR')+' habitants';
const fmtArea=a=>a.toLocaleString('fr-FR')+' km²';
/* ----- menu : catégorie + continents ----- */
const GIC={pays:'<svg viewBox="0 0 24 24" class="gico"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3 3.2 15 0 18M12 3c-3.2 3-3.2 15 0 18"/></svg>',caps:'<svg viewBox="0 0 24 24" class="gico"><path d="M3 9l9-5 9 5M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 20h18"/></svg>',flags:'<svg viewBox="0 0 24 24" class="gico"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',aim:'<svg viewBox="0 0 24 24" class="gico"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg>',err:'<svg viewBox="0 0 24 24" class="gico"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg>'};
const GCAT={pays:[GIC.pays,'Pays'],caps:[GIC.caps,'Capitales'],flags:[GIC.flags,'Drapeaux']};
const FLAGURL=id=>'https://cdn.jsdelivr.net/npm/flag-icons@7/flags/4x3/'+id.toLowerCase()+'.svg';
const flagImg=(id,cls)=>`<img class="${cls||'gflagi'}" src="${FLAGURL(id)}" alt="Drapeau" draggable="false" onerror="this.outerHTML='<span class=&quot;gflx&quot;>${id}</span>'">`;
/* silhouettes des continents dessinées avec la vraie carte */
function geoDefs(){if(document.getElementById('gdefs')||!GEOJSON)return;const d=document.createElementNS('http://www.w3.org/2000/svg','svg');d.id='gdefs';d.setAttribute('width','0');d.setAttribute('height','0');d.style.position='absolute';d.innerHTML='<defs>'+geoPaths().map(p=>`<path id="gp-${p.id}" d="${p.d}"/>`).join('')+'</defs>';document.body.appendChild(d)}
function regSil(r){if(!GEOJSON)return '<svg viewBox="0 0 64 44" class="gsil"><circle cx="32" cy="22" r="16" fill="rgba(255,255,255,.18)"/></svg>';geoDefs();const b=GREG[r].b,x0=PX(b[0]),x1=PX(b[2]),y0=PY(b[3]),y1=PY(b[1]);const on=new Set(gpool([r]).map(c=>c.id));
 return `<svg viewBox="${x0.toFixed(0)} ${y0.toFixed(0)} ${(x1-x0).toFixed(0)} ${(y1-y0).toFixed(0)}" class="gsil" preserveAspectRatio="xMidYMid meet">${geoPaths().map(p=>`<use href="#gp-${p.id}" class="${on.has(p.id)?'on':''}"/>`).join('')}</svg>`}
const GCONT=['EU','AS','AF','AN','OC'];
let GSEL={cat:'pays',regs:['EU']};
const gkey=c=>[c.cat,c.regs.slice().sort().join('+')].join('|');
const gpool=(regs,have)=>Object.values(GEO).filter(c=>regs.some(r=>GREG[r].f(c))&&(!have||have.has(c.id)));
function geoTab(){if(!GEOJSON&&!geoTab.w){geoTab.w=1;loadGeo().then(()=>{if(TAB==='geo'&&!RUN&&!document.querySelector('.geo'))geoTab()}).catch(()=>{})}GSEL.regs=GSEL.regs&&GSEL.regs.length?GSEL.regs:['EU'];const n=gpool(GSEL.regs).length,ne=Object.keys(S.geoErr||{}).length,best=(S.geo||{})[gkey(GSEL)];
 view('geo',`<h1 class="wh">Jeu des pays</h1><p class="wh2">Une carte du monde vierge : trouve chaque pays des continents choisis.</p>
 <div class="seg">${Object.entries(GCAT).map(([k,v])=>`<button data-gc="${k}" class="${GSEL.cat===k?'on':''}">${v[0]} ${v[1]}</button>`).join('')}</div>
 <p class="lab2 wh2" style="margin:6px 0">Choisis un ou plusieurs continents</p>
 <div class="gtiles">${GCONT.concat(['UE']).map(r=>{const on=GSEL.regs.includes(r),b=(S.geo||{})[[GSEL.cat,r].join('|')];return `<button class="gtile ${on?'on':''}" data-gr="${r}"><span class="gi">${regSil(r)}</span><b>${GREG[r].n}</b><small>${gpool([r]).length} pays${b?' · record '+b.p+' %':''}</small>${on?'<span class="gck">✓</span>':''}</button>`}).join('')}<button class="gtile" data-all="1"><span class="gi">${regSil('WO')}</span><b>Tout le monde</b><small>${Object.keys(GEO).length} pays</small></button></div>
 <button class="b3d gold" id="gs" style="margin-top:16px">Commencer · ${n} pays${best?`<small>Ton record : ${best.p} % (${best.s}/${best.n})</small>`:''}</button>
 ${ne?`<button class="b3d glassb" id="ge">${GIC.err} Mes erreurs · ${ne} pays à revoir</button>`:''}`);
 A.querySelectorAll('[data-gc]').forEach(b=>b.onclick=()=>{GSEL.cat=b.dataset.gc;snd('sel');geoTab()});
 A.querySelectorAll('[data-gr]').forEach(b=>b.onclick=()=>{const r=b.dataset.gr;if(r==='UE')GSEL.regs=['UE'];else{GSEL.regs=GSEL.regs.filter(x=>x!=='UE');GSEL.regs=GSEL.regs.includes(r)?GSEL.regs.filter(x=>x!==r):[...GSEL.regs,r]}snd('sel');geoTab()});
 A.querySelector('[data-all]').onclick=()=>{GSEL.regs=GCONT.slice();snd('sel');geoTab()};
 $('gs').onclick=()=>{snd('tap');geoPlay(Object.assign({},GSEL))};if($('ge'))$('ge').onclick=()=>{snd('tap');geoPlay({cat:'pays',regs:GCONT.slice(),err:true})}}
const fmtT=ms=>{const s=ms/1000;return Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0')};
/* ----- partie : carte du monde vierge ----- */
async function geoPlay(cfg,mid){cfg=cfg||Object.assign({},GSEL);A.innerHTML=`<div class="meet">${perso(120,{cls:'float2'})}<h2 class="ttl">Je déplie la carte du monde…</h2></div>`;
 try{await loadGeo()}catch(e){view('geo',`<div class="card"><p><b>La carte n’a pas pu se charger.</b></p><p class="small mu">Vérifie ta connexion internet puis réessaie.</p><button class="b3d gold" id="gr2">Réessayer</button><button class="b3d white" id="gb">Retour</button></div>`);$('gb').onclick=()=>geoTab();$('gr2').onclick=()=>geoPlay(cfg,mid);return}
 const P=geoPaths(),have=new Set(P.map(p=>p.id));let pool=gpool(cfg.regs,have);if(cfg.err)pool=pool.filter(c=>S.geoErr&&S.geoErr[c.id]);
 if(!pool.length){toast('Aucun pays à jouer ici');return geoTab()}
 const qs=shuf(pool),N=qs.length,poolSet=new Set(pool.map(c=>c.id));if(cfg.cat==='flags')qs.slice(0,60).forEach(q=>{const im=new Image();im.src=FLAGURL(q.id)});
 document.body.classList.add('ingeo');RUN={mode:'geo',sec:0,x:0,pen:0};
 const W=[PX(-170),PY(80),PX(190)-PX(-170),PY(-57)-PY(80)];
 const bx=cfg.regs.map(r=>GREG[r].b).reduce((a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]);const RB=[PX(bx[0]),PY(bx[3]),PX(bx[2])-PX(bx[0]),PY(bx[1])-PY(bx[3])];
 A.innerHTML=`<div class="geo"><svg id="gmap" preserveAspectRatio="xMidYMid meet"><g id="gland">${P.map(p=>`<path d="${p.d}" data-id="${p.id}" class="c"/>`).join('')}</g><g id="gdots"></g></svg>
 <div class="ghead"><button class="gx" id="gq" aria-label="Quitter">‹</button><span id="gt">0:00.0</span><span class="gsc">Points : <b id="gp">0</b><br><small><span id="gr">1</span> / ${N}</small></span></div>
 <div class="gzoom"><button id="gzi" aria-label="Zoomer">+</button><button id="gzo" aria-label="Dézoomer">−</button><button id="gzc" aria-label="Centrer sur les continents choisis">${GIC.aim}</button><button id="gzw" aria-label="Voir le monde entier">${GIC.pays}</button></div>
 <p class="gok" id="gok"></p><div class="ginfo" id="gi"></div>
 <div class="gfoot"><p class="gprompt" id="gpr"></p><button class="gbtn" id="gc" disabled>CONFIRMER</button><div class="gbar"><i id="gbar"></i></div></div></div>`;
 const svg=$('gmap');let vb0=W.slice(),vb=W.slice();
 const fitTo=B=>{const r=svg.getBoundingClientRect(),T=64,Bt=150,aw=r.width,ah=Math.max(100,r.height-T-Bt);let [x,y,w,h]=B;const sc=Math.max(w/aw,h/ah);return[x-(r.width*sc-w)/2,y-T*sc-(ah*sc-h)/2,r.width*sc,r.height*sc]};
 const apply=()=>{svg.setAttribute('viewBox',vb.map(v=>v.toFixed(1)).join(' '));const k=vb[2]/svg.getBoundingClientRect().width;svg.style.setProperty('--sw',(k*.8).toFixed(3))};
 const clamp=()=>{const mx=vb[2]*.45,my=vb[3]*.45;vb[0]=Math.min(Math.max(vb[0],W[0]-mx),W[0]+W[2]-vb[2]+mx);vb[1]=Math.min(Math.max(vb[1],W[1]-my),W[1]+W[3]-vb[3]+my)};
 const setView=B=>{vb=fitTo(B);clamp();apply()};vb0=fitTo(W);const RBx=[RB[0]-RB[2]*.25,RB[1]-RB[3]*.2,RB[2]*1.5,RB[3]*1.4];setView(cfg.regs.length>=4?W:RBx);
 const dots=()=>{const th=fitTo(W)[2]*.0045;$('gdots').innerHTML=P.filter(p=>poolSet.has(p.id)).filter(p=>{const b=p.box.main;return Math.max(b[2]-b[0],b[3]-b[1])<th*1.6}).map(p=>{const b=p.box.main;return `<circle cx="${((b[0]+b[2])/2).toFixed(1)}" cy="${((b[1]+b[3])/2).toFixed(1)}" r="${(th*.7).toFixed(2)}" data-id="${p.id}" class="dot"/>`}).join('')};dots();
 addEventListener('resize',()=>{vb0=fitTo(W);apply()});
 const zoom=(f,cx,cy)=>{const nw=Math.max(vb0[2]/40,Math.min(vb0[2]*1.2,vb[2]*f)),k=nw/vb[2];cx=cx??vb[0]+vb[2]/2;cy=cy??vb[1]+vb[3]/2;vb=[cx-(cx-vb[0])*k,cy-(cy-vb[1])*k,nw,vb[3]*k];clamp();apply()};
 $('gzi').onclick=()=>zoom(.6);$('gzo').onclick=()=>zoom(1/.6);$('gzc').onclick=()=>setView(RB);$('gzw').onclick=()=>setView(W);
 const pts=new Map();let moved=0,pinch=null;const toSvg=(cx,cy)=>{const r=svg.getBoundingClientRect();return[vb[0]+(cx-r.left)/r.width*vb[2],vb[1]+(cy-r.top)/r.height*vb[3]]};
 svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)moved=0;if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),w:vb[2]};moved=99}});
 svg.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const p=pts.get(e.pointerId),dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY]);
  if(pts.size===2&&pinch){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),c=toSvg((a[0]+b[0])/2,(a[1]+b[1])/2);zoom((pinch.w*pinch.d/Math.max(d,1))/vb[2],c[0],c[1]);return}
  moved+=Math.abs(dx)+Math.abs(dy);if(moved>6){const r=svg.getBoundingClientRect();vb[0]-=dx/r.width*vb[2];vb[1]-=dy/r.height*vb[3];clamp();apply()}});
 const up=e=>{const was=pts.size;pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(was===1&&moved<=6){const el=document.elementFromPoint(e.clientX,e.clientY),t=el&&el.closest&&el.closest('[data-id]');if(t)tapC(t.dataset.id)}};
 svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);pinch=null});
 svg.addEventListener('wheel',e=>{e.preventDefault();const c=toSvg(e.clientX,e.clientY);zoom(e.deltaY>0?1.15:.87,c[0],c[1])},{passive:false});
 const mark=(id,cls)=>A.querySelectorAll(`[data-id="${id}"]`).forEach(x=>x.classList.add(cls)),unmark=cls=>A.querySelectorAll('.'+cls).forEach(x=>x.classList.remove(cls));
 const info=id=>{const c=GEO[id];if(!c)return;$('gi').innerHTML=`<div class="gflag">${flagImg(id)}</div><p class="gn">${esc(c.nm)}</p><p>Capitale : ${esc(c.cap)}</p><p>Population : ≈ ${fmtPop(c.pop)}</p><p>Superficie : ${fmtArea(c.area)}</p><p>Monnaie : ${esc(c.cur)}</p>`;$('gi').className='ginfo show'};
 let i=0,pts2=0,sel=null,locked=false,t0=performance.now(),qT=performance.now();const errs=[],done=[];
 const tick=setInterval(()=>{if(!$('gt'))return clearInterval(tick);$('gt').textContent=fmtT(performance.now()-t0);if(!locked)$('gbar').style.width=Math.min(100,(performance.now()-qT)/150)+'%'},100);
 const prompt=q=>cfg.cat==='caps'?`Trouver le pays de capitale : ${esc(q.cap)}`:cfg.cat==='flags'?`Trouver : <span class="gfl">${flagImg(q.id,'gflq')}</span>`:`Trouver : ${esc(q.full)}`;
 function showQ(){const q=qs[i];sel=null;locked=false;qT=performance.now();unmark('sel');unmark('bad');$('gi').className='ginfo';$('gok').textContent='';$('gpr').innerHTML=prompt(q);$('gc').textContent='CONFIRMER';$('gc').disabled=true;$('gc').onclick=confirm;$('gr').textContent=i+1}
 function tapC(id){if(locked)return;unmark('sel');sel=id;mark(id,'sel');snd('sel');$('gc').disabled=false}
 function confirm(){if(locked||!sel)return;locked=true;const q=qs[i],ok=sel===q.id;$('gbar').style.width='0%';unmark('sel');S.geoErr=S.geoErr||{};
  if(ok){pts2++;$('gp').textContent=pts2;snd('ok');$('gok').textContent='Correct !';$('gok').className='gok ok';mark(q.id,'good');xpAdd(2);if(S.geoErr[q.id]){S.geoErr[q.id]--;if(S.geoErr[q.id]<=0)delete S.geoErr[q.id]}}
  else{snd('ko');const c=GEO[sel];$('gok').textContent=c?`Non, ça c’est ${c.nm}`:'Raté';$('gok').className='gok ko';mark(sel,'bad');mark(q.id,'miss');S.geoErr[q.id]=(S.geoErr[q.id]||0)+1;errs.push(q.id)}
  done.push(q.id);info(q.id);save();$('gc').disabled=false;$('gc').textContent=i<N-1?'SUIVANT':'RÉSULTAT';$('gc').onclick=()=>{snd('tap');unmark('bad');i++;if(i<N)showQ();else end(false)}}
 function end(stopped){clearInterval(tick);const t=performance.now()-t0,n=stopped?done.length:N,pc=n?Math.round(pts2/n*100):0,sec=RUN?RUN.sec:0;RUN=null;document.body.classList.remove('ingeo');
  const key=gkey(cfg);S.geo=S.geo||{};const b=S.geo[key],rec=!cfg.err&&!stopped&&(!b||pc>b.p||(pc===b.p&&t<b.t));if(rec)S.geo[key]={s:pts2,n,p:pc,t};
  S.hist.push({d:day(),t:Date.now(),s:S.mats.includes('HGGSP')&&!S.mats.includes('Histoire-géo')?'HGGSP':'Histoire-géo',m:'geo',n,ok:pts2,xp:pts2*2,sec,x:0,val:n>=5});S.hist=S.hist.slice(-400);S.lastGeo=day();const gm=geoMission(),full=!stopped&&!cfg.err,forM=gm&&full&&cfg.cat==='pays'&&cfg.regs.includes(gm.a.r);if(forM){const t0d=S.geoDay&&S.geoDay.d===day()?S.geoDay.p:0;S.geoDay={d:day(),p:Math.max(t0d,pc)};if(pc===100)markDone('geo')}save();
  const gmsg=forM?(pc===100?'<p class="gmiss ok">Mission du jour réussie ✓</p>':`<p class="gmiss">Mission du jour : il faut 100 %. Encore un essai, tu y es presque !</p>`):'';
  snd('win');if(pc>=70)confetti(60);
  const o=overlay(`<div class="box pop">${perso(100,{mood:pc>=50?'cheer':'sad'})}<p class="lab2">${cfg.regs.map(r=>GREG[r].n).join(' + ')} · ${GCAT[cfg.cat][1]}</p><div class="gpc">${pc}<small>%</small></div>${gmsg}<p><b>${pts2} / ${n}</b> pays trouvés${stopped?' (partie arrêtée)':''}<br>Temps : ${fmtT(t)}${rec?'<br><b class="grec">✦ Nouveau record !</b>':''}</p><p class="small mu">+${pts2*2} ✦ de savoir${errs.length?` · ${errs.length} pays dans « Mes erreurs »`:''}</p>${errs.length?`<p class="small" style="text-align:left">À revoir : ${errs.slice(0,12).map(id=>esc(GEO[id].nm)).join(', ')}${errs.length>12?'…':''}</p>`:''}<button class="b3d gold" id="ga">Rejouer</button><button class="b3d white" id="gm">Menu</button></div>`);
  $('ga').onclick=()=>{o.remove();geoPlay(cfg)};$('gm').onclick=()=>{o.remove();geoTab()}}
 $('gq').onclick=async()=>{if(i<N&&!(await ask('Arrêter la partie ?\nTu verras ton score sur les pays déjà joués.','Arrêter','Continuer')))return;end(true)};
 showQ()}
