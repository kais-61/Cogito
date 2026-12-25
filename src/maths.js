/* ===== Mathématiques : chapitres officiels + exercices générés à l’infini, corrigés automatiquement =====
   Sur téléphone, pas de longues rédactions : réponses courtes (nombre, fraction) ou QCM, comme la partie
   « automatismes » de l’épreuve anticipée de 1re. Les démonstrations se font sur papier et se corrigent en photo. */
COL['Maths']='#1D4ED8';DESC['Maths']='Mathématiques';
['3','2'].forEach(n=>{if(!BASE[n].includes('Maths'))BASE[n].splice(1,0,'Maths')});if(!SPE.includes('Maths'))SPE.unshift('Maths');
try{const i=SUBJ_RULES.findIndex(r=>String(r[0])===String(/math/));if(i>=0)SUBJ_RULES[i]=[/math/,'Maths']}catch(e){}
const M=(t,f,c)=>[t,f,c||[]];
CH['Maths:3']=[
 M('Nombres et calculs : fractions, puissances, racines','Calculer avec des fractions, des puissances (de 10), des racines carrées ; notation scientifique.',[['a/b + c/d = ?','(a×d + c×b) / (b×d), puis on simplifie.'],['10³ × 10⁴ = ?','10⁷.']]),
 M('Arithmétique : diviseurs, nombres premiers','Multiples, diviseurs, nombres premiers, décomposition en facteurs premiers, fractions irréductibles.',[['Qu’est-ce qu’un nombre premier ?','Un nombre qui a exactement deux diviseurs : 1 et lui-même.']]),
 M('Calcul littéral et équations','Développer, factoriser, identités remarquables, équations du premier degré et produit nul.',[['(a + b)² = ?','a² + 2ab + b².'],['Équation produit nul : A × B = 0 si… ?','A = 0 ou B = 0.']]),
 M('Fonctions linéaires et affines','Notion de fonction, image, antécédent ; fonctions linéaires f(x) = ax et affines f(x) = ax + b.',[['Forme d’une fonction affine ?','f(x) = ax + b.'],['Que représente a ?','Le coefficient directeur (la pente).']]),
 M('Proportionnalité et pourcentages','Proportionnalité, vitesse, ratios, pourcentages, augmentations et baisses.',[['Augmenter de 20 %, c’est multiplier par… ?','1,2.']]),
 M('Statistiques et probabilités','Moyenne, médiane, étendue ; probabilité d’un événement, expériences à deux épreuves.',[['Qu’est-ce que la médiane ?','La valeur qui partage la série ordonnée en deux moitiés.']]),
 M('Géométrie : Pythagore, Thalès, trigonométrie','Théorème de Pythagore et réciproque, théorème de Thalès, cosinus, sinus, tangente.',[['Théorème de Pythagore ?','Dans un triangle rectangle, hypoténuse² = somme des carrés des deux autres côtés.'],['cos = ?','Côté adjacent / hypoténuse.']]),
 M('Transformations, grandeurs et mesures','Symétries, rotations, translations, homothéties ; aires, volumes, conversions.',[['Volume d’un cylindre ?','π × r² × h.']]),
 M('Algorithmique et programmation','Scratch : variables, boucles, conditions, blocs personnalisés.',[['À quoi sert une boucle ?','À répéter des instructions.']])];
CH['Maths:2']=[
 M('Automatismes','Calcul mental et réflexes : fractions, pourcentages, évolutions, puissances, lecture graphique (sans calculatrice).',[]),
 M('Vocabulaire ensembliste et logique','Ensembles, appartenance, intervalles, implication, contre-exemple.',[['Que signifie x ∈ [2 ; 5] ?','2 ≤ x ≤ 5.']]),
 M('Arithmétique','Multiples, diviseurs, nombres pairs et impairs, nombres premiers.',[['Un nombre pair s’écrit… ?','2k avec k entier.']]),
 M('Nombres réels','Ensembles de nombres, intervalles, valeur absolue, puissances et racines.',[['Valeur absolue de −3 ?','3.']]),
 M('Algèbre','Calcul littéral, identités remarquables, équations et inéquations, signe d’un produit.',[['(a − b)(a + b) = ?','a² − b².']]),
 M('Vecteurs et problèmes de géométrie','Vecteurs, coordonnées, colinéarité, milieu, distance dans un repère orthonormé.',[['Coordonnées du vecteur AB ?','(xB − xA ; yB − yA).']]),
 M('Droites du plan','Équations de droites, coefficient directeur, droites parallèles, systèmes.',[['Coefficient directeur de (AB) ?','(yB − yA) / (xB − xA).']]),
 M('Représentation algébrique et graphique des fonctions','Image, antécédent, courbe, fonctions de référence (carré, inverse, racine, cube).',[['Courbe de la fonction carré ?','Une parabole.']]),
 M('Variations et extrémums d’une fonction','Croissance, décroissance, tableau de variations, maximum et minimum.',[['Que montre un tableau de variations ?','Où la fonction croît, décroît, et ses extremums.']]),
 M('Information chiffrée et statistique descriptive','Proportions, pourcentages, évolutions successives et réciproques, moyenne, médiane, écart type.',[['Coefficient multiplicateur d’une baisse de 25 % ?','0,75.']]),
 M('Croisement de deux variables qualitatives','Tableaux croisés d’effectifs, fréquences conditionnelles et marginales.',[]),
 M('Probabilités et échantillonnage','Loi de probabilité, événements, réunion et intersection, fluctuation d’échantillonnage.',[['P(A ∪ B) = ?','P(A) + P(B) − P(A ∩ B).']]),
 M('Algorithmique et programmation','Python : variables, conditions, boucles, fonctions.',[])];
CH['Maths:1']=[
 M('Automatismes (épreuve anticipée)','Questions courtes sans calculatrice : 6 points de l’épreuve anticipée de juin.',[]),
 M('Suites numériques','Suites arithmétiques et géométriques, sens de variation, sommes.',[['Suite arithmétique : uₙ = ?','u₀ + n × r.'],['Suite géométrique : uₙ = ?','u₀ × qⁿ.']]),
 M('Équations, fonctions polynômes du second degré','Discriminant, racines, forme canonique, signe du trinôme.',[['Discriminant ?','Δ = b² − 4ac.'],['Si Δ < 0 ?','Pas de racine réelle.']]),
 M('Dérivation','Nombre dérivé, tangente, fonctions dérivées, variations.',[['Dérivée de xⁿ ?','n × xⁿ⁻¹.'],['Équation de la tangente en a ?','y = f′(a)(x − a) + f(a).']]),
 M('Fonction exponentielle','Définition, propriétés algébriques, dérivée, variations.',[['exp(a + b) = ?','exp(a) × exp(b).'],['Dérivée de eˣ ?','eˣ.']]),
 M('Fonctions trigonométriques','Cercle trigonométrique, radian, cosinus et sinus, valeurs remarquables.',[['cos(π/3) = ?','1/2.']]),
 M('Calcul vectoriel et produit scalaire','Produit scalaire, orthogonalité, formule d’Al-Kashi.',[['u·v en coordonnées ?','xx′ + yy′.']]),
 M('Géométrie repérée','Équations de droites (vecteur normal), équations de cercles.',[['Équation du cercle de centre (a ; b) et de rayon r ?','(x − a)² + (y − b)² = r².']]),
 M('Probabilités conditionnelles et indépendance','Probabilité conditionnelle, arbres pondérés, formule des probabilités totales.',[['P(A ∩ B) = ?','P(A) × P_A(B).']]),
 M('Variables aléatoires réelles','Loi d’une variable aléatoire, espérance, variance, écart type.',[['Espérance ?','La somme des xᵢ × P(X = xᵢ).']]),
 M('Algorithmique et programmation','Python : listes, boucles, fonctions, simulations.',[])];
CH['Maths:T']=[
 M('Combinatoire et dénombrement','Factorielle, k-uplets, arrangements, combinaisons, triangle de Pascal.',[['Nombre de combinaisons de k parmi n ?','n! / (k!(n − k)!).']]),
 M('Vecteurs, droites et plans de l’espace','Vecteurs de l’espace, colinéarité, coplanarité, positions relatives.',[]),
 M('Orthogonalité et distances dans l’espace','Produit scalaire dans l’espace, projeté orthogonal, vecteur normal.',[]),
 M('Représentations paramétriques et équations cartésiennes','Représentation paramétrique d’une droite, équation cartésienne d’un plan.',[['Équation cartésienne d’un plan de vecteur normal (a ; b ; c) ?','ax + by + cz + d = 0.']]),
 M('Suites : récurrence et limites','Raisonnement par récurrence, limites de suites, suites monotones et bornées.',[['Limite de qⁿ si 0 < q < 1 ?','0.']]),
 M('Limites des fonctions','Limites en l’infini et en un réel, asymptotes, croissances comparées.',[]),
 M('Compléments sur la dérivation','Dérivée d’une composée, dérivée seconde, convexité, point d’inflexion.',[['Dérivée de e^(u) ?','u′ × e^(u).']]),
 M('Continuité des fonctions','Continuité, théorème des valeurs intermédiaires.',[]),
 M('Fonction logarithme','Logarithme népérien, propriétés algébriques, dérivée, limites.',[['ln(ab) = ?','ln(a) + ln(b).'],['Dérivée de ln(x) ?','1/x.']]),
 M('Fonctions sinus et cosinus','Dérivées, parité, périodicité, variations.',[['Dérivée de sin ?','cos.']]),
 M('Primitives et équations différentielles','Primitives usuelles, équations y′ = ay et y′ = ay + b.',[['Solutions de y′ = ay ?','y = C × e^(ax).']]),
 M('Calcul intégral','Intégrale et aire, primitives, linéarité, valeur moyenne, intégration par parties.',[]),
 M('Loi binomiale','Succession d’épreuves indépendantes, schéma de Bernoulli, loi binomiale.',[['Espérance d’une loi binomiale B(n ; p) ?','n × p.']]),
 M('Sommes de variables aléatoires et concentration','Linéarité de l’espérance, variance d’une somme, inégalité de Bienaymé-Tchebychev, loi des grands nombres.',[]),
 M('Algorithmique et programmation','Python : listes, récursivité, algorithmes sur les suites et les probabilités.',[])];
/* ---------- outils ---------- */
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),rnz=(a,b)=>{let x=0;while(!x)x=ri(a,b);return x},rp=a=>a[Math.floor(Math.random()*a.length)];
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const fr=(p,q)=>{if(q<0){p=-p;q=-q}const g=gcd(p,q);p/=g;q/=g;return q===1?String(p):p+'/'+q};
const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹','-':'⁻'};const sup=n=>String(n).split('').map(c=>SUP[c]||c).join('');
const fx=n=>String(n).replace('.',',').replace(/^-/,'−');const sg=n=>n<0?'− '+fx(-n):'+ '+fx(n);
const mono=(a,x)=>a===1?x:a===-1?'−'+x:fx(a)+x;
const Q=(q,a,e)=>({t:'short',q,a:String(a),e,num:1});
const C=(q,ok,bad,e)=>{const o=shuf([ok,...bad.filter((b,i,s)=>b!==ok&&s.indexOf(b)===i)].slice(0,4));return{t:'qcm',q,o,i:o.indexOf(ok),a:ok,e}};
/* ---------- générateurs par chapitre ---------- */
const G3={
 'Nombres et calculs : fractions, puissances, racines':[
  ()=>{const b=rp([2,3,4,5,6]),d=rp([2,3,4,6,8]),a=ri(1,b+2),c=ri(1,d+2);return Q(`Calcule et simplifie : ${a}/${b} + ${c}/${d}`,fr(a*d+c*b,b*d),`${a}/${b} + ${c}/${d} = ${a*d+c*b}/${b*d} = ${fr(a*d+c*b,b*d)}`)},
  ()=>{const a=ri(2,7),b=ri(2,9),c=ri(2,6),d=ri(2,9);return Q(`Calcule et simplifie : ${a}/${b} × ${c}/${d}`,fr(a*c,b*d),`On multiplie les numérateurs et les dénominateurs : ${a*c}/${b*d} = ${fr(a*c,b*d)}`)},
  ()=>{const m=ri(2,6),n=ri(2,6);return Q(`10${sup(m)} × 10${sup(n)} = 10 puissance… ?`,m+n,`On additionne les exposants : ${m} + ${n} = ${m+n}`)},
  ()=>{const m=ri(5,9),n=ri(1,4);return Q(`2${sup(m)} ÷ 2${sup(n)} = 2 puissance… ?`,m-n,`On soustrait les exposants : ${m} − ${n} = ${m-n}`)},
  ()=>{const r=ri(2,15);return Q(`√${r*r} = ?`,r,`${r} × ${r} = ${r*r}`)}],
 'Arithmétique : diviseurs, nombres premiers':[
  ()=>{const g=ri(2,9),a=g*rp([2,3,5,7]),b=g*rp([4,9,11,13]);return Q(`Quel est le plus grand diviseur commun de ${a} et ${b} ?`,gcd(a,b),`PGCD(${a} ; ${b}) = ${gcd(a,b)}`)},
  ()=>{const ok=rp([13,17,19,23,29,31,37,41,43,47]);return C('Lequel de ces nombres est premier ?',String(ok),[String(rp([21,27,33,39])),String(rp([15,25,35,45])),String(rp([49,51,57,91]))],`${ok} n’a que deux diviseurs : 1 et ${ok}.`)},
  ()=>{const a=ri(2,5),b=ri(2,5),p=a*b*rp([2,3]);const q=a*b*rp([5,7]);return Q(`Écris ${p}/${q} sous forme irréductible`,fr(p,q),`On divise par ${gcd(p,q)} : ${fr(p,q)}`)}],
 'Calcul littéral et équations':[
  ()=>{const a=rnz(-5,6),x=ri(-6,8),b=ri(-9,9),c=a*x+b;return Q(`Résous : ${mono(a,'x')} ${sg(b)} = ${fx(c)}. x = ?`,x,`${mono(a,'x')} = ${fx(c-b)} donc x = ${fx(c-b)} ÷ ${fx(a)} = ${fx(x)}`)},
  ()=>{const a=ri(1,6),b=ri(1,6);return C(`Développe (x + ${a})(x + ${b}) :`,`x² + ${a+b}x + ${a*b}`,[`x² + ${a*b}x + ${a+b}`,`x² + ${a+b}x + ${a+b}`,`2x + ${a*b}`],`x² + ${b}x + ${a}x + ${a*b} = x² + ${a+b}x + ${a*b}`)},
  ()=>{const a=ri(2,9);return C(`Factorise x² − ${a*a} :`,`(x − ${a})(x + ${a})`,[`(x − ${a})²`,`(x + ${a})²`,`x(x − ${a*a})`],`a² − b² = (a − b)(a + b)`)},
  ()=>{const a=ri(1,7),b=ri(1,7);return C(`Solutions de (x − ${a})(x + ${b}) = 0 :`,`x = ${a} ou x = −${b}`,[`x = −${a} ou x = ${b}`,`x = ${a} ou x = ${b}`,`x = ${a*b}`],'Un produit est nul si l’un de ses facteurs est nul.')}],
 'Fonctions linéaires et affines':[
  ()=>{const a=rnz(-5,5),b=ri(-8,8),x=ri(-4,6);return Q(`f(x) = ${mono(a,'x')} ${sg(b)}. Calcule f(${fx(x)}).`,a*x+b,`f(${fx(x)}) = ${fx(a)} × ${fx(x)} ${sg(b)} = ${fx(a*x+b)}`)},
  ()=>{const a=rnz(-4,5),x=ri(-5,5),y=a*x;return Q(`f est linéaire et f(${fx(x||1)}) = ${fx(a*(x||1))}. Quel est son coefficient a ?`,a,`a = ${fx(a*(x||1))} ÷ ${fx(x||1)} = ${fx(a)}`)},
  ()=>{const a=rnz(-4,4),b=ri(-6,6),y=ri(-6,10);const x=(y-b)/a;if(!Number.isInteger(x))return G3['Fonctions linéaires et affines'][0]();return Q(`f(x) = ${mono(a,'x')} ${sg(b)}. Quel est l’antécédent de ${fx(y)} ?`,x,`On résout ${mono(a,'x')} ${sg(b)} = ${fx(y)} : x = ${fx(x)}`)}],
 'Proportionnalité et pourcentages':[
  ()=>{const p=rp([10,20,25,50]),v=rp([40,60,80,120,200]);return Q(`Combien font ${p} % de ${v} ?`,v*p/100,`${v} × ${p}/100 = ${fx(v*p/100)}`)},
  ()=>{const t=rp([10,20,25,30,50]),v=rp([20,40,60,80,100]);return Q(`Un article à ${v} € augmente de ${t} %. Nouveau prix (en €) ?`,v*(1+t/100),`${v} × ${fx(1+t/100)} = ${fx(v*(1+t/100))}`)},
  ()=>{const v=rp([30,45,60,90]),h=rp([2,3,4]);return Q(`Une voiture roule à ${v} km/h pendant ${h} h. Distance parcourue (km) ?`,v*h,`d = v × t = ${v} × ${h}`)}],
 'Statistiques et probabilités':[
  ()=>{const L=[ri(5,15),ri(5,15),ri(5,15),ri(5,15)];const s=L.reduce((a,b)=>a+b,0);L[3]+=(4-s%4)%4;const m=L.reduce((a,b)=>a+b,0)/4;return Q(`Moyenne de : ${L.join(' ; ')} ?`,m,`(${L.join(' + ')}) ÷ 4 = ${fx(m)}`)},
  ()=>{const r=ri(1,6),b=ri(1,6);return Q(`Une urne contient ${r} boules rouges et ${b} bleues. Probabilité de tirer une rouge (fraction) ?`,fr(r,r+b),`${r} cas favorables sur ${r+b} : ${fr(r,r+b)}`)},
  ()=>{const L=Array.from({length:5},()=>ri(1,20)).sort((a,b)=>a-b);return Q(`Médiane de la série ordonnée ${L.join(' ; ')} ?`,L[2],'Avec 5 valeurs, la médiane est la 3e.')}],
 'Géométrie : Pythagore, Thalès, trigonométrie':[
  ()=>{const [a,b,c]=rp([[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15]]);return Q(`Triangle rectangle : les côtés de l’angle droit mesurent ${a} et ${b}. Longueur de l’hypoténuse ?`,c,`√(${a}² + ${b}²) = √${a*a+b*b} = ${c}`)},
  ()=>C('Dans un triangle rectangle, le cosinus d’un angle aigu est égal à :','côté adjacent / hypoténuse',['côté opposé / hypoténuse','côté opposé / côté adjacent','hypoténuse / côté adjacent'],'CAH : Cos = Adjacent / Hypoténuse.'),
  ()=>{const k=rp([2,3,4]),a=ri(2,6);return Q(`Configuration de Thalès : AM/AB = 1/${k} et AB = ${a*k} cm. Combien mesure AM (cm) ?`,a,`AM = ${a*k} ÷ ${k} = ${a}`)}],
 'Transformations, grandeurs et mesures':[
  ()=>{const a=ri(2,9),b=ri(2,9),c=ri(2,9);return Q(`Volume d’un pavé de ${a} cm × ${b} cm × ${c} cm (en cm³) ?`,a*b*c,`${a} × ${b} × ${c}`)},
  ()=>{const k=rp([2,3]);return C(`Une homothétie de rapport ${k} multiplie les aires par :`,String(k*k),[String(k),String(2*k),String(k*k*k)],'Les aires sont multipliées par k².')},
  ()=>{const v=ri(2,9);return Q(`${v} m³ = combien de litres ?`,v*1000,'1 m³ = 1 000 L')}]};
const G2={
 'Automatismes':[],
 'Arithmétique':[()=>{const n=ri(10,99)*2+1;return C(`${n} est :`,'impair',['pair','divisible par 2','un multiple de 4'],`${n} = 2 × ${(n-1)/2} + 1`)},...G3['Arithmétique : diviseurs, nombres premiers']],
 'Nombres réels':[()=>{const a=ri(-9,-1);return Q(`|${fx(a)}| = ?`,-a,'La valeur absolue est la distance à 0.')},()=>{const a=ri(2,6),b=ri(2,6);return Q(`√${a*a} × √${b*b} = ?`,a*b,`${a} × ${b}`)},()=>{const n=ri(2,5);return Q(`Écris 0,${'0'.repeat(n-1)}3 sous la forme 3 × 10 puissance… (donne l’exposant)`,-n,`0,${'0'.repeat(n-1)}3 = 3 × 10${sup(-n)}`)}],
 'Algèbre':[...G3['Calcul littéral et équations'],()=>{const a=ri(1,6);return C(`(x + ${a})² = ?`,`x² + ${2*a}x + ${a*a}`,[`x² + ${a*a}`,`x² + ${a}x + ${a*a}`,`x² + ${2*a}x + ${2*a}`],'(a + b)² = a² + 2ab + b²')}],
 'Vecteurs et problèmes de géométrie':[
  ()=>{const xa=ri(-5,5),ya=ri(-5,5),xb=ri(-5,5),yb=ri(-5,5);return C(`A(${xa} ; ${ya}) et B(${xb} ; ${yb}). Coordonnées du vecteur AB ?`,`(${xb-xa} ; ${yb-ya})`,[`(${xa-xb} ; ${ya-yb})`,`(${xb+xa} ; ${yb+ya})`,`(${yb-ya} ; ${xb-xa})`],'AB(xB − xA ; yB − yA)')},
  ()=>{const [dx,dy,d]=rp([[3,4,5],[6,8,10],[5,12,13]]);const xa=ri(-3,3),ya=ri(-3,3);return Q(`A(${xa} ; ${ya}) et B(${xa+dx} ; ${ya+dy}). Distance AB ?`,d,`√(${dx}² + ${dy}²) = ${d}`)},
  ()=>{const xa=ri(-6,6)*2,xb=ri(-6,6)*2,ya=ri(-6,6)*2,yb=ri(-6,6)*2;return C(`Milieu de [AB] avec A(${xa} ; ${ya}) et B(${xb} ; ${yb}) ?`,`(${(xa+xb)/2} ; ${(ya+yb)/2})`,[`(${xb-xa} ; ${yb-ya})`,`(${xa+xb} ; ${ya+yb})`,`(${(xb-xa)/2} ; ${(yb-ya)/2})`],'Milieu : ((xA + xB)/2 ; (yA + yB)/2)')}],
 'Droites du plan':[()=>{const xa=ri(-4,2),xb=xa+rp([1,2,4]),m=rnz(-3,3),ya=ri(-5,5),yb=ya+m*(xb-xa);return Q(`Coefficient directeur de la droite passant par A(${xa} ; ${ya}) et B(${xb} ; ${yb}) ?`,m,`(${yb} − ${ya}) / (${xb} − ${xa}) = ${m}`)},()=>{const m=rnz(-4,4),p=ri(-6,6),x=ri(-3,3);return Q(`La droite d’équation y = ${mono(m,'x')} ${sg(p)} passe par le point d’abscisse ${x}. Son ordonnée ?`,m*x+p,`y = ${fx(m)} × ${fx(x)} ${sg(p)}`)},()=>{const m=rnz(-4,4);return C(`Une droite parallèle à y = ${mono(m,'x')} + 1 a pour coefficient directeur :`,String(m),[String(-m),String(m+1),fx(1/m===Infinity?2:-1)],'Deux droites parallèles ont le même coefficient directeur.')}],
 'Représentation algébrique et graphique des fonctions':[()=>{const x=ri(-9,9);return Q(`f(x) = x². Calcule f(${fx(x)}).`,x*x,`(${fx(x)})² = ${x*x}`)},()=>{const a=ri(2,9);return C(`Antécédents de ${a*a} par f(x) = x² :`,`${a} et −${a}`,[`${a} seulement`,`${a*a}`,`aucun`],'x² = a² a deux solutions : a et −a.')},()=>C('La courbe de la fonction inverse s’appelle :','une hyperbole',['une parabole','une droite','une sinusoïde'],'f(x) = 1/x : hyperbole.')],
 'Variations et extrémums d’une fonction':[()=>{const a=rnz(-5,5);return C(`f(x) = ${mono(a,'x')} + 2 est :`,a>0?'croissante':'décroissante',[a>0?'décroissante':'croissante','constante','croissante puis décroissante'],`Le coefficient directeur ${fx(a)} est ${a>0?'positif':'négatif'}.`)},()=>C('La fonction carré est décroissante sur :',']−∞ ; 0]',['[0 ; +∞[','ℝ','[−1 ; 1]'],'Elle décroît jusqu’à 0 puis croît.')]
 ,'Information chiffrée et statistique descriptive':[
  ()=>{const t=rp([10,20,25,30,40]);return Q(`Coefficient multiplicateur associé à une baisse de ${t} % ?`,1-t/100,`1 − ${t}/100 = ${fx(1-t/100)}`)},
  ()=>{const [a,b]=rp([[10,10],[20,10],[50,20],[10,20]]);const g=Math.round(((1+a/100)*(1+b/100)-1)*10000)/100;return Q(`Une hausse de ${a} % suivie d’une hausse de ${b} %, c’est une hausse globale de combien de % ?`,g,`${fx(1+a/100)} × ${fx(1+b/100)} = ${fx(1+g/100)}, soit +${fx(g)} %`)},
  ()=>{const p=rp([25,50,20]);return C(`Une baisse de ${p} % est compensée par une hausse de :`,`${fx(Math.round(p/(100-p)*10000)/100)} %`,[`${p} %`,`${2*p} %`,`${100-p} %`],`On divise par ${fx(1-p/100)} : taux réciproque = 1/${fx(1-p/100)} − 1.`)}],
 'Probabilités et échantillonnage':[()=>{const a=rp([2,3,4,5]),b=rp([2,3,4]),c=1;return Q(`P(A) = 0,${a}, P(B) = 0,${b} et P(A ∩ B) = 0,1. P(A ∪ B) = ?`,(a+b-1)/10,`0,${a} + 0,${b} − 0,1 = ${fx((a+b-1)/10)}`)},()=>{const p=rp([0.2,0.3,0.4,0.7]);return Q(`P(A) = ${fx(p)}. P(Ā) = ?`,Math.round((1-p)*10)/10,`1 − ${fx(p)}`)}],
 'Vocabulaire ensembliste et logique':[()=>{const a=ri(-5,3),b=a+ri(2,6),x=rp([a-1,a,b,b+1,a+1]);return C(`${x} ∈ [${a} ; ${b}[ ?`,(x>=a&&x<b)?'Vrai':'Faux',[(x>=a&&x<b)?'Faux':'Vrai'],`[${a} ; ${b}[ contient ${a} mais pas ${b}.`)}],
 'Croisement de deux variables qualitatives':[()=>{const f=ri(10,30),g=ri(10,30),fi=ri(2,f-2);return Q(`Dans une classe, ${f} filles et ${g} garçons ; ${fi} filles font du sport. Fréquence des sportives parmi les filles (fraction) ?`,fr(fi,f),`${fi}/${f}`)}]};
G2['Automatismes']=[...G2['Information chiffrée et statistique descriptive'],...G3['Nombres et calculs : fractions, puissances, racines'],...G3['Proportionnalité et pourcentages'],G2['Nombres réels'][2]];
const G1={
 'Suites numériques':[()=>{const u=ri(-5,10),r=rnz(-4,6),n=ri(3,12);return Q(`Suite arithmétique : u₀ = ${u}, raison ${r}. u${String(n).split('').map(c=>'₀₁₂₃₄₅₆₇₈₉'[c]).join('')} = ?`,u+n*r,`u₀ + n × r = ${u} + ${n} × ${fx(r)}`)},()=>{const u=rp([1,2,3]),q=rp([2,3]),n=ri(2,5);return Q(`Suite géométrique : u₀ = ${u}, raison ${q}. u${'₀₁₂₃₄₅'[n]} = ?`,u*q**n,`u₀ × qⁿ = ${u} × ${q}${sup(n)}`)},()=>{const n=rp([10,20,50,100]);return Q(`1 + 2 + … + ${n} = ?`,n*(n+1)/2,`n(n + 1)/2 = ${n} × ${n+1} / 2`)}],
 'Équations, fonctions polynômes du second degré':[()=>{const a=rnz(-3,3),b=ri(-6,6),c=ri(-6,6);return Q(`Discriminant de ${mono(a,'x²')} ${sg(b)}x ${sg(c)} ?`,b*b-4*a*c,`Δ = b² − 4ac = ${b*b} − 4 × ${fx(a)} × ${fx(c)}`)},()=>{const r1=ri(-5,5),r2=ri(-5,5);const b=-(r1+r2),c=r1*r2;return C(`Racines de x² ${sg(b)}x ${sg(c)} :`,r1===r2?`x = ${r1}`:`x = ${Math.min(r1,r2)} et x = ${Math.max(r1,r2)}`,[`x = ${-Math.max(r1,r2)} et x = ${-Math.min(r1,r2)}`,'aucune racine réelle',`x = ${b} et x = ${c}`],`x² ${sg(b)}x ${sg(c)} = (x − (${r1}))(x − (${r2}))`)},()=>{const a=rnz(-3,3),al=ri(-4,4),b=-2*a*al;return Q(`Abscisse du sommet de la parabole y = ${mono(a,'x²')} ${sg(b)}x + 1 ?`,al,`α = −b / (2a) = ${fx(-b)} / ${fx(2*a)}`)}],
 'Dérivation':[()=>{const a=rnz(-4,4),b=ri(-6,6),c=ri(-5,5),x=ri(-3,3);return Q(`f(x) = ${mono(a,'x²')} ${sg(b)}x ${sg(c)}. f′(${x}) = ?`,2*a*x+b,`f′(x) = ${fx(2*a)}x ${sg(b)}, donc f′(${x}) = ${2*a*x+b}`)},()=>{const n=ri(3,7);return C(`Dérivée de x${sup(n)} :`,`${n}x${sup(n-1)}`,[`x${sup(n-1)}`,`${n}x${sup(n)}`,`${n-1}x${sup(n)}`],'(xⁿ)′ = n xⁿ⁻¹')},()=>C('Dérivée de 1/x :','−1/x²',['1/x²','ln x','−1/x'],'(1/x)′ = −1/x²')],
 'Fonction exponentielle':[()=>{const a=ri(1,6),b=ri(1,6);return Q(`e${sup(a)} × e${sup(b)} = e puissance… ?`,a+b,'exp(a) × exp(b) = exp(a + b)')},()=>{const a=ri(4,9),b=ri(1,3);return Q(`e${sup(a)} ÷ e${sup(b)} = e puissance… ?`,a-b,'exp(a) / exp(b) = exp(a − b)')},()=>C('e⁰ = ?','1',['0','e','−1'],'exp(0) = 1')],
 'Fonctions trigonométriques':[()=>{const [x,v]=rp([['π/3','1/2'],['π/6','√3/2'],['π/4','√2/2'],['0','1'],['π/2','0'],['π','−1']]);return C(`cos(${x}) = ?`,v,['1/2','√3/2','√2/2','0','1','−1'].filter(z=>z!==v).sort(()=>Math.random()-.5),'Valeurs remarquables du cercle trigonométrique.')}],
 'Calcul vectoriel et produit scalaire':[()=>{const a=ri(-4,4),b=ri(-4,4),c=ri(-4,4),d=ri(-4,4);return Q(`u(${a} ; ${b}) et v(${c} ; ${d}). u·v = ?`,a*c+b*d,`${a} × ${c} + ${b} × ${d}`)},()=>{const a=ri(1,4),b=ri(1,4);return C(`u(${a} ; ${b}) est orthogonal à :`,`v(${-b} ; ${a})`,[`v(${b} ; ${a})`,`v(${a} ; ${-b})`,`v(${a} ; ${b})`],'u·v = 0')}],
 'Géométrie repérée':[()=>{const a=ri(-4,4),b=ri(-4,4),r=ri(1,6);return C(`Centre et rayon du cercle (x ${sg(-a)})² + (y ${sg(-b)})² = ${r*r} :`,`centre (${a} ; ${b}), rayon ${r}`,[`centre (${-a} ; ${-b}), rayon ${r}`,`centre (${a} ; ${b}), rayon ${r*r}`,`centre (${-a} ; ${-b}), rayon ${r*r}`],'(x − a)² + (y − b)² = r²')}],
 'Probabilités conditionnelles et indépendance':[()=>{const p=rp([0.2,0.4,0.5,0.6]),q=rp([0.5,0.3,0.2]);return Q(`P(A) = ${fx(p)} et P_A(B) = ${fx(q)}. P(A ∩ B) = ?`,Math.round(p*q*100)/100,`${fx(p)} × ${fx(q)}`)}],
 'Variables aléatoires réelles':[()=>{const x=[ri(-2,0),ri(1,3),ri(4,6)],p=rp([[.5,.3,.2],[.2,.5,.3],[.4,.4,.2]]);const E=Math.round((x[0]*p[0]+x[1]*p[1]+x[2]*p[2])*100)/100;return Q(`X prend les valeurs ${x.join(' ; ')} avec les probabilités ${p.map(fx).join(' ; ')}. E(X) = ?`,E,`${x.map((v,i)=>fx(v)+' × '+fx(p[i])).join(' + ')}`)}]};
G1['Automatismes (épreuve anticipée)']=[...G2['Automatismes'],G1['Fonction exponentielle'][0],G1['Dérivation'][1],G2['Probabilités et échantillonnage'][1]];
const fact=n=>n<=1?1:n*fact(n-1),comb=(n,k)=>fact(n)/(fact(k)*fact(n-k));
const GT={
 'Combinatoire et dénombrement':[()=>{const n=ri(3,6);return Q(`${n}! = ?`,fact(n),`${Array.from({length:n},(_,i)=>n-i).join(' × ')}`)},()=>{const n=ri(4,8),k=rp([2,3]);return Q(`Nombre de façons de choisir ${k} élèves parmi ${n} (sans ordre) ?`,comb(n,k),`C(${n} ; ${k}) = ${comb(n,k)}`)},()=>{const n=rp([2,3,4]),k=ri(2,4);return Q(`Nombre de codes de ${k} chiffres pris parmi ${n} symboles (répétitions permises) ?`,n**k,`${n}${sup(k)}`)}],
 'Suites : récurrence et limites':[()=>{const q=rp(['0,5','1/3','0,9','2','1,5','−0,5']);const ok=['2','1,5'].includes(q)?'+∞':'0';return C(`Limite de (${q})ⁿ quand n → +∞ :`,ok,['0','+∞','1','n’existe pas'].filter(x=>x!==ok),'Si −1 < q < 1, qⁿ → 0 ; si q > 1, qⁿ → +∞.')}],
 'Limites des fonctions':[()=>{const a=rnz(-4,4);return C(`Limite de ${mono(a,'x³')} + x quand x → +∞ :`,a>0?'+∞':'−∞',[a>0?'−∞':'+∞','0',String(a)],'Le terme de plus haut degré l’emporte.')},()=>C('Limite de eˣ / x quand x → +∞ :','+∞',['0','1','−∞'],'Croissances comparées : l’exponentielle l’emporte.')],
 'Compléments sur la dérivation':[()=>{const a=rnz(-4,5),b=ri(-5,5);return C(`Dérivée de e^(${mono(a,'x')} ${sg(b)}) :`,`${fx(a)}e^(${mono(a,'x')} ${sg(b)})`,[`e^(${mono(a,'x')} ${sg(b)})`,`(${mono(a,'x')} ${sg(b)})e^(${mono(a,'x')} ${sg(b)}−1)`,`${fx(b)}e^(${mono(a,'x')})`],'(e^u)′ = u′e^u')},()=>C('Si f″ > 0 sur un intervalle, f y est :','convexe',['concave','décroissante','constante'],'f″ ≥ 0 ⇔ f convexe.')],
 'Fonction logarithme':[()=>{const k=ri(2,9);return Q(`ln(e${sup(k)}) = ?`,k,'ln et exp sont réciproques.')},()=>C('ln(a) + ln(b) = ?','ln(ab)',['ln(a + b)','ln(a) × ln(b)','ln(a/b)'],'Propriété fondamentale du logarithme.'),()=>C('ln(1) = ?','0',['1','e','−1'],'e⁰ = 1')],
 'Primitives et équations différentielles':[()=>{const a=ri(1,5);return C(`Une primitive de ${3*a}x² :`,`${a}x³`,[`${6*a}x`,`${3*a}x³`,`${a}x²`],'Primitive de xⁿ : xⁿ⁺¹/(n + 1)')},()=>{const a=rnz(-3,4);return C(`Solutions de y′ = ${a}y :`,`y = Ce^(${mono(a,'x')})`,[`y = Ce^x`,`y = ${fx(a)}x + C`,`y = Ce^(${mono(-a,'x')})`],'y′ = ay ⇔ y = Ce^(ax)')}],
 'Calcul intégral':[()=>{const a=ri(1,4)*2,k=ri(1,4);return Q(`∫ de 0 à ${k} de ${a}x dx = ?`,a*k*k/2,`[${a/2}x²] de 0 à ${k} = ${a*k*k/2}`)},()=>{const c=ri(2,9),a=ri(0,3),b=a+ri(1,5);return Q(`∫ de ${a} à ${b} de ${c} dx = ?`,c*(b-a),`${c} × (${b} − ${a})`)}],
 'Loi binomiale':[()=>{const n=rp([10,20,50,100]),p=rp([0.1,0.2,0.5]);return Q(`X suit la loi binomiale B(${n} ; ${fx(p)}). E(X) = ?`,n*p,`n × p = ${n} × ${fx(p)}`)},()=>{const n=rp([10,20,100]),p=rp([0.5,0.2]);return Q(`X suit B(${n} ; ${fx(p)}). V(X) = ?`,Math.round(n*p*(1-p)*100)/100,`n × p × (1 − p)`)}],
 'Orthogonalité et distances dans l’espace':[()=>{const a=ri(-3,3),b=ri(-3,3),c=ri(-3,3),d=ri(-3,3),e=ri(-3,3),f=ri(-3,3);return Q(`u(${a} ; ${b} ; ${c}) et v(${d} ; ${e} ; ${f}). u·v = ?`,a*d+b*e+c*f,`${a}×${d} + ${b}×${e} + ${c}×${f}`)}],
 'Représentations paramétriques et équations cartésiennes':[()=>{const a=rnz(-3,3),b=rnz(-3,3),c=rnz(-3,3);return C(`Un vecteur normal au plan ${mono(a,'x')} ${sg(b)}y ${sg(c)}z + 4 = 0 :`,`(${a} ; ${b} ; ${c})`,[`(${b} ; ${c} ; 4)`,`(${-b} ; ${a} ; 0)`,`(${a} ; ${b} ; 4)`],'Les coefficients de x, y, z donnent un vecteur normal.')}]};
GT['Sommes de variables aléatoires et concentration']=[()=>{const a=ri(1,9),b=ri(1,9);return Q(`E(X) = ${a} et E(Y) = ${b}. E(X + Y) = ?`,a+b,'Linéarité de l’espérance.')}];
const MGEN={'3':G3,'2':G2,'1':G1,'T':GT};
function mathGen(t,n){const g=(MGEN[S.niv]||{})[t]||[];if(!g.length)return [];const out=[],seen=new Set();for(let i=0;i<n*4&&out.length<n;i++){let q;try{q=rp(g)()}catch(e){continue}if(!q)continue;const cl=x=>String(x).replace(/\s[+−] 0x(?![\w²³])/g,'').replace(/\s[+−] 0(?![,\d])/g,'').replace(/([+−]) 1x/g,'$1 x');q.q=cl(q.q);if(q.o){q.o=q.o.map(cl);q.a=q.o[q.i]}if(seen.has(q.q))continue;seen.add(q.q);q.s='Maths';q.ch=t;q.id=hash('m|'+q.q);out.push(q)}return out}
/* comparaison exacte des réponses numériques (fractions, virgules, signes) */
function mnum(v){v=String(v).trim().replace(/\s/g,'').replace(/^[a-zA-Z]\w*=/,'').replace(/−/g,'-').replace(',','.').replace(/€|%|cm³|cm|km|m³|l$/gi,'');if(/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(v)){const [a,b]=v.split('/').map(Number);return b?a/b:NaN}return /^-?\d+(\.\d+)?$/.test(v)?Number(v):NaN}
{const _s=soft;soft=function(ans,ref,th){const a=mnum(ans),r=mnum(ref);if(!isNaN(r)&&/^[\s\d.,\/−-]+$/.test(String(ref)))return !isNaN(a)&&Math.abs(a-r)<1e-6*Math.max(1,Math.abs(r));return _s.apply(this,arguments)}}
/* les séances de maths utilisent les exercices générés (exacts), complétés par les cartes */
{const _b=buildQs;buildQs=async function(o){if(o&&o.s==='Maths'){const n=o.n||8,chs=(o.chs&&o.chs.length?o.chs:chosen('Maths'));let qs=[];chs.forEach(t=>qs.push(...mathGen(t,Math.ceil(n/chs.length)+1)));qs=shuf(qs).slice(0,n);if(qs.length>=Math.min(n,4))return qs}return _b.apply(this,arguments)}}
/* cartes rapides de maths : des calculs générés plutôt que des définitions seules */
{const _sc=startCards;startCards=function(s,cards,back,onR){if(s==='Maths'&&!cards){if(typeof needWhere==='function'&&needWhere('Maths'))return whereAmI('Maths',()=>startCards(s,cards,back,onR),back);const cur=(typeof curChap==='function'?curChap('Maths'):[]);const chs=cur.length?cur:allChaps('Maths').map(c=>c.t);let qs=[];chs.forEach(t=>qs.push(...mathGen(t,6)));qs=shuf(qs).slice(0,10);if(qs.length>=4){back=back||(()=>subj('Maths'));return run({mode:'cartes',s:'Maths',qs,onEnd:r=>{if(r&&onR)onR(r);r?resScreen(r,{mode:'cartes'},back):back()}})}}return _sc.apply(this,arguments)}}
/* clavier maths sous la zone de réponse : − / , √ π ² */
try{new MutationObserver(()=>{const i=document.getElementById('ans');if(!i||i.dataset.mk||!RUN)return;const qb=document.querySelector('.qb');if(!qb||!(document.body.dataset.subj==='Maths'||/[0-9]/.test(qb.textContent)&&/=|\?/.test(qb.textContent)&&window.MATHRUN))return;i.dataset.mk=1;i.setAttribute('inputmode','decimal');
 const k=document.createElement('div');k.className='mkeys';k.innerHTML=['−','/',',','√','π','²'].map(x=>`<button type="button">${x}</button>`).join('');i.after(k);k.querySelectorAll('button').forEach(b=>b.onclick=()=>{const c=b.textContent==='−'?'-':b.textContent;const s=i.selectionStart??i.value.length;i.value=i.value.slice(0,s)+c+i.value.slice(i.selectionEnd??s);i.focus();i.setSelectionRange(s+c.length,s+c.length);i.dispatchEvent(new Event('input'))})}).observe(document.getElementById('app'),{childList:true,subtree:true})}catch(e){}
{const _r=run;run=function(cfg){window.MATHRUN=cfg&&cfg.s==='Maths';if(cfg&&cfg.s)document.body.dataset.subj=cfg.s;return _r.apply(this,arguments)}}
