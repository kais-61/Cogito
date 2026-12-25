/* ===== Exercices de maths générés à l’infini pour la 6e, la 5e et la 4e (clés = titres des chapitres) ===== */
{const d1=n=>fx(Math.round(n*1000)/1000);
const G6={
 'Nombres entiers et décimaux':[
  ()=>{const a=ri(1,9),b=ri(0,9),c=ri(1,9);const r=rp([['dixièmes',b],['centièmes',c]]);return Q(`Dans ${a},${b}${c}, quel est le chiffre des ${r[0]} ?`,r[1],`${a},${b}${c} : ${b} dixièmes et ${c} centièmes.`)},
  ()=>{const n=ri(101,999)/100,r=Math.round(n*10)/10;return Q(`Arrondis ${fx(n)} au dixième.`,fx(r),`On regarde le chiffre des centièmes : ${fx(n)} ≈ ${fx(r)}.`)},
  ()=>{const a=ri(11,99);return Q(`Écris ${a}/100 sous forme décimale.`,fx(a/100),`${a} centièmes = ${fx(a/100)}.`)},
  ()=>{const a=ri(20,90)/10,b=Math.round((a+rp([-1,1])*ri(1,9)/100)*100)/100;return C(`Quel est le plus grand nombre ?`,fx(Math.max(a,b)),[fx(Math.min(a,b))],`On compare chiffre par chiffre : ${fx(Math.max(a,b))} > ${fx(Math.min(a,b))}.`)}],
 'Les fractions':[
  ()=>{const b=rp([2,3,4,5,10]),a=ri(1,b-1),k=ri(2,8);return Q(`Calcule ${a}/${b} de ${b*k}.`,a*k,`${b*k} ÷ ${b} = ${k}, puis ${k} × ${a} = ${a*k}.`)},
  ()=>{const d=rp([5,7,9,11]),a=ri(1,4),b=ri(1,d-a-1);return Q(`${a}/${d} + ${b}/${d} = ? (écris la fraction)`,fr(a+b,d),`Même dénominateur : on additionne les numérateurs : ${a+b}/${d}.`)},
  ()=>{const a=ri(1,4),b=a+ri(1,4),k=ri(2,5);return Q(`Complète : ${a}/${b} = ?/${b*k}`,a*k,`On multiplie numérateur et dénominateur par ${k}.`)}],
 'Calculs avec les nombres décimaux':[
  ()=>{const a=ri(11,999)/10,p=rp([10,100,1000]);return Q(`${fx(a)} × ${p} = ?`,d1(a*p),`On décale la virgule de ${String(p).length-1} rang(s) vers la droite.`)},
  ()=>{const a=ri(11,999),p=rp([10,100]);return Q(`${a} ÷ ${p} = ?`,d1(a/p),`On décale la virgule de ${String(p).length-1} rang(s) vers la gauche.`)},
  ()=>{const b=ri(3,9),q=ri(4,12),r=ri(0,b-1);return Q(`Division euclidienne de ${b*q+r} par ${b} : quel est le reste ?`,r,`${b*q+r} = ${b} × ${q} + ${r}.`)},
  ()=>{const a=ri(11,49)/10,b=ri(2,9);return Q(`${fx(a)} × ${b} = ?`,d1(a*b),`${fx(a)} × ${b} = ${d1(a*b)}.`)}],
 'Proportionnalité et pourcentages':[
  ()=>{const u=ri(2,9),a=ri(2,5),b=ri(6,12);return Q(`${a} objets coûtent ${a*u} €. Combien coûtent ${b} objets ?`,b*u,`1 objet coûte ${u} € ; ${b} objets coûtent ${b*u} €.`)},
  ()=>{const p=rp([10,20,25,50]),n=rp([40,60,80,120,200]);return Q(`Calcule ${p} % de ${n}.`,d1(n*p/100),`${n} × ${p} ÷ 100 = ${n*p/100}.`)}],
 'Longueurs et périmètres':[
  ()=>{const a=ri(12,95)/10;return Q(`${fx(a)} m = … cm ?`,d1(a*100),`1 m = 100 cm.`)},
  ()=>{const a=ri(2,15),b=ri(2,15);return Q(`Périmètre d’un rectangle de ${a} cm sur ${b} cm (en cm) ?`,2*(a+b),`2 × (${a} + ${b}) = ${2*(a+b)}.`)},
  ()=>{const k=ri(2,9);return Q(`${k} km = … m ?`,k*1000,`1 km = 1 000 m.`)}],
 'Aires':[
  ()=>{const a=ri(2,15),b=ri(2,15);return Q(`Aire d’un rectangle de ${a} cm sur ${b} cm (en cm²) ?`,a*b,`${a} × ${b} = ${a*b}.`)},
  ()=>{const c=ri(2,12);return Q(`Aire d’un carré de côté ${c} m (en m²) ?`,c*c,`${c} × ${c} = ${c*c}.`)},
  ()=>{const a=ri(2,9);return Q(`${a} m² = … dm² ?`,a*100,`1 m² = 100 dm².`)}],
 'Volumes':[
  ()=>{const a=ri(2,6),b=ri(2,6),c=ri(2,5);return Q(`Volume d’un pavé de ${a} cm × ${b} cm × ${c} cm (en cm³) ?`,a*b*c,`${a} × ${b} × ${c} = ${a*b*c}.`)}],
 'Durées et horaires':[
  ()=>{const h=ri(1,3),m=rp([10,15,20,30,45]);return Q(`${h} h ${m} min = … min ?`,h*60+m,`${h} × 60 + ${m} = ${h*60+m}.`)},
  ()=>{const m=rp([90,120,150,75,135]);return C(`${m} min = ?`,`${Math.floor(m/60)} h ${m%60} min`,[`${Math.floor(m/60)} h ${m%60+10} min`,`${fx(m/60)} h ${m%60} min`,`${Math.floor(m/60)+1} h`],`${m} = 60 × ${Math.floor(m/60)} + ${m%60}.`)}],
 'Angles et triangles':[
  ()=>{const a=ri(30,80),b=ri(30,80);return Q(`Dans un triangle, deux angles mesurent ${a}° et ${b}°. Combien mesure le troisième (en °) ?`,180-a-b,`180 − ${a} − ${b} = ${180-a-b}.`)},
  ()=>{const a=rp([35,60,89,95,120,150]);return C(`Un angle de ${a}° est…`,a<90?'aigu':'obtus',[a<90?'obtus':'aigu','droit','plat'],a<90?'Moins de 90° : aigu.':'Entre 90° et 180° : obtus.')}],
 'Les solides':[
  ()=>C('Combien d’arêtes a un cube ?','12',['6','8','10'],'Un cube a 6 faces, 12 arêtes et 8 sommets.'),
  ()=>C('Combien de sommets a un pavé droit ?','8',['6','12','4'],'Comme le cube : 8 sommets.')]};
const G5={
 'Opérations, priorités et divisibilité':[
  ()=>{const a=ri(2,9),b=ri(2,9),c=ri(2,9);return Q(`Calcule ${a} + ${b} × ${c}.`,a+b*c,`La multiplication d’abord : ${b} × ${c} = ${b*c}, puis + ${a}.`)},
  ()=>{const a=ri(2,9),b=ri(2,9),c=ri(2,9);return Q(`Calcule (${a} + ${b}) × ${c}.`,(a+b)*c,`Les parenthèses d’abord : ${a+b} × ${c}.`)},
  ()=>{const n=rp([3,9]),x=ri(12,99)*rp([1,1,0])||ri(100,400);const ok=(x%n===0);return C(`${x} est-il divisible par ${n} ?`,ok?'Oui':'Non',[ok?'Non':'Oui'],`Somme des chiffres : ${String(x).split('').reduce((a,b)=>a+ +b,0)}.`)}],
 'Nombres relatifs':[
  ()=>{const a=rnz(-9,9),b=rnz(-9,9);return Q(`(${fx(a)}) + (${fx(b)}) = ?`,fx(a+b),`Résultat : ${fx(a+b)}.`)},
  ()=>{const a=rnz(-9,9),b=rnz(-9,9);return Q(`(${fx(a)}) − (${fx(b)}) = ?`,fx(a-b),`Soustraire ${fx(b)}, c’est ajouter ${fx(-b)} : ${fx(a-b)}.`)},
  ()=>{const a=-ri(1,9),b=-ri(1,9);if(a===b)return null;return C(`Quel est le plus petit : ${fx(a)} ou ${fx(b)} ?`,fx(Math.min(a,b)),[fx(Math.max(a,b))],`Entre deux négatifs, le plus petit est le plus loin de zéro.`)}],
 'Fractions : comparer, additionner, soustraire':[
  ()=>{const b=rp([2,3,4]),d=b*rp([2,3]),a=ri(1,b-1),c=ri(1,d-1);return Q(`${a}/${b} + ${c}/${d} = ? (simplifie)`,fr(a*(d/b)+c,d),`${a}/${b} = ${a*d/b}/${d} ; ${a*d/b}/${d} + ${c}/${d} = ${fr(a*d/b+c,d)}.`)},
  ()=>{const b=rp([2,3,4,5]),d=rp([3,4,6,7]);if(b===d)return null;const a=ri(1,b),c=ri(1,d);return Q(`${a}/${b} + ${c}/${d} = ? (simplifie)`,fr(a*d+c*b,b*d),`Dénominateur commun ${b*d} : ${a*d}/${b*d} + ${c*b}/${b*d}.`)}],
 'Puissances : carré et cube':[
  ()=>{const a=ri(2,12);return Q(`${a}² = ?`,a*a,`${a} × ${a} = ${a*a}.`)},
  ()=>{const a=ri(2,5);return Q(`${a}³ = ?`,a**3,`${a} × ${a} × ${a} = ${a**3}.`)}],
 'Calcul littéral et équations':[
  ()=>{const a=ri(2,9),b=ri(1,9),x=ri(1,9);return Q(`Calcule ${a}x + ${b} pour x = ${x}.`,a*x+b,`${a} × ${x} + ${b} = ${a*x+b}.`)},
  ()=>{const x=ri(2,15),b=ri(2,20);return Q(`Résous x + ${b} = ${x+b}.`,x,`x = ${x+b} − ${b} = ${x}.`)},
  ()=>{const x=ri(2,12),a=ri(2,9);return Q(`Résous ${a}x = ${a*x}.`,x,`x = ${a*x} ÷ ${a} = ${x}.`)},
  ()=>{const a=ri(2,9),b=ri(2,9);return Q(`Réduis ${a}x + ${b}x (donne le coefficient de x).`,a+b,`${a}x + ${b}x = ${a+b}x.`)}],
 'Solides, volumes et aire du disque':[
  ()=>{const a=ri(2,9),b=ri(2,9),c=ri(2,9);return Q(`Volume d’un pavé de ${a} × ${b} × ${c} cm (en cm³) ?`,a*b*c,`${a} × ${b} × ${c} = ${a*b*c}.`)},
  ()=>{const v=ri(2,9);return Q(`${v} dm³ = … L ?`,v,`1 dm³ = 1 L.`)}],
 'Angles et parallélisme':[
  ()=>{const a=ri(20,160);return Q(`Deux angles sont supplémentaires. L’un mesure ${a}°. Et l’autre (en °) ?`,180-a,`180 − ${a} = ${180-a}.`)},
  ()=>{const a=ri(10,80);return Q(`Deux angles sont complémentaires. L’un mesure ${a}°. Et l’autre (en °) ?`,90-a,`90 − ${a} = ${90-a}.`)}],
 'Triangles : angles, hauteurs, médianes, aire':[
  ()=>{const b=ri(2,12)*2,h=ri(2,12);return Q(`Aire d’un triangle de base ${b} cm et de hauteur ${h} cm (en cm²) ?`,b*h/2,`${b} × ${h} ÷ 2 = ${b*h/2}.`)}],
 'Parallélogrammes':[
  ()=>{const b=ri(3,12),h=ri(2,9);return Q(`Aire d’un parallélogramme de base ${b} et de hauteur ${h} ?`,b*h,`${b} × ${h} = ${b*h}.`)}],
 'Statistiques':[
  ()=>{const m=ri(8,15),d=ri(1,4);return Q(`Moyenne de ${m-d}, ${m} et ${m+d} ?`,m,`(${m-d} + ${m} + ${m+d}) ÷ 3 = ${m}.`)},
  ()=>{const t=rp([20,25,40,50]),k=ri(1,t/5)*rp([1,2]);const e=Math.min(k,t);return Q(`Sur ${t} élèves, ${e} font du foot. Fréquence en % ?`,d1(e/t*100),`${e} ÷ ${t} × 100 = ${d1(e/t*100)} %.`)}],
 'Probabilités':[
  ()=>{const r=ri(1,6),b=ri(1,6);return Q(`Un sac contient ${r} boules rouges et ${b} bleues. Probabilité de tirer une rouge ? (fraction)`,fr(r,r+b),`${r} favorables sur ${r+b} : ${fr(r,r+b)}.`)},
  ()=>C('Probabilité d’obtenir un nombre pair avec un dé équilibré ?','1/2',['1/6','1/3','2/3'],'3 issues favorables (2, 4, 6) sur 6.')],
 'Proportionnalité et fonctions':[
  ()=>{const p=rp([10,20,25,50]),n=rp([40,60,80,120]);return Q(`Un article à ${n} € baisse de ${p} %. Nouveau prix (en €) ?`,d1(n*(1-p/100)),`${n} − ${d1(n*p/100)} = ${d1(n*(1-p/100))}.`)},
  ()=>{const c=ri(2,9),a=ri(2,9),b=ri(10,20);return Q(`Tableau de proportionnalité : ${a} → ${a*c}. Que donne ${b} ?`,b*c,`Coefficient ${c} : ${b} × ${c} = ${b*c}.`)}]};
const G4={
 'Nombres relatifs : multiplication et division':[
  ()=>{const a=rnz(-9,9),b=rnz(-9,9);return Q(`(${fx(a)}) × (${fx(b)}) = ?`,fx(a*b),`${a*b>=0?'Même signe : positif':'Signes contraires : négatif'} : ${fx(a*b)}.`)},
  ()=>{const b=rnz(-9,9),q=rnz(-9,9);return Q(`(${fx(b*q)}) ÷ (${fx(b)}) = ?`,fx(q),`Règle des signes : ${fx(q)}.`)}],
 'Fractions : multiplication et division':[
  ()=>{const a=ri(1,7),b=ri(2,9),c=ri(1,7),d=ri(2,9);return Q(`${a}/${b} × ${c}/${d} = ? (simplifie)`,fr(a*c,b*d),`(${a} × ${c}) / (${b} × ${d}) = ${fr(a*c,b*d)}.`)},
  ()=>{const a=ri(1,7),b=ri(2,9),c=ri(1,7),d=ri(2,9);return Q(`${a}/${b} ÷ ${c}/${d} = ? (simplifie)`,fr(a*d,b*c),`On multiplie par l’inverse : ${a}/${b} × ${d}/${c} = ${fr(a*d,b*c)}.`)}],
 'Puissances':[
  ()=>{const m=ri(2,6),n=ri(2,6);return Q(`10${sup(m)} × 10${sup(n)} = 10 puissance… ?`,m+n,`On additionne les exposants.`)},
  ()=>{const a=ri(2,3),n=ri(2,5);return Q(`${a}${sup(n)} = ?`,a**n,`${Array(n).fill(a).join(' × ')} = ${a**n}.`)},
  ()=>{const n=ri(1,3);return Q(`10${sup(-n)} = ? (écriture décimale)`,fx(1/10**n),`10${sup(-n)} = 1/${10**n} = ${fx(1/10**n)}.`)}],
 'Calcul littéral : développer, réduire, factoriser':[
  ()=>{const k=ri(2,9),b=ri(1,9);return C(`Développe ${k}(x + ${b}).`,`${k}x + ${k*b}`,[`${k}x + ${b}`,`${k+b}x`,`x + ${k*b}`],`${k} × x + ${k} × ${b}.`)},
  ()=>{const a=ri(1,6),b=ri(1,6);return C(`Développe (x + ${a})(x + ${b}).`,`x² + ${a+b}x + ${a*b}`,[`x² + ${a*b}x + ${a+b}`,`x² + ${a*b}`,`2x + ${a+b}`],`x² + ${b}x + ${a}x + ${a*b}.`)}],
 'Équations du premier degré':[
  ()=>{const x=ri(-6,9),a=ri(2,7),b=ri(1,12);return Q(`Résous ${a}x + ${b} = ${a*x+b}.`,fx(x),`${a}x = ${a*x+b} − ${b} = ${a*x}, donc x = ${fx(x)}.`)},
  ()=>{const x=ri(1,9),a=ri(4,8),c=ri(1,3),b=ri(1,9),d=(a-c)*x+b;return Q(`Résous ${a}x + ${b} = ${c}x + ${d}.`,x,`${a-c}x = ${d-b}, donc x = ${x}.`)}],
 'Proportionnalité, pourcentages et vitesse':[
  ()=>{const v=rp([40,50,60,75,80,90]),t=ri(2,4);return Q(`Une voiture roule ${v*t} km en ${t} h. Vitesse moyenne (km/h) ?`,v,`${v*t} ÷ ${t} = ${v}.`)},
  ()=>{const p=rp([10,20,30,5]);return Q(`Augmenter de ${p} %, c’est multiplier par… ?`,fx(1+p/100),`1 + ${p}/100 = ${fx(1+p/100)}.`)},
  ()=>{const a=ri(2,6),k=ri(2,6),c=ri(2,9);return Q(`Quatrième proportionnelle : ${a} → ${a*k} ; ${c} → ?`,c*k,`${c} × ${a*k} ÷ ${a} = ${c*k}.`)}],
 'Le théorème de Pythagore':[
  ()=>{const t=rp([[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15]]);return Q(`Triangle rectangle : côtés de l’angle droit ${t[0]} et ${t[1]}. Longueur de l’hypoténuse ?`,t[2],`${t[0]}² + ${t[1]}² = ${t[0]**2+t[1]**2} = ${t[2]}².`)},
  ()=>{const t=rp([[3,4,5],[6,8,10],[5,12,13],[8,15,17]]);return Q(`Triangle rectangle d’hypoténuse ${t[2]} ; un côté mesure ${t[0]}. L’autre côté ?`,t[1],`${t[2]}² − ${t[0]}² = ${t[2]**2-t[0]**2} = ${t[1]}².`)},
  ()=>{const r=ri(2,13);return Q(`√${r*r} = ?`,r,`${r}² = ${r*r}.`)}],
 'Volumes : pyramide et cône':[
  ()=>{const B=ri(2,12)*3,h=ri(2,9);return Q(`Pyramide de base ${B} cm² et de hauteur ${h} cm : volume (cm³) ?`,B*h/3,`${B} × ${h} ÷ 3 = ${B*h/3}.`)}],
 'Statistiques et probabilités':[
  ()=>{const L=[ri(1,5),ri(6,9),ri(10,13),ri(14,17),ri(18,20)];return Q(`Médiane de ${L.join(' ; ')} ?`,L[2],`Série ordonnée de 5 valeurs : la 3e, ${L[2]}.`)},
  ()=>{const a=ri(2,8),b=ri(10,20);return Q(`Étendue de ${a} ; ${b} ; ${a+3} ?`,b-a,`${b} − ${a} = ${b-a}.`)}]};
Object.assign(MGEN,{'6':G6,'5':G5,'4':G4})}
