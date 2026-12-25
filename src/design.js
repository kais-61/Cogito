/* ===== Direction artistique « jeu » : aplats francs par onglet, typo arrondie, boutons en relief, pas d’emojis dans l’interface ===== */
(function(){
 const b=document.body;
 const paper=()=>{const th=[...b.classList].some(c=>c.startsWith('th-'));b.classList.toggle('game',!th)};
 try{new MutationObserver(paper).observe(b,{attributes:true,attributeFilter:['class']})}catch(e){}paper();
 const EMO=/(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D(?:\p{Extended_Pictographic})|\p{Emoji_Modifier}|\uFE0F\u20E3)*\uFE0F?/gu;
 const FLAME='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.8 1.2 2.8 2.2 3.2C10.5 8 11 5 12 2Z" fill="currentColor"/></svg>';

 const sv=d=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
 const ICON={'📬':sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>'),'✉':sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>'),'📩':sv('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3.5 7 8.5 6 8.5-6"/>'),'📷':sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),'📸':sv('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),'🔔':sv('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),'⚙':sv('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'),'🌐':sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),'🎯':sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>'),'🔒':sv('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),'🏆':sv('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>'),'📍':sv('<path d="M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11z"/><circle cx="12" cy="10" r="2.2"/>')};
 const SKIP=new Set(['INPUT','TEXTAREA','SCRIPT','STYLE','svg']);
 function clean(root){if(!root||!root.querySelectorAll)return;
  root.querySelectorAll('.chipw').forEach(c=>{if(c.textContent.includes('🔥')&&!c.querySelector('.ico')){c.innerHTML=c.innerHTML.replace('🔥',FLAME)}});
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{let p=n.parentNode;while(p&&p!==root){if(SKIP.has(p.nodeName)||(p.classList&&(p.classList.contains('keepemo')||p.classList.contains('geo'))))return NodeFilter.FILTER_REJECT;p=p.parentNode}EMO.lastIndex=0;return EMO.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP}});
  const ns=[];while(w.nextNode())ns.push(w.currentNode);
  ns.forEach(n=>{EMO.lastIndex=0;const txt=n.nodeValue;const parts=txt.split(EMO),ms=txt.match(EMO)||[];if(ms.some(m=>ICON[m.replace(/\uFE0F/g,'')])){const f=document.createDocumentFragment();parts.forEach((p,i)=>{if(p)f.appendChild(document.createTextNode(i===0?p:p.replace(/^\s+/,' ')));const m=ms[i];if(m){const k=ICON[m.replace(/\uFE0F/g,'')];if(k){const sp=document.createElement('span');sp.className='ico-w';sp.innerHTML=k;f.appendChild(sp)}}});n.parentNode.replaceChild(f,n);return}
   const v=txt.replace(EMO,'').replace(/^\s+(?=\S)/,m=>n.previousSibling?' ':'').replace(/\s{2,}/g,' ');if(v!==txt)n.nodeValue=v})}
 let busy=false;const run=()=>{if(busy)return;busy=true;try{clean(document.getElementById('app'));document.querySelectorAll('.toast,.ov,.banner,.novag,#tabs,.sheet').forEach(clean)}catch(e){}busy=false};
 try{new MutationObserver(()=>{if(!busy)requestAnimationFrame(run)}).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}
})();
