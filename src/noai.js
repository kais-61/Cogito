/* ===== Cogito sans IA : tout marche, rien de cassé, et un vrai tuteur de méthode pour les devoirs ===== */
let NOAI=false,NOPRO=true;
async function noaiCheck(){try{const sm=await sampler();NOAI=!sm;NOPRO=NOAI||window.AI_PRO===false}catch(e){NOAI=true;NOPRO=true}document.body.classList.toggle('noai',NOAI);document.body.classList.toggle('nopro',NOPRO);noaiClean();return NOAI}
/* on retire ce qui ne marcherait pas sans IA, au lieu d’afficher un bouton qui mène à une erreur */
function noaiClean(){try{if(NOAI){const gf=$('gf');if(gf)gf.remove();const s2=$('s2');if(s2){const r=s2.closest('.crow');if(r)r.remove()}}
 if(NOPRO){['plreg','pplus'].forEach(id=>{const e=$(id);if(e)e.remove()})}}catch(e){}}
try{new MutationObserver(()=>{if(NOAI||NOPRO)noaiClean()}).observe(document.getElementById('app')||document.body,{childList:true,subtree:true})}catch(e){}
{const _b=boot;boot=function(){const r=_b.apply(this,arguments);setTimeout(noaiCheck,300);return r}}
/* correction d’une rédaction : sans IA, on passe directement à l’auto-évaluation guidée (grille + attendus) */
{const _u=aiUnavail;aiUnavail=function(z){if(NOAI)return Promise.resolve(true);return _u.apply(this,arguments)}}
/* fiche complète : sans IA, le cours complet de Cogito, ou un message utile (plus jamais de message technique) */
{const _ff=fullFiche;fullFiche=async function(o){if(!NOAI||(S.ffull||{})[ffKey(o.key)])return _ff.apply(this,arguments);
 const s=o.s||'',C=s&&coursOf(s,o.title);if(C){const tab=o.tab||'fic';view(tab,`<button class="back" id="bk">← Retour</button><p class="wh2" style="margin:0">${esc(o.sub||s)}</p><h1 class="wh">${esc(o.title)}</h1><div class="card ffc">${coursHtml(C)}</div>`);$('bk').onclick=o.back;window.scrollTo(0,0);return}
 view(o.tab||'fic',`<button class="back" id="bk">← Retour</button><h1 class="wh">${esc(o.title)}</h1><div class="card">${coach('Cette fiche n’est pas encore dans Cogito. Ajoute ton cours dans Agenda → Contrôles (PDF, Word, PowerPoint ou texte) : je te prépare les questions et le programme de révision.')}<button class="b3d gold" id="gc">Ajouter mon cours</button></div>`);$('bk').onclick=o.back;$('gc').onclick=()=>{DSEG='ctl';ED={};envoyo()}}}

/* ---------- Le tuteur de méthode (sans IA) ---------- */
const MT={
 philoDiss:{n:'Dissertation de philosophie',st:[
  ['Analyser le sujet','Recopie le sujet et entoure chaque mot important. Pour chacun, écris une définition simple, puis une définition plus précise. Repère ce que le sujet suppose sans le dire.',['J’ai défini chaque terme du sujet','J’ai reformulé la question avec mes mots','J’ai repéré au moins deux sens possibles d’un mot clé']],
  ['Trouver le problème','Une problématique, c’est une tension : deux réponses qui semblent vraies toutes les deux. Écris « D’un côté… mais d’un autre côté… », puis transforme-le en une vraie question.',['J’ai deux réponses opposées et défendables','Ma problématique n’est pas juste le sujet recopié']],
  ['Chercher les arguments et les auteurs','Pour chaque réponse possible, trouve deux arguments, un auteur du cours et un exemple précis (vie courante, histoire, science, art). Regarde les notions utiles en bas de cette page.',['Au moins deux auteurs mobilisés','Un exemple concret par grande partie']],
  ['Faire le plan','Trois parties qui avancent : I. la réponse la plus évidente, II. ses limites, III. un dépassement qui répond vraiment au problème. Chaque partie a deux ou trois sous-parties (argument, auteur, exemple).',['Mes parties répondent toutes à la problématique','La partie III n’est pas un « juste milieu » mou']],
  ['Rédiger l’introduction','Accroche (un exemple ou une situation), définition des termes, problématique, annonce du plan. Rédige-la entièrement au brouillon.',['Accroche','Définitions','Problématique','Annonce du plan']],
  ['Rédiger et conclure','Une idée par paragraphe : affirmation, explication, auteur, exemple, petite conclusion. Une transition entre chaque partie. Conclusion : réponse claire à la problématique, sans idée nouvelle.',['Transitions entre les parties','La conclusion répond à la question','Relecture de l’orthographe (10 minutes)']]]},
 philoExpl:{n:'Explication de texte',st:[
  ['Lire et trouver la thèse','Lis le texte trois fois. Écris en une phrase ce que l’auteur veut montrer (sa thèse) et contre quelle idée il s’oppose.',['Thèse en une phrase','Idée combattue repérée']],
  ['Découper le texte','Repère les grands moments du texte grâce aux connecteurs (mais, donc, car, ainsi). Donne un titre à chaque partie, avec les numéros de lignes.',['2 ou 3 parties avec leurs lignes','Un titre par partie']],
  ['Expliquer ligne à ligne','Pour chaque phrase importante : que dit-elle ? pourquoi l’auteur la dit ? quel exemple l’illustre ? Définis les mots clés. Cite le texte entre guillemets.',['Chaque citation est expliquée, pas seulement recopiée','Les mots clés sont définis']],
  ['Discuter (intérêt du texte)','Montre l’intérêt de la thèse, puis une limite ou une objection, avec un autre auteur du cours.',['Un intérêt','Une limite ou objection argumentée']],
  ['Introduction et conclusion','Intro : thème, problème, thèse, plan du texte. Conclusion : ce que le texte a montré et pourquoi c’est important.',['Intro complète','Conclusion claire']]]},
 sesEC1:{n:'SES · Mobilisation des connaissances (EC1)',st:[
  ['Comprendre la consigne','Repère le verbe : définir, expliquer, montrer, distinguer. « Montrez que » veut dire : prouver, pas discuter.',['J’ai repéré le verbe de la consigne','Je sais combien d’arguments sont attendus']],
  ['Définir les notions','Commence par définir les notions du sujet avec les définitions du cours (en bas de cette page).',['Chaque notion du sujet est définie']],
  ['Construire les arguments','Un paragraphe par argument : idée, explication du mécanisme (cause → conséquence), exemple. Les connecteurs montrent l’enchaînement : « donc », « ce qui entraîne ».',['Au moins deux arguments','Le mécanisme est expliqué, pas juste cité']],
  ['Relire','Vérifie que tu réponds exactement à la question, sans hors sujet.',['Pas de hors sujet','Phrases complètes et vocabulaire du cours']]]},
 sesEC2:{n:'SES · Étude de document (EC2)',st:[
  ['Présenter le document','Nature (tableau, graphique), source, date, champ (qui ? où ?), unité. Exemple : « Ce tableau de l’Insee présente… en 2022, en France. »',['Source, date et unité repérées']],
  ['Lire une donnée avec une phrase type','Choisis une donnée et écris une phrase complète. Pourcentage : « En 2022, selon l’Insee, 25 % des… ». Indice base 100 : « …a augmenté de 20 % entre 2010 et 2020 ».',['Une phrase avec la source, la date, le lieu et la donnée']],
  ['Calculer si on te le demande','Taux de variation = (valeur d’arrivée − valeur de départ) / valeur de départ × 100. Coefficient multiplicateur = arrivée / départ. Écris le calcul, puis une phrase.',['Calcul posé','Résultat interprété en une phrase']],
  ['Dégager la tendance','Évolution générale, rupture éventuelle, comparaison entre deux groupes. Toujours chiffrer.',['Tendance chiffrée','Comparaison si la consigne le demande']]]},
 sesEC3:{n:'SES · Raisonnement sur un dossier (EC3)',st:[
  ['Analyser le sujet','Définis les notions et repère ce qu’on te demande de montrer.',['Notions définies','Ce qu’il faut démontrer est clair']],
  ['Exploiter chaque document','Pour chaque document : l’idée principale et une donnée chiffrée à citer.',['Une idée et une donnée par document']],
  ['Construire le plan','Deux ou trois parties. Chaque partie : idée, explication du cours, donnée du dossier, exemple.',['Chaque document est utilisé au moins une fois','Les connaissances du cours complètent les documents']],
  ['Rédiger','Introduction courte (définitions, annonce), parties, conclusion qui répond au sujet.',['Introduction','Conclusion']]]},
 dissSES:{n:'Dissertation de SES',st:[
  ['Analyser le sujet','Définis les termes, délimite le sujet (lieu, période), repère le type de question.',['Termes définis','Sujet délimité']],
  ['Problématique','Formule la question à laquelle ton devoir répond, en lien avec un débat du cours.',['Problématique claire']],
  ['Plan et arguments','Deux ou trois parties, chaque argument avec un mécanisme, une donnée du dossier et une référence (auteur, théorie).',['Chaque document exploité','Mécanismes expliqués']],
  ['Introduction et conclusion','Accroche chiffrée, définitions, problématique, annonce. Conclusion : bilan et ouverture.',['Intro complète','Conclusion avec bilan']]]},
 hgCompo:{n:'Composition d’histoire-géographie',st:[
  ['Analyser le sujet','Repère les bornes (dates ou espaces) et définis les mots clés. Pourquoi ces dates ?',['Bornes justifiées','Mots clés définis']],
  ['Problématique et plan','Une question qui guide le devoir. Plan chronologique ou thématique, deux ou trois parties.',['Problématique','Plan qui y répond']],
  ['Mobiliser des connaissances précises','Dans chaque partie : dates, acteurs, lieux, chiffres, exemples précis. C’est ce qui fait la note.',['Au moins trois éléments précis par partie']],
  ['Rédiger','Introduction (contexte, définitions, problématique, annonce), parties avec transitions, conclusion. En géographie, un schéma peut compléter.',['Introduction','Transitions','Conclusion']]]},
 hgDoc:{n:'Analyse de document(s) en histoire-géographie',st:[
  ['Présenter le document','Nature, auteur, date, contexte, destinataire. Pourquoi ce document a-t-il été produit ?',['Nature, auteur, date','Contexte expliqué']],
  ['Répondre à la consigne','Prélève des informations (cite entre guillemets) et explique-les avec tes connaissances.',['Citations expliquées','Connaissances personnelles ajoutées']],
  ['Prendre du recul','Montre l’intérêt et les limites du document : point de vue de l’auteur, ce qu’il ne dit pas.',['Une limite du document']]]},
 croquis:{n:'Croquis ou schéma',st:[
  ['Lire le sujet','Repère ce qu’il faut montrer. La légende doit être organisée en parties qui répondent au sujet.',['Légende en 2 ou 3 parties']],
  ['Choisir les figurés','Surfaces (couleurs), points (symboles), lignes (flèches). Une seule signification par figuré.',['Figurés différents et cohérents']],
  ['Réaliser et titrer','Au crayon d’abord, puis en couleur. Un titre, une légende, les noms de lieux écrits proprement.',['Titre','Nomenclature','Soin']]]},
 frComm:{n:'Commentaire de texte (français)',st:[
  ['Lecture et premières impressions','Lis le texte plusieurs fois. Note genre, registre, thème, effet produit sur toi.',['Genre et registre identifiés']],
  ['Repérer les procédés','Figures de style, champs lexicaux, rythme, temps verbaux, ponctuation. Pour chacun : quel effet ?',['Au moins six procédés avec leur effet']],
  ['Projet de lecture et plan','Une question qui guide le commentaire. Deux ou trois axes, chacun avec des sous-parties.',['Projet de lecture','Axes qui y répondent']],
  ['Rédiger','Chaque paragraphe : idée, citation, procédé, interprétation. Intro (présentation, projet, plan), conclusion (bilan, ouverture).',['Citations analysées','Introduction et conclusion']]]},
 frDiss:{n:'Dissertation de français',st:[
  ['Analyser le sujet','Définis les termes, repère la thèse proposée par le sujet.',['Thèse du sujet comprise']],
  ['Problématique et plan','Plan dialectique ou thématique, en lien avec l’œuvre étudiée.',['Plan qui répond à la question']],
  ['Exemples précis','Chaque argument s’appuie sur un passage précis de l’œuvre (scène, citation) et parfois d’autres œuvres.',['Un exemple précis par argument']],
  ['Rédiger','Introduction complète, transitions, conclusion qui répond.',['Intro','Transitions','Conclusion']]]},
 lvWrite:{n:'Expression écrite en langue',st:[
  ['Comprendre la consigne','Type de texte (essay, lettre, article, dialogue), nombre de mots, destinataire, registre.',['Type de texte et longueur repérés']],
  ['Chercher les idées','Écris tes idées directement en langue étrangère, avec le vocabulaire de la séquence.',['3 idées','Vocabulaire du cours réutilisé']],
  ['Organiser','Introduction, deux ou trois paragraphes avec des connecteurs (first, however, moreover / sin embargo, además), conclusion.',['Connecteurs variés']],
  ['Se relire','Conjugaisons, accords, s à la 3e personne, ordre des mots. Compte les mots.',['Relecture grammaire','Nombre de mots respecté']]]},
 lvRead:{n:'Compréhension d’un document en langue',st:[
  ['Première lecture','Repère qui, quoi, où, quand, pourquoi, grâce aux mots transparents et au titre.',['Les 5 questions repérées']],
  ['Répondre précisément','Justifie chaque réponse par une citation courte du texte.',['Chaque réponse est justifiée']],
  ['Vérifier','Réponds dans la langue demandée, avec des phrases complètes.',['Langue de réponse respectée']]]},
 oral:{n:'Oral ou exposé',st:[
  ['Construire le plan','Une problématique, deux ou trois parties, un exemple fort par partie.',['Plan clair']],
  ['Préparer des notes','Des mots clés, pas de phrases entières. Une phrase d’accroche et une conclusion apprises.',['Fiche de mots clés','Accroche et conclusion']],
  ['S’entraîner','Chronomètre-toi à voix haute, deux fois. Regarde le public, parle lentement.',['Deux répétitions chronométrées']]]},
 sci:{n:'Exercice de maths ou de sciences',st:[
  ['Lire l’énoncé','Souligne les données et encadre ce qu’on te demande. Fais un schéma si possible.',['Données soulignées','Question encadrée']],
  ['Trouver l’outil','Quelle formule, propriété ou méthode du cours relie les données à ce qu’on cherche ? Regarde le cours en bas de page.',['J’ai la formule ou la propriété']],
  ['Calculer','Écris la formule, remplace par les valeurs, calcule. Garde les unités.',['Calcul posé','Unités présentes']],
  ['Vérifier et conclure','L’ordre de grandeur est-il logique ? Termine par une phrase réponse.',['Résultat vérifié','Phrase réponse']]]},
 svtDoc:{n:'Exploitation de documents en SVT',st:[
  ['Saisir les données','Pour chaque document : « Je vois que… » avec des valeurs précises.',['Une observation chiffrée par document']],
  ['Interpréter','« J’en déduis que… » : relie chaque observation à une connaissance du cours.',['Une déduction par observation']],
  ['Conclure','Une synthèse qui répond au problème posé.',['Conclusion qui répond au problème']]]},
 learn:{n:'Apprendre sa leçon',st:[
  ['Relire activement','Lis le cours une fois en entier, puis cache-le et dis à voix haute ce dont tu te souviens.',['J’ai essayé de réciter sans regarder']],
  ['S’interroger','Lance les flashcards du chapitre : c’est plus efficace que relire.',['Une série de flashcards faite']],
  ['Revoir demain','Refais les cartes ratées demain : Cogito te les représente au bon moment.',['Rappel prévu pour demain']]]},
 gen:{n:'Méthode générale',st:[
  ['Comprendre la consigne','Reformule la consigne avec tes mots. Que dois-tu rendre exactement ?',['Consigne reformulée']],
  ['Rassembler le cours','Retrouve la partie du cours qui correspond (en bas de cette page).',['Cours relu']],
  ['Faire le travail','Avance étape par étape. Si tu bloques plus de 10 minutes, passe à la suite et reviens après.',['Travail fait']],
  ['Se relire','Vérifie l’orthographe, les unités, et que tu as bien répondu à toutes les questions.',['Relu']]]}};
const LV=/(anglais|espagnol|allemand|italien|amc|llcer|lv)/i;
function mtGuess(d){const s=(d.s||'')+'',t=norm(d.t||'');
 if(/apprendre|reviser|revoir|lecon|par coeur|connaitre|savoir/.test(t)&&!/dissert|comment|exercice/.test(t))return 'learn';
 if(/oral|expose|presentation/.test(t))return 'oral';
 if(/philo/i.test(s))return /explication|texte/.test(t)?'philoExpl':'philoDiss';
 if(/ses|eco/i.test(s)){if(/ec3|raisonnement|dossier/.test(t))return 'sesEC3';if(/ec2|document|doc |tableau|graphique|statist/.test(t))return 'sesEC2';if(/dissert/.test(t))return 'dissSES';return 'sesEC1'}
 if(/hist|geo/i.test(s)){if(/croquis|schema|carte/.test(t))return 'croquis';if(/compo/.test(t))return 'hgCompo';return /document|analys|etude/.test(t)?'hgDoc':'hgCompo'}
 if(/fran/i.test(s))return /dissert/.test(t)?'frDiss':'frComm';
 if(LV.test(s))return /comprehension|questions|text|read|lire/.test(t)&&!/essay|redig|write|ecri|lettre|mail|article/.test(t)?'lvRead':'lvWrite';
 if(/svt/i.test(s))return /document|exploit/.test(t)?'svtDoc':'sci';
 if(/math|physique|chimie|pc|scient|nsi/i.test(s))return 'sci';
 return 'gen'}
/* le chapitre du cours qui correspond le mieux à l’énoncé */
function mtChap(s,text){const ws=new Set(norm(text||'').split(' ').filter(w=>w.length>=5&&!STOP.has(w)));let best=null,bs=0;
 for(const c of allChaps(s)){const C=coursOf(s,c.t);const blob=norm(c.t+' '+(C?[C.e||'',...(C.d||[]).map(x=>x[0]),...(C.r||[]).map(x=>x[0])].join(' '):''));let n=0;ws.forEach(w=>{if(blob.includes(w.slice(0,6)))n++});if(norm(c.t).split(' ').some(w=>w.length>=5&&ws.has(w)))n+=2;if(n>bs){bs=n;best=c.t}}
 if(bs>=2)return best;const cc=typeof curChap==='function'?curChap(s):null;return Array.isArray(cc)?cc[0]:cc||null}
function methodTutor(d){const id=String(d.id);S.mt=S.mt||{};const M0=S.mt[id]||(S.mt[id]={m:mtGuess(d),c:{},n:{}});const M=MT[M0.m]||MT.gen;
 const s=d.s||S.mats[0],ch=d.t?mtChap(s,d.t):null,C=ch&&coursOf(s,ch),exs=ch&&typeof exosOf==='function'?exosOf(s,ch):[];
 const done=M.st.reduce((a,st,i)=>a+st[2].filter((_,j)=>M0.c[i+'.'+j]).length,0),tot=M.st.reduce((a,st)=>a+st[2].length,0),pc=Math.round(done/tot*100);
 const help=C?`<div class="card"><p class="lab2">Utile pour ce devoir · ${esc(ch)}</p>${(C.d||[]).slice(0,4).map(x=>`<p class="mtd"><b>${esc(x[0])}</b> : ${esc(x[1])}</p>`).join('')}${(C.r||[]).length?`<p class="lab2" style="margin-top:10px">Références à citer</p>${C.r.slice(0,4).map(x=>`<p class="mtd"><b>${esc(x[0])}</b> : ${esc(x[1])}</p>`).join('')}`:''}<div class="row" style="gap:8px;margin-top:8px"><button class="b3d white sm" id="mtc" style="flex:1;margin:0">Le cours complet</button>${exs.length?`<button class="b3d white sm" id="mtx" style="flex:1;margin:0">Un exercice corrigé</button>`:''}</div></div>`:'';
 view('env',`<button class="back" id="bk">← Devoirs</button><p class="wh2" style="margin:0">${d.free?'Exercice libre':esc(s)+(d.d?' · '+esc(countdown(d.d)):'')}</p><h1 class="wh" style="font-size:24px">On le fait ensemble</h1>
 ${d.t?`<p class="wh2 small" style="margin:-4px 0 10px">« ${esc(String(d.t).slice(0,160))}${String(d.t).length>160?'…':''} »</p>`:''}
 <div class="card"><div class="crow" style="margin:0"><span class="nm2"><b>Méthode : ${esc(M.n)}</b><small class="mu" style="display:block">${pc} % des étapes cochées</small></span><button class="linkb" id="mtch">Changer</button></div><i class="mtbar"><u style="width:${pc}%"></u></i>${d.free?`<div class="tsub" style="margin-top:8px">${S.mats.map(m=>`<button class="chip ${s===m?'on':''}" data-mts="${esc(m)}">${esc(m)}</button>`).join('')}</div>`:''}</div>
 ${M.st.map((st,i)=>{const ok=st[2].every((_,j)=>M0.c[i+'.'+j]);return `<div class="card mtst ${ok?'ok':''}"><p class="mtn"><span>${i+1}</span>${esc(st[0])}</p><p class="mtt">${esc(st[1])}</p>${st[2].map((c,j)=>`<button class="mtck ${M0.c[i+'.'+j]?'on':''}" data-ck="${i}.${j}"><i></i>${esc(c)}</button>`).join('')}<textarea class="mtnote" data-nt="${i}" rows="2" placeholder="Mes notes pour cette étape…">${esc(M0.n[i]||'')}</textarea></div>`}).join('')}
 ${help}${d.free?'':`<button class="b3d gold" id="mtok">${pc===100?'J’ai fini : valider mon devoir':'Valider mon devoir'}</button>`}`);
 $('bk').onclick=()=>{TUT=null;devoirsTab()};
 A.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{const k=b.dataset.ck;M0.c[k]=!M0.c[k];save();snd(M0.c[k]?'ok':'tap');const y=window.scrollY;methodTutor(d);window.scrollTo(0,y)});
 A.querySelectorAll('[data-nt]').forEach(t=>t.oninput=()=>{M0.n[t.dataset.nt]=t.value.slice(0,2000);clearTimeout(t._t);t._t=setTimeout(save,500)});
 A.querySelectorAll('[data-mts]').forEach(b=>b.onclick=()=>{d.s=b.dataset.mts;M0.m=mtGuess(d);save();methodTutor(d)});
 $('mtch').onclick=()=>{const o=overlay(`<div class="box pop" style="text-align:left"><h2 style="margin:0 0 8px;font:800 20px var(--fd);color:#1d1640">Quel type de devoir ?</h2>${Object.entries(MT).map(([k,v])=>`<button class="frow" data-mm="${k}" style="width:100%"><span class="nm2">${esc(v.n)}</span></button>`).join('')}<button class="linkb" id="mmx" style="display:block;margin:8px auto 0;color:var(--mu)">Fermer</button></div>`);o.querySelectorAll('[data-mm]').forEach(b=>b.onclick=()=>{M0.m=b.dataset.mm;M0.c={};save();o.remove();methodTutor(d)});o.querySelector('#mmx').onclick=()=>o.remove()};
 if($('mtc'))$('mtc').onclick=()=>ficheScreen(s,ch,()=>methodTutor(d),'env');
 if($('mtx'))$('mtx').onclick=()=>exoView(s,ch,0,()=>methodTutor(d));
 if($('mtok'))$('mtok').onclick=async()=>{const dv=(S.devoirs||[]).find(x=>String(x.id)===id);if(!dv)return devoirsTab();const ok=await devoirProof(dv);if(ok){dv.done=true;dv.dd=day();try{markDone('pd'+dv.id)}catch(e){}save();toast('Devoir validé ✓');snd('win')}devoirsTab()};
 window.scrollTo(0,0)}
/* sans IA, « M’aider à le faire » ouvre le tuteur de méthode */
{const _tv=tutorView;tutorView=async function(id){if(!NOAI)return _tv.apply(this,arguments);const d=tutorDev(id);if(!d)return devoirsTab();TUT=d.id;return methodTutor(d)}}
