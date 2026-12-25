/* ===== Le compagnon : un petit dragon qui grandit avec ton savoir ===== */
const DSTG=[[0,'Œuf'],[60,'Dragonnet'],[200,'Petit dragon'],[450,'Jeune dragon'],[800,'Dragon'],[1300,'Dragon guerrier'],[2000,'Dragon de feu'],[3000,'Dragon cuirassé'],[4500,'Dragon de l’orage'],[6500,'Dragon légendaire'],[9000,'Dragon mythique']];
const LSTG=[[0,'Étincelle'],[100,'Flamme'],[300,'Étoile'],[700,'Comète'],[1500,'Soleil'],[3000,'Supernova']];
const petOf=()=>'d';
function setPetStages(){STG.splice(0,STG.length,...(petOf()==='l'?LSTG:DSTG))}
setPetStages();
/* niveau façon jeu vidéo : la puissance monte avec les ✦ */
const petLvl=xp=>Math.floor(Math.sqrt(Math.max(0,xp)/4))+1;
const petPow=xp=>Math.round(10+Math.max(0,xp)*1.2);
function dshade(h,a){const n=String(h).replace('#','');if(n.length!==6)return h;const c=[0,2,4].map(i=>parseInt(n.slice(i,i+2),16)),d=[0x16,0x0e,0x2e];return '#'+c.map((v,i)=>Math.round(v*(1-a)+d[i]*a).toString(16).padStart(2,'0')).join('')}
function dragon(size,o){const R=(S&&S.rv)||{c:0,n:'Draco'},ci=(o.c??R.c??0)%PAL.length,st=Math.max(0,Math.min(10,o.st??stage(S?S.xp:0))),m=o.mood||'happy',id='o'+(++UID),dk='#1E1446',bel='#FFF4DC',hor='#FDE7B0';
 const f=st<=4?0:st===5?1:st<=7?2:3;let [,c1,c2]=PAL[ci];if(f>=2){c1=dshade(c1,f===3?.12:.06);c2=dshade(c2,f===3?.34:.2)}
 const F=`fill="url(#${id}b)"`,mem=dshade(c2,.22),bone=dshade(c2,.5),EC=st>=10?'#7DF9FF':f===3?'#FF7A1A':'#FFD43B';
 const defs=`<defs><radialGradient id="${id}b" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="#fff" stop-opacity="${f>=2?.55:1}"/><stop offset=".22" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient><radialGradient id="${id}h"><stop offset="0" stop-color="${st>=10?'#8B5CF6':c2}" stop-opacity=".5"/><stop offset=".6" stop-color="${c1}" stop-opacity=".16"/><stop offset="1" stop-color="${c1}" stop-opacity="0"/></radialGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE58A"/><stop offset="1" stop-color="#F59E0B"/></linearGradient><linearGradient id="${id}k" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#F3E6CC"/><stop offset="1" stop-color="#4A3A32"/></linearGradient><linearGradient id="${id}v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9D5FF"/><stop offset=".5" stop-color="#8B5CF6"/><stop offset="1" stop-color="#3B0764"/></linearGradient><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".45" stop-color="#FF9F1C"/><stop offset="1" stop-color="#E03131"/></linearGradient></defs>`;
 let b='',fx='',cx=60,cy=60,k=1,bg='';
 if(st===0){cy=72;k=.85;
  b=`<g class="wob"><ellipse cx="60" cy="68" rx="31" ry="39" ${F}/><circle cx="46" cy="48" r="6" fill="#fff" opacity=".35"/><circle cx="74" cy="90" r="8" fill="#fff" opacity=".22"/><circle cx="80" cy="54" r="4" fill="#fff" opacity=".3"/>
  <path d="M30 63L40 57 48 65 58 56 68 65 78 57 90 63" stroke="${dk}" stroke-width="2.4" fill="none" stroke-linejoin="round" opacity=".75"/></g>`}
 else{
  const P=[null,{hr:28,hy:56,br:[22,18],by:92,W:7,H:5,T:18,sp:0},{hr:25,hy:50,br:[24,21],by:88,W:13,H:9,T:24,sp:0},{hr:23,hy:45,br:[26,23],by:85,W:20,H:13,T:28,sp:3},{hr:22,hy:42,br:[27,25],by:84,W:27,H:16,T:30,sp:4},{hr:21,hy:41,br:[28,26],by:84,W:31,H:19,T:32,sp:5},{hr:20,hy:40,br:[28,27],by:84,W:35,H:22,T:34,sp:5},{hr:20,hy:40,br:[29,27],by:84,W:38,H:25,T:35,sp:6},{hr:20,hy:39,br:[29,28],by:84,W:41,H:27,T:36,sp:6},{hr:20,hy:39,br:[30,28],by:84,W:44,H:29,T:37,sp:7},{hr:20,hy:38,br:[30,29],by:84,W:46,H:31,T:38,sp:7}][st];
  const {hr,hy,br,by,W,H,T,sp}=P;cy=hy+3;k=hr/26;
  /* auras derrière */
  if(st>=8){const fl=st>=10?`url(#${id}v)`:`url(#${id}f)`;bg+=`<g class="flick" opacity="${st>=10?.7:.6}">${[-60,-32,-10,10,32,60].map(a=>`<path d="M60 ${by+12}C48 ${by-22} 57 ${hy-34} 60 ${hy-54}C63 ${hy-34} 72 ${by-22} 60 ${by+12}Z" fill="${fl}" transform="rotate(${a} 60 ${by})"/>`).join('')}</g>`}
  if(st>=7)bg+=`<circle class="spin2" cx="60" cy="${(hy+by)/2}" r="57" fill="none" stroke="${st>=10?'#C4B5FD':c1}" stroke-width="2" stroke-dasharray="${st>=10?'10 4 2 4':'3 9'}" opacity=".85"/>`;
  if(st>=9)bg+=`<g class="flick"><path d="M10 30l7 9-5 2 8 12-11-9 5-2z" fill="#FDE047"/><path d="M110 24l-7 9 5 2-8 12 11-9-5-2z" fill="#FDE047"/></g>`;
  if(st>=6)bg+=`<g class="flick">${[[18,70,2],[102,64,2.4],[26,102,1.6],[96,100,2],[40,20,1.5],[84,16,1.8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${st>=10?'#C4B5FD':'#FF9F1C'}"/>`).join('')}</g>`;
  /* ailes */
  const sx=60-br[0]*.55,sy=by-br[1]*.55;
  const outer=`M${sx} ${sy}L${sx-W*1.25} ${sy-W*1.15}Q${sx-W*1.1} ${sy-W*.3} ${sx-W*1.05} ${sy+W*.1}Q${sx-W*.8} ${sy-W*.05} ${sx-W*.62} ${sy+W*.3}Q${sx-W*.45} ${sy+W*.08} ${sx-W*.25} ${sy+W*.4}Q${sx-W*.1} ${sy+W*.2} ${sx+2} ${sy+W*.32}Z`;
  let wing=`<path d="${outer}" fill="${f?mem:c2}" opacity="${f?.97:.88}"/>`;
  if(f){wing+=`<path d="M${sx} ${sy}L${sx-W*1.05} ${sy+W*.1}M${sx} ${sy}L${sx-W*.62} ${sy+W*.3}M${sx} ${sy}L${sx-W*.25} ${sy+W*.4}" stroke="${bone}" stroke-width="${1.2+st*.12}" stroke-linecap="round"/><path d="M${sx-W*1.25} ${sy-W*1.15}l-3 -4 5 1z" fill="#F8F4EA"/>`;if(st>=9)wing+=`<path d="${outer}" fill="none" stroke="url(#${id}${st>=10?'v':'f'})" stroke-width="1.6" opacity=".9"/>`}
  wing+=`<path d="M${sx} ${sy}L${sx-W*1.25} ${sy-W*1.15}" stroke="${f?bone:c2}" stroke-width="${2+st*.4}" stroke-linecap="round"/>`;
  b+=`<g class="wingL" style="transform-origin:${sx}px ${sy}px">${wing}</g><g transform="translate(120 0) scale(-1 1)"><g class="wingL" style="transform-origin:${sx}px ${sy}px">${wing}</g></g>`;
  /* queue, avec lame et piques */
  const tx=60+br[0]*.7,ty=by+br[1]*.45,ex2=tx+T,ey2=ty-T*.45;
  b+=`<path class="dtail" d="M${tx-6} ${ty-2}Q${tx+T*.75} ${ty+8} ${ex2} ${ey2}" stroke="${c2}" stroke-width="${6+Math.min(st,6)}" fill="none" stroke-linecap="round" style="transform-origin:${tx}px ${ty}px"/>`;
  if(f>=1)for(let i=1;i<=3;i++){const t=i/4,px=(1-t)*(1-t)*(tx-6)+2*t*(1-t)*(tx+T*.75)+t*t*ex2,py=(1-t)*(1-t)*(ty-2)+2*t*(1-t)*(ty+8)+t*t*ey2;b+=`<path d="M${px-3} ${py-2}l3 -${5+st*.4} 3 ${5+st*.4}z" fill="${bone}"/>`}
  b+=f?`<path d="M${ex2} ${ey2-11-st*.5}L${ex2+8} ${ey2+1}L${ex2} ${ey2+7}L${ex2-7} ${ey2}Z" fill="${st>=8?`url(#${id}g)`:bone}"/>`:`<path d="M${ex2} ${ey2-8}L${ex2+6} ${ey2+1}L${ex2} ${ey2+5}L${ex2-5} ${ey2}Z" fill="${st>=5?`url(#${id}g)`:c2}"/>`;
  /* corps */
  b+=`<ellipse cx="60" cy="${by}" rx="${br[0]}" ry="${br[1]}" ${F}/>`;
  if(f>=2){const pf=st>=8?`url(#${id}g)`:'#F3E3BD';for(let i=0;i<4;i++){const w=br[0]*(.62-i*.06);b+=`<rect x="${60-w}" y="${by-br[1]*.42+i*8.2}" width="${w*2}" height="7.4" rx="3.6" fill="${pf}" stroke="${bone}" stroke-width=".9"/>`}}
  else{b+=`<ellipse cx="60" cy="${by+br[1]*.2}" rx="${br[0]*.6}" ry="${br[1]*.66}" fill="${bel}"/>`;if(st>=3)for(let i=0;i<3;i++)b+=`<path d="M${60-br[0]*.45} ${by+i*7-2}Q60 ${by+i*7+3} ${60+br[0]*.45} ${by+i*7-2}" stroke="${c1}" stroke-width="1.6" fill="none" opacity=".9"/>`}
  /* pattes + griffes */
  [-1,1].forEach(s=>{const fx0=60+s*br[0]*.45,fy0=by+br[1]*.92;b+=`<ellipse cx="${fx0}" cy="${fy0}" rx="${6+Math.min(st,6)}" ry="${4+Math.min(st,6)*.4}" fill="${c2}"/>`;if(st>=5)for(let j=-1;j<=1;j++)b+=`<path d="M${fx0+j*4-1.5} ${fy0+2}l1.5 4 1.5-4z" fill="#F8F4EA"/>`});
  if(st>=2)b+=`<ellipse cx="${60-br[0]*.55}" cy="${by-br[1]*.05}" rx="4" ry="6.5" fill="${c2}" transform="rotate(25 ${60-br[0]*.55} ${by})"/><ellipse cx="${60+br[0]*.55}" cy="${by-br[1]*.05}" rx="4" ry="6.5" fill="${c2}" transform="rotate(-25 ${60+br[0]*.55} ${by})"/>`;
  /* cornes */
  const hx=60-hr*.5,hyy=hy-hr*.7;let horn;
  if(f){const hc=st>=8?`url(#${id}g)`:`url(#${id}k)`;horn=`<path d="M${hx-5} ${hyy+5}Q${hx-H*.3} ${hyy-H*.45} ${hx-H*.72} ${hyy-H*.98}Q${hx-H*.12} ${hyy-H*.5} ${hx+5} ${hyy+2}Z" fill="${hc}"/>`;if(st>=7)horn+=`<path d="M${60-hr*.88} ${hy-hr*.15}Q${60-hr*1.25} ${hy-hr*.35} ${60-hr*1.55} ${hy-hr*.75}Q${60-hr*1.15} ${hy-hr*.1} ${60-hr*.82} ${hy+hr*.08}Z" fill="${hc}"/>`}
  else horn=`<path d="M${hx-4} ${hyy+3}Q${hx-6} ${hyy-H*.6} ${hx-9} ${hyy-H}Q${hx+3} ${hyy-H*.55} ${hx+5} ${hyy+1}Z" fill="${st>=5?`url(#${id}g)`:hor}"/>`;
  b+=horn+`<g transform="translate(120 0) scale(-1 1)">${horn}</g>`;
  /* crête */
  for(let i=0;i<sp;i++){const a=-Math.PI/2+(i-(sp-1)/2)*.3,px=60+Math.cos(a)*hr,py=hy+Math.sin(a)*hr,L=f?8+st*.5:7;b+=`<path d="M${px-3.5} ${py+2}L${px+Math.cos(a)*L} ${py+Math.sin(a)*L}L${px+3.5} ${py+2}Z" fill="${f?bone:c2}"/>`}
  if(st>=10)b+=`<g>${[-8,0,8].map((d,i)=>`<path d="M${60+d-3} ${hy-hr+2}L${60+d} ${hy-hr-(i===1?13:9)}L${60+d+3} ${hy-hr+2}Z" fill="url(#${id}g)"/>`).join('')}</g>`;
  /* collerettes sur les côtés de la tête */
  if(f>=2)[-1,1].forEach(s=>{b+=`<path d="M${60+s*hr*.85} ${hy-5}L${60+s*hr*1.4} ${hy+1}L${60+s*hr*.85} ${hy+3}L${60+s*hr*1.3} ${hy+8}L${60+s*hr*.8} ${hy+10}Z" fill="${mem}"/>`});
  /* tête + museau */
  b+=`<circle cx="60" cy="${hy}" r="${hr}" ${F}/>`;
  if(f>=2){b+=`<ellipse cx="60" cy="${hy+hr*.5}" rx="${hr*.66}" ry="${hr*.4}" ${F}/><ellipse cx="60" cy="${hy+hr*.58}" rx="${hr*.5}" ry="${hr*.22}" fill="${c1}" opacity=".35"/><ellipse cx="55.5" cy="${hy+hr*.36}" rx="1.6" ry="1.1" fill="${dk}"/><ellipse cx="64.5" cy="${hy+hr*.36}" rx="1.6" ry="1.1" fill="${dk}"/>`;
   if(st>=7)b+=`<g class="flick" opacity=".55"><circle cx="52" cy="${hy+hr*.2}" r="2.4" fill="#CBD5E1"/><circle cx="49" cy="${hy+hr*.02}" r="1.7" fill="#E2E8F0"/><circle cx="68" cy="${hy+hr*.2}" r="2.4" fill="#CBD5E1"/><circle cx="71" cy="${hy+hr*.02}" r="1.7" fill="#E2E8F0"/></g>`}
  else{b+=`<ellipse cx="60" cy="${hy+hr*.5}" rx="${hr*.55}" ry="${hr*.3}" fill="${c1}" opacity=".55"/>`;if(st>=3)b+=`<circle cx="55" cy="${hy+hr*.5}" r="1.3" fill="${dk}" opacity=".5"/><circle cx="65" cy="${hy+hr*.5}" r="1.3" fill="${dk}" opacity=".5"/>`}
  /* visage féroce des grandes formes */
  if(f>=2&&!['sad','wow','wink','cool'].includes(m)){const ec=m==='angry'?'#FF3B30':EC,Ey=hy-hr*.1;
   const eye=q=>{const X=60+q*hr*.42,s=-q;return `<path d="M${X-s*6.5} ${Ey-1.5}Q${X-s*1} ${Ey-6} ${X+s*6} ${Ey+2}Q${X} ${Ey+4.5} ${X-s*6.5} ${Ey-1.5}Z" fill="${ec}" stroke="${ec}" stroke-width="2.6" stroke-opacity=".35"/><ellipse cx="${X+s*.6}" cy="${Ey}" rx="1.1" ry="3.2" fill="${dk}"/><path d="M${X-s*8.5} ${Ey-7}L${X+s*6.5} ${Ey-(m==='angry'?0:2.5)}" stroke="${dk}" stroke-width="3.4" stroke-linecap="round"/>`};
   fx+=`<g class="eyes">${eye(-1)}${eye(1)}</g>`;const my=hy+hr*.66;
   if(m==='cheer'||m==='roar')fx+=`<path d="M${60-8} ${my-2}Q60 ${my+11} ${60+8} ${my-2}Z" fill="${dk}"/><path d="M${60-6} ${my-1.5}l1.6 4 1.6-4zM${60+3} ${my-1.5}l1.6 4 1.6-4z" fill="#fff"/><ellipse cx="60" cy="${my+4.5}" rx="3.2" ry="1.6" fill="#FF6B9A"/>`;
   else fx+=`<path d="M${60-8} ${my}Q${60+1} ${my+3.5} ${60+9} ${my-2.5}" stroke="${dk}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M${60-5} ${my+.6}l1.4 3.6 1.4-3.4zM${60+3.5} ${my}l1.4 3.6 1.4-3.6z" fill="#fff"/>`;
   fx+='__NOFACE__'}
  if(st>=10)b+=`<g class="orbit"><path d="M108 30l4 7-4 7-4-7z" fill="#C4B5FD"/><path d="M12 76l3 5-3 5-3-5z" fill="#7DF9FF"/></g>`;else if(st>=8)b+=`<g class="orbit"><path d="M108 30l4 7-4 7-4-7z" fill="#A5F3FC"/><path d="M12 76l3 5-3 5-3-5z" fill="#FDE68A"/></g>`}
 const sc=[1,1,1,1,1,.97,.93,.9,.88,.86,.84][st];
 let x=`<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="rv dragon ${f>=2?'dfierce':''} ${o.cls||''}" role="img" aria-label="${esc(R.n||'Draco')}">${defs}<circle class="halo" cx="60" cy="${st===0?68:64}" r="${st===0?42:58}" fill="url(#${id}h)"/>${bg}<g transform="translate(60 70) scale(${sc}) translate(-60 -70)">${b}`;
 if(fx.includes('__NOFACE__')){x+=fx.replace('__NOFACE__','');if(st>=2)x+=`<path class="spk" d="M104 18l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/>`;return x+'</g></svg>'}
 const ex=8.5*k,ey=cy-3*k,ew=5.6*k,eh=(m==='sad'?6:10.5)*k;
 if(m==='cool')x+=`<g class="eyes"><rect x="${cx-ex-6*k}" y="${ey-4.5*k}" width="${11*k}" height="${8*k}" rx="${3*k}" fill="${dk}"/><rect x="${cx+ex-5*k}" y="${ey-4.5*k}" width="${11*k}" height="${8*k}" rx="${3*k}" fill="${dk}"/><path d="M${cx-ex+5*k} ${ey-2*k}H${cx+ex-5*k}" stroke="${dk}" stroke-width="${1.6*k}"/><path d="M${cx-ex-3*k} ${ey-2.5*k}l${3*k} 0" stroke="#fff" stroke-width="${1.2*k}" stroke-linecap="round" opacity=".7"/><path d="M${cx+ex-2*k} ${ey-2.5*k}l${3*k} 0" stroke="#fff" stroke-width="${1.2*k}" stroke-linecap="round" opacity=".7"/></g>`;
 else if(m==='wink')x+=`<g class="eyes"><rect x="${cx-ex-ew/2}" y="${ey-eh/2}" width="${ew}" height="${eh}" rx="${ew/2}" fill="${dk}"/><circle cx="${cx-ex+1}" cy="${ey-eh/4}" r="${1.4*k}" fill="#fff"/><path d="M${cx+ex-4*k} ${ey+1*k}Q${cx+ex} ${ey-4*k} ${cx+ex+4*k} ${ey+1*k}" stroke="${dk}" stroke-width="${2*k}" fill="none" stroke-linecap="round"/></g>`;
 else x+=`<g class="eyes"><g class="pp"><rect x="${cx-ex-ew/2}" y="${ey-eh/2}" width="${ew}" height="${eh}" rx="${ew/2}" fill="${dk}"/><rect x="${cx+ex-ew/2}" y="${ey-eh/2}" width="${ew}" height="${eh}" rx="${ew/2}" fill="${dk}"/><circle cx="${cx-ex+1}" cy="${ey-eh/4}" r="${1.4*k}" fill="#fff"/><circle cx="${cx+ex+1}" cy="${ey-eh/4}" r="${1.4*k}" fill="#fff"/></g></g>`;
 if(st===5&&!['sad','wow','wink','cool'].includes(m))x+=`<path d="M${cx-ex-5*k} ${ey-eh/2-3.5*k}L${cx-ex+4*k} ${ey-eh/2-1*k}M${cx+ex+5*k} ${ey-eh/2-3.5*k}L${cx+ex-4*k} ${ey-eh/2-1*k}" stroke="${dk}" stroke-width="${2.2*k}" stroke-linecap="round"/>`;
 if(m==='angry'||m==='roar')x+=`<path d="M${cx-ex-4.5*k} ${ey-eh/2-4*k}L${cx-ex+4*k} ${ey-eh/2-0.5*k}M${cx+ex+4.5*k} ${ey-eh/2-4*k}L${cx+ex-4*k} ${ey-eh/2-0.5*k}" stroke="${dk}" stroke-width="${2.4*k}" stroke-linecap="round"/>`;
 if(st<6)x+=`<ellipse cx="${cx-15*k}" cy="${cy+5*k}" rx="${4*k}" ry="${2.4*k}" fill="#FF6B9A" opacity=".45"/><ellipse cx="${cx+15*k}" cy="${cy+5*k}" rx="${4*k}" ry="${2.4*k}" fill="#FF6B9A" opacity=".45"/>`;
 const my=cy+(st===0?6:8)*k;
 if(m==='sad')x+=`<path d="M${cx-5*k} ${my+4*k}Q${cx} ${my-1*k} ${cx+5*k} ${my+4*k}" stroke="${dk}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
 else if(m==='wow')x+=`<ellipse cx="${cx}" cy="${my+3*k}" rx="${3*k}" ry="${4*k}" fill="${dk}"/>`;
 else if(m==='angry')x+=`<path d="M${cx-6*k} ${my+4*k}Q${cx} ${my-1*k} ${cx+6*k} ${my+4*k}Z" fill="${dk}"/><path d="M${cx-4*k} ${my+2.2*k}l${2*k} ${-1.2*k} ${2*k} ${1.2*k} ${2*k} ${-1.2*k} ${2*k} ${1.2*k}" stroke="#fff" stroke-width="${0.9*k}" fill="none"/>`;
 else if(m==='roar')x+=`<ellipse cx="${cx}" cy="${my+3.5*k}" rx="${6.5*k}" ry="${5.5*k}" fill="${dk}"/><path d="M${cx-4.5*k} ${my-0.5*k}l${1.5*k} ${3*k} ${1.5*k} ${-3*k}M${cx+1.5*k} ${my-0.5*k}l${1.5*k} ${3*k} ${1.5*k} ${-3*k}" fill="#fff"/><ellipse cx="${cx}" cy="${my+6.5*k}" rx="${3*k}" ry="${1.6*k}" fill="#FF6B9A"/>`;
 else if(m==='cool')x+=`<path d="M${cx-4*k} ${my+1*k}Q${cx+1*k} ${my+4*k} ${cx+6*k} ${my-1.5*k}" stroke="${dk}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
 else if(m==='cheer'||m==='wink')x+=`<path d="M${cx-6*k} ${my}Q${cx} ${my+10*k} ${cx+6*k} ${my}Z" fill="${dk}"/>${st>=1?`<path d="M${cx-3*k} ${my+.5}l1.6 3 1.6-3z" fill="#fff"/>`:''}`;
 else x+=`<path d="M${cx-5*k} ${my}Q${cx} ${my+5*k} ${cx+5*k} ${my}" stroke="${dk}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
 if(st>=2)x+=`<path class="spk" d="M104 18l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fff"/>`;
 return x+'</g></svg>'}
{const _p=perso;perso=function(size,o={}){return dragon(size,o)}}
/* la ligne d’évolution, comme dans un jeu : les formes à venir restent des silhouettes */
function evoLine(){const xp=S.xp,st=stage(xp);return `<p class="lab2" style="margin:14px 0 6px">Ses ${STG.length} formes</p><div class="evog">${STG.map((s,i)=>{const got=i<=st;return `<div class="evc ${got?'got':''} ${i===st?'cur':''}"><div class="evp">${perso(i===st?62:54,{st:i,mood:i===st?'cheer':'happy',cls:got?'':'sil'})}${got?'':'<span>?</span>'}</div><b>${got?esc(s[1]):'???'}</b><small>${i===st?'Actuel':got?'Débloqué':s[0].toLocaleString('fr-FR')+' ✦'}</small></div>`}).join('')}</div>`}
function petCard(){const xp=S.xp,st=stage(xp),nx=STG[st+1],pc=nx?Math.round((xp-STG[st][0])/(nx[0]-STG[st][0])*100):100;
 return `<div class="card petc"><div class="row sp"><div><p class="lab2" style="margin:0">${esc(STG[st][1])}</p><p class="ft" style="font-size:22px;margin:2px 0">${esc(S.rv.n)} · Niv. ${petLvl(xp)}</p></div><div class="ppow"><small>Puissance</small><b>⚔️ ${petPow(xp).toLocaleString('fr-FR')}</b></div></div>
 <div class="ybar" style="height:10px"><i style="width:${pc}%;background:linear-gradient(90deg,#FFD45C,#F97316)"></i></div><p class="small mu" style="margin:6px 0 0">${nx?`Encore <b>${nx[0]-xp} ✦</b> avant l’évolution en <b>${esc(nx[1])}</b>`:'Forme ultime atteinte. Légendaire.'}</p>${evoLine()}</div>`}
/* nouveau compagnon pour ceux qui avaient déjà Cogito */
function petIntro(){if(!S||S.petIntro||PAR)return;S.petIntro=1;if(!S.rv.pet)S.rv.pet='d';save();setPetStages();
 const o=overlay(`<div class="box pop" style="text-align:center"><p class="lab2">Nouveau</p>${perso(150,{mood:'cheer',cls:'float2'})}<h2 style="margin:6px 0">${esc(S.rv.n)} est devenu un dragon !</h2><p class="mu" style="margin:0 0 6px">${esc(STG[stage(S.xp)][1])} · Niv. ${petLvl(S.xp)} · ⚔️ ${petPow(S.xp)}</p><p class="small">Chaque ✦ le rend plus fort. Il évolue 10 fois, jusqu’au dragon mythique. Dans ta ligue, le dragon le plus puissant impressionne tout le monde.</p><button class="b3d gold" id="pi1">Trop bien</button></div>`);
 $('pi1').onclick=()=>{o.remove();snd('evo');confetti(40);if(TAB==='home')home()}}
