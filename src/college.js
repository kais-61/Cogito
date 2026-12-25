/* ===== Collège : 6e, 5e, 4e (en plus de la 3e) =====
   Programmes en vigueur en 2026-2027 :
   - 6e : français et maths du cycle 3 (arrêté du 10-4-2025) ; histoire-géo et sciences : programme du cycle 3 (2020, modifié en 2023) ;
   - 5e : français et maths du cycle 4 (arrêté du 18-2-2026, BO n°10 du 5-3-2026) ; histoire-géo et sciences : programme du cycle 4 (2020) ;
   - 4e : français et maths : programme du cycle 4 de 2020 (le nouveau arrive en 4e en 2027) ;
   - EMC : programme de juin 2024 (thème annuel par classe). */
Object.assign(NIV,{6:'6ème',5:'5ème',4:'4ème'});
const NIVORD=['6','5','4','3','2','1','T'];
function NIVL(){return NIVORD.filter(v=>NIV[v]).map(v=>[v,NIV[v]])}
const isCol=n=>['6','5','4','3'].includes(String(n===undefined?(typeof S!=='undefined'&&S?S.niv:''):n));
BASE[6]=['Français','Maths','Histoire-géo','EMC','Anglais','Sciences et technologie','Arts plastiques','Éducation musicale'];
BASE[5]=['Français','Maths','Histoire-géo','EMC','Anglais','Espagnol','Allemand','Physique-chimie','SVT','Technologie','Arts plastiques','Éducation musicale'];
BASE[4]=BASE[5].slice();
COL['Sciences et technologie']='#0F766E';DESC['Sciences et technologie']='Sciences et technologie (6e)';
/* helper : chapitre + cours + cartes en une fois */
function addC(subj,niv,title,f,k,p,d,extra){const key=subj+':'+niv;(CH[key]=CH[key]||[]).push([title,f,k||[]]);COURS[subj+'|'+title]=Object.assign({e:f,p:p?(Array.isArray(p[0])&&Array.isArray(p[0][1])?p:[['L’essentiel',p]]):[['L’essentiel',[f]]],d:d||[],r:[],x:[],s:[],c:[],k:k||[]},extra||{})}
/* mêmes chapitres pour plusieurs niveaux (sciences du cycle 4, réparties par chaque collège entre la 5e et la 3e) */
function shareC(subj,from,tos){tos.forEach(n=>{CH[subj+':'+n]=CH[subj+':'+from]})}
