/* ===== Première : mathématiques intégrées à l’enseignement scientifique (élèves sans spécialité maths) =====
   Programme : arrêté du 26-2-2026 (BO n°14 du 2-4-2026), en vigueur depuis la rentrée 2026.
   Tous les élèves de première passent l’épreuve anticipée de mathématiques en juin. */
{const S1='Maths (tronc commun)';
 COL[S1]='#3B5BDB';DESC[S1]='Mathématiques de première pour les élèves sans spécialité maths (épreuve anticipée)';
 if(!BASE0[1].includes(S1)){BASE0[1].push(S1);BASE['1'].push(S1)}
 const tc=(t,o)=>{const key=S1+'|'+t;(CH[S1+':1']=CH[S1+':1']||[]).push([t,o.e,o.k]);COURS[key]={e:o.e,p:o.p,d:o.d||[],r:[],x:o.x||[],s:[],c:o.c||[],k:o.k}};
 tc('Automatismes (épreuve anticipée)',{e:'L’épreuve anticipée de mathématiques de juin commence par des automatismes : calcul mental, taux d’évolution et pourcentages, équations simples, signe d’une expression, lecture graphique, statistiques et probabilités conditionnelles. Ils se travaillent un peu chaque jour.',
  p:[['À savoir faire vite',['Taux d’évolution, coefficient multiplicateur, évolutions successives et réciproques.','Résoudre une équation du premier degré, étudier le signe de ax + b.','Lire une image, un antécédent, un coefficient directeur sur un graphique.','Moyenne, médiane, lecture d’un tableau croisé, P_A(B).']]],
  c:['Pas de calculatrice sur cette partie : entraîne-toi au calcul mental.'],
  k:[['Coefficient multiplicateur d’une hausse de 8 % ?','1,08.'],['Baisse qui compense une hausse de 25 % ?','20 %.'],['Signe de −2x + 6 ?','Positif pour x < 3, négatif pour x > 3.'],['15 % de 200 ?','30.'],['Que signifie P_A(B) ?','La probabilité de B sachant A.']]});
 tc('Analyse de l’information chiffrée',{e:'On étudie deux variables quantitatives à l’aide d’un nuage de points. Quand les points sont à peu près alignés, on fait un ajustement affine (au jugé, droite de Mayer ou moindres carrés au tableur) pour interpoler ou extrapoler.',
  p:[['Nuage de points',['Chaque individu est un point (x ; y). Le point moyen G a pour coordonnées les moyennes des x et des y.']],['Ajustement affine',['Droite de Mayer : on partage le nuage en deux groupes et on trace la droite passant par leurs points moyens.','Droite des moindres carrés : obtenue au tableur ou à la calculatrice ; elle passe par G.','Interpoler : estimer une valeur à l’intérieur des données ; extrapoler : au-delà, avec prudence.']]],
  d:[['Point moyen','Point dont les coordonnées sont les moyennes des deux séries.'],['Extrapolation','Prévision au-delà des valeurs observées.']],
  k:[['Coordonnées du point moyen ?','(moyenne des x ; moyenne des y).'],['Différence entre interpolation et extrapolation ?','Interpoler : dans l’intervalle des données ; extrapoler : en dehors.'],['La droite des moindres carrés passe-t-elle par le point moyen ?','Oui.']]});
 tc('Phénomènes aléatoires',{e:'On calcule des fréquences conditionnelles et marginales dans un tableau croisé, des probabilités conditionnelles avec un arbre pondéré, et on reconnaît des événements indépendants. On représente jusqu’à 4 répétitions d’une épreuve de Bernoulli par un arbre.',
  p:[['Conditionnement',['P_A(B) = P(A ∩ B)/P(A).','Arbre pondéré : on multiplie le long d’un chemin ; on additionne les chemins qui mènent au même résultat.']],['Indépendance',['A et B indépendants ⟺ P(A ∩ B) = P(A) × P(B).','Répétition d’épreuves de Bernoulli indépendantes : arbre à 2 branches par étape.']]],
  k:[['Formule de P_A(B) ?','P(A ∩ B)/P(A).'],['Définition de l’indépendance ?','P(A ∩ B) = P(A) × P(B).'],['Pièce lancée 3 fois : probabilité de 3 piles ?','1/8.']]});
 tc('Variation linéaire',{e:'Une grandeur qui augmente toujours de la même quantité se modélise par une suite arithmétique (uₙ₊₁ = uₙ + r) ou une fonction affine. On calcule un terme de rang n et on résout des problèmes de seuil.',
  p:[['Suites arithmétiques',['uₙ = u₀ + n × r ; croissante si r > 0.','Représentation graphique : points alignés.']],['Seuil',['Chercher le premier n tel que uₙ dépasse une valeur : résoudre une inéquation ou utiliser un tableau de valeurs.']]],
  x:['Un abonnement coûte 20 € puis 5 € de plus chaque mois : uₙ = 20 + 5n ; il dépasse 100 € pour n > 16, soit à partir de n = 17.'],
  k:[['Terme général d’une suite arithmétique ?','uₙ = u₀ + n × r.'],['Comment sont les points d’une suite arithmétique ?','Alignés.'],['u₀ = 3, r = 2 : u₁₀ ?','23.']]});
 tc('Modélisation quadratique',{e:'Une fonction polynôme du second degré a pour courbe une parabole, avec un axe de symétrie et un sommet. À partir de la forme factorisée a(x − x₁)(x − x₂), on lit les racines et le signe. Le discriminant n’est pas au programme de ce tronc commun.',
  p:[['Allure',['Si a > 0, parabole tournée vers le haut (minimum) ; si a < 0, vers le bas (maximum).','Axe de symétrie : x = (x₁ + x₂)/2 quand il y a deux racines.']],['Forme factorisée',['a(x − x₁)(x − x₂) = 0 ⟺ x = x₁ ou x = x₂.','Signe : du signe de a à l’extérieur des racines, du signe contraire entre elles.']]],
  x:['f(x) = −2(x − 1)(x − 5) : racines 1 et 5, axe x = 3, maximum f(3) = 8.'],
  k:[['Racines de 3(x − 2)(x + 4) ?','2 et −4.'],['Axe de symétrie si les racines sont 1 et 7 ?','x = 4.'],['Si a < 0, la parabole a…','Un maximum.']]});
 tc('Variation exponentielle',{e:'Une grandeur qui augmente ou diminue toujours du même pourcentage se modélise par une suite géométrique (uₙ₊₁ = q × uₙ) ou une fonction exponentielle x ↦ aˣ. On calcule un taux d’évolution moyen et on résout des problèmes de seuil.',
  p:[['Suites géométriques',['uₙ = u₀ × qⁿ ; hausse de t % : q = 1 + t/100.','Croissante si q > 1 (u₀ > 0), décroissante si 0 < q < 1.']],['Taux moyen',['Sur n périodes de coefficient global CM, le coefficient moyen est CM^(1/n).']]],
  x:['Une population de 2 000 bactéries double chaque heure : uₙ = 2 000 × 2ⁿ.','+21 % en 2 ans : taux annuel moyen 1,21^(1/2) = 1,1, soit 10 % par an.'],
  k:[['Terme général d’une suite géométrique ?','uₙ = u₀ × qⁿ.'],['Raison pour une baisse de 4 % par an ?','0,96.'],['Taux moyen sur n périodes ?','CM^(1/n) − 1.']]});
 tc('Variation instantanée, variation globale',{e:'Le nombre dérivé f’(a) est le coefficient directeur de la tangente à la courbe au point d’abscisse a. Le signe de la dérivée donne les variations de la fonction. On étudie des polynômes de degré au plus 3.',
  p:[['Dérivées usuelles',['(k)’ = 0 ; (x)’ = 1 ; (x²)’ = 2x ; (x³)’ = 3x².','(au + bv)’ = au’ + bv’.']],['Variations',['f’ > 0 sur un intervalle ⟹ f croissante ; f’ < 0 ⟹ f décroissante.','Tableau de variations : signe de f’ puis flèches.']]],
  x:['f(x) = x² − 4x : f’(x) = 2x − 4, négative avant 2, positive après ; minimum f(2) = −4.'],
  k:[['Dérivée de x³ ?','3x².'],['Que représente f’(a) ?','Le coefficient directeur de la tangente en a.'],['Si f’ > 0 sur I ?','f est croissante sur I.']]});
}
