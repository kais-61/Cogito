/* ===== Importer son cours depuis un fichier : PDF, Word, PowerPoint, LibreOffice, texte, photos ===== */
const FILE_ACCEPT='application/pdf,.pdf,.docx,.pptx,.odt,.odp,.txt,.md,text/plain,image/*';
const xmlTxt=(x,par)=>x.replace(new RegExp(`</(${par})>`,'g'),'\n').replace(/<(w:tab|text:tab)\/>/g,' ').replace(/<(w:br|a:br|text:line-break)[^>]*\/>/g,'\n').replace(/<[^>]+>/g,'')
 .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(\d+);/g,(m,n)=>String.fromCharCode(+n)).replace(/&amp;/g,'&').replace(/[ \t]+\n/g,'\n').replace(/\n{3,}/g,'\n\n').trim();
/* lecture d’un .zip (docx, pptx, odt) sans bibliothèque : répertoire central + décompression du navigateur */
async function unzip(buf,want){const dv=new DataView(buf);let e=buf.byteLength-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('zip');
 const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const out={},td=new TextDecoder();
 for(let i=0;i<n;i++){if(dv.getUint32(p,true)!==0x02014b50)break;const meth=dv.getUint16(p+10,true),csz=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),xl=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lho=dv.getUint32(p+42,true);
  const name=td.decode(new Uint8Array(buf,p+46,nl));p+=46+nl+xl+cl;if(!want(name))continue;
  const lnl=dv.getUint16(lho+26,true),lxl=dv.getUint16(lho+28,true),data=new Uint8Array(buf,lho+30+lnl+lxl,csz);
  const raw=meth===0?data:new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());out[name]=td.decode(raw)}
 return out}
async function officeText(f){const buf=await f.arrayBuffer(),nm=f.name.toLowerCase();
 if(nm.endsWith('.docx')){const z=await unzip(buf,x=>x==='word/document.xml');return xmlTxt(z['word/document.xml']||'','w:p')}
 if(nm.endsWith('.pptx')){const z=await unzip(buf,x=>/^ppt\/slides\/slide\d+\.xml$/.test(x));return Object.keys(z).sort((a,b)=>+a.match(/(\d+)\.xml/)[1]-+b.match(/(\d+)\.xml/)[1]).map((k,i)=>`Diapo ${i+1}\n`+xmlTxt(z[k],'a:p')).join('\n\n')}
 if(/\.od[tp]$/.test(nm)){const z=await unzip(buf,x=>x==='content.xml');return xmlTxt(z['content.xml']||'','text:p|text:h')}
 return ''}
let PDFLIB=null;
async function pdfLib(){if(PDFLIB)return PDFLIB;const lib=await import('/vendor/pdf.min.js');lib.GlobalWorkerOptions.workerSrc='/vendor/pdf.worker.min.js';return PDFLIB=lib}
/* PDF : on lit le texte ; si c’est un scan (pas de texte), on transforme les premières pages en images pour l’IA */
async function pdfRead(f,prompt,say){const lib=await pdfLib();const doc=await lib.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;const N=Math.min(doc.numPages,40);let t='';
 for(let i=1;i<=N;i++){say&&say(`Je lis ton PDF… page ${i}/${doc.numPages}`);const c=await (await doc.getPage(i)).getTextContent();t+=c.items.map(it=>it.str+(it.hasEOL?'\n':'')).join('').replace(/[ \t]{2,}/g,' ')+'\n\n'}
 t=t.replace(/\n{3,}/g,'\n\n').trim();if(t.replace(/\s/g,'').length>=40*N||t.length>800)return{t:t+(doc.numPages>N?`\n\n[… ${doc.numPages-N} pages non lues]`:''),scan:false};
 if(!(await imgCan()))return{t,scan:true,noai:true};
 say&&say('C’est un PDF scanné : je lis les pages comme des photos…');const bl=[];
 for(let i=1;i<=Math.min(doc.numPages,4);i++){const pg=await doc.getPage(i),vp=pg.getViewport({scale:1}),sc=Math.min(2,1400/Math.max(vp.width,vp.height)),v=pg.getViewport({scale:sc});const cv=document.createElement('canvas');cv.width=v.width;cv.height=v.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:v}).promise;bl.push(await new Promise(r=>cv.toBlob(r,'image/jpeg',.82)))}
 const r=await aiImg(prompt,bl);return{t:(r||'')+(doc.numPages>4?`\n\n[Seules les 4 premières pages d’un scan sont lues.]`:''),scan:true}}
/* tout type de fichier → texte du cours */
async function readAny(fs,prompt,say){const out=[],errs=[];const imgs=[];
 for(const f of fs){const nm=(f.name||'').toLowerCase();try{
  if(f.type.startsWith('image/')){imgs.push(f);continue}
  if(/pdf/.test(f.type)||nm.endsWith('.pdf')){const r=await pdfRead(f,prompt,say);if(r.noai)errs.push(`${f.name} est un scan (des images, pas du texte). Ouvre-le, appuie longuement sur le texte pour le copier, puis colle-le avec le bouton Texte.`);else if(r.t.trim())out.push(r.t);else errs.push(`${f.name} : rien de lisible.`);continue}
  if(/\.(docx|pptx|odt|odp)$/.test(nm)){say&&say(`Je lis ${f.name}…`);const t=await officeText(f);if(t.trim())out.push(t);else errs.push(`${f.name} : rien de lisible.`);continue}
  if(/text|markdown/.test(f.type)||/\.(txt|md)$/.test(nm)){out.push(await f.text());continue}
  if(/\.(doc|ppt)$/.test(nm)){errs.push(`${f.name} : ancien format Office. Enregistre-le en .docx, .pptx ou PDF.`);continue}
  errs.push(`${f.name} : format pas pris en charge.`)}catch(e){errs.push(`${f.name} : impossible de le lire${/pdf/.test(nm)?' ici':''}.`)}}
 if(imgs.length){if(await imgCan()){say&&say('Je lis tes photos…');const bl=await Promise.all(imgs.slice(0,4).map(shrink));const t=await aiImg(prompt,bl);if(t)out.push(t);else errs.push('Je n’ai pas réussi à lire les photos.')}else errs.push('Pour une photo : ouvre-la dans Photos, appuie longuement sur le texte, « Tout sélectionner », « Copier », puis colle-le avec le bouton Texte.')}
 return{t:out.join('\n\n').trim(),errs}}
/* écran « Nouveau contrôle » : bouton Fichier + lecture de tous les formats */
{const _e=envoyo;envoyo=function(){const r=_e.apply(this,arguments);try{const pg=$('pg'),pt=$('pt');if(pg&&pt&&!$('pf')){
 const b=document.createElement('button');b.className='b3d gold sm';b.id='pf';b.textContent='📄 Fichier';pt.before(b);
 const h=document.createElement('p');h.className='small mu';h.style.margin='6px 0 0';h.textContent='Fichier : PDF, Word, PowerPoint ou texte, depuis l’app Fichiers (par exemple un document téléchargé sur Pronote).';pg.parentNode.after(h);
 const P='Transcris fidèlement tout le texte de cette ou ces pages de cours, dans l’ordre, sans rien ajouter ni résumer. Garde titres, listes, définitions. Si illisible, écris [illisible]. Réponds uniquement avec la transcription.';
 const lire=async(cap,acc)=>{const fs=await pickFiles(cap,acc);if(!fs.length)return;const say=t=>{const m=$('pm');if(m)m.textContent=t};say('Je lis ton cours…');
  const {t,errs}=await readAny(fs,P,say);const show=()=>{const pv=$('pv');if(pv)pv.hidden=false;const ex=$('ex'),cc=$('cc');if(ex&&cc){const n=ex.value.trim().length;cc.textContent=n?n+' caractères':''}};
  if(t&&t.length>20){ED.txt=(ED.txt?ED.txt+'\n\n':'')+t.slice(0,60000);$('ex').value=ED.txt;say(`✓ Cours importé (${t.length.toLocaleString('fr-FR')} caractères).${errs.length?' '+errs[0]:' Tu peux en ajouter d’autres.'}`);snd('ok');show()}
  else{say(errs[0]||'Je n’ai pas réussi à lire. Essaie un autre fichier.');snd('ko');if(errs.some(x=>/colle/.test(x)))show()}};
 $('pf').onclick=()=>lire(false,FILE_ACCEPT);$('pg').onclick=()=>lire(false,'image/*,.txt,.md,text/plain');$('pc').onclick=()=>lire(true,'image/*')}}catch(e){}return r}}
