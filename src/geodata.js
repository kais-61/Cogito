/* ===== Jeu de géographie : données des pays (populations arrondies, ordre de grandeur récent) ===== */
const GEO_RAW=`FR;EU;la France;Paris;68.4;551695;Euro;1
DE;EU;l'Allemagne;Berlin;84.5;357588;Euro;1
IT;EU;l'Italie;Rome;58.9;302068;Euro;1
ES;EU;l'Espagne;Madrid;48.6;505990;Euro;1
PT;EU;le Portugal;Lisbonne;10.6;92225;Euro;1
GB;EU;le Royaume-Uni;Londres;68.3;243610;Livre sterling;0
IE;EU;l'Irlande;Dublin;5.3;70273;Euro;1
BE;EU;la Belgique;Bruxelles;11.8;30689;Euro;1
NL;EU;les Pays-Bas;Amsterdam;17.9;41850;Euro;1
LU;EU;le Luxembourg;Luxembourg;0.67;2586;Euro;1
CH;EU;la Suisse;Berne;8.9;41285;Franc suisse;0
AT;EU;l'Autriche;Vienne;9.1;83879;Euro;1
PL;EU;la Pologne;Varsovie;36.6;312696;Złoty;1
CZ;EU;la Tchéquie;Prague;10.9;78871;Couronne tchèque;1
SK;EU;la Slovaquie;Bratislava;5.4;49035;Euro;1
HU;EU;la Hongrie;Budapest;9.6;93030;Forint;1
SI;EU;la Slovénie;Ljubljana;2.1;20273;Euro;1
HR;EU;la Croatie;Zagreb;3.9;56594;Euro;1
BA;EU;la Bosnie-Herzégovine;Sarajevo;3.2;51197;Mark convertible;0
RS;EU;la Serbie;Belgrade;6.6;77474;Dinar serbe;0
ME;EU;le Monténégro;Podgorica;0.62;13812;Euro;0
XK;EU;le Kosovo;Pristina;1.6;10887;Euro;0
AL;EU;l'Albanie;Tirana;2.7;28748;Lek;0
MK;EU;la Macédoine du Nord;Skopje;1.8;25713;Denar;0
GR;EU;la Grèce;Athènes;10.4;131957;Euro;1
BG;EU;la Bulgarie;Sofia;6.4;110994;Euro;1
RO;EU;la Roumanie;Bucarest;19;238397;Leu roumain;1
MD;EU;la Moldavie;Chișinău;2.4;33846;Leu moldave;0
UA;EU;l'Ukraine;Kyiv;37;603550;Hryvnia;0
BY;EU;la Biélorussie;Minsk;9.2;207600;Rouble biélorusse;0
LT;EU;la Lituanie;Vilnius;2.9;65300;Euro;1
LV;EU;la Lettonie;Riga;1.9;64589;Euro;1
EE;EU;l'Estonie;Tallinn;1.4;45339;Euro;1
FI;EU;la Finlande;Helsinki;5.6;338455;Euro;1
SE;EU;la Suède;Stockholm;10.5;450295;Couronne suédoise;1
NO;EU;la Norvège;Oslo;5.5;385207;Couronne norvégienne;0
DK;EU;le Danemark;Copenhague;5.9;42933;Couronne danoise;1
IS;EU;l'Islande;Reykjavik;0.39;103000;Couronne islandaise;0
RU;EU,AS;la Russie;Moscou;144;17098246;Rouble;0
MT;EU;Malte;La Valette;0.54;316;Euro;1
CY;EU;Chypre;Nicosie;1.3;9251;Euro;1
AD;EU;Andorre;Andorre-la-Vieille;0.08;468;Euro;0
MC;EU;Monaco;Monaco;0.04;2;Euro;0
SM;EU;Saint-Marin;Saint-Marin;0.03;61;Euro;0
LI;EU;le Liechtenstein;Vaduz;0.04;160;Franc suisse;0
TR;EU,AS;la Turquie;Ankara;85.3;783562;Livre turque;0
GE;AS;la Géorgie;Tbilissi;3.7;69700;Lari;0
AM;AS;l'Arménie;Erevan;2.8;29743;Dram;0
AZ;AS;l'Azerbaïdjan;Bakou;10.1;86600;Manat;0
KZ;AS;le Kazakhstan;Astana;20;2724900;Tenge;0
UZ;AS;l'Ouzbékistan;Tachkent;36;448978;Sum;0
TM;AS;le Turkménistan;Achgabat;6.5;491210;Manat turkmène;0
KG;AS;le Kirghizistan;Bichkek;7;199951;Som;0
TJ;AS;le Tadjikistan;Douchanbé;10;143100;Somoni;0
CN;AS;la Chine;Pékin;1410;9596961;Yuan;0
JP;AS;le Japon;Tokyo;124;377975;Yen;0
KR;AS;la Corée du Sud;Séoul;51.7;100210;Won;0
KP;AS;la Corée du Nord;Pyongyang;26;120538;Won nord-coréen;0
MN;AS;la Mongolie;Oulan-Bator;3.4;1564116;Tugrik;0
IN;AS;l'Inde;New Delhi;1430;3287263;Roupie indienne;0
PK;AS;le Pakistan;Islamabad;240;881913;Roupie pakistanaise;0
BD;AS;le Bangladesh;Dacca;173;147570;Taka;0
NP;AS;le Népal;Katmandou;30.9;147181;Roupie népalaise;0
BT;AS;le Bhoutan;Thimphou;0.78;38394;Ngultrum;0
LK;AS;le Sri Lanka;Sri Jayawardenapura Kotte;22;65610;Roupie srilankaise;0
AF;AS;l'Afghanistan;Kaboul;41;652230;Afghani;0
IR;AS;l'Iran;Téhéran;89;1648195;Rial iranien;0
IQ;AS;l'Irak;Bagdad;45;438317;Dinar irakien;0
SY;AS;la Syrie;Damas;23;185180;Livre syrienne;0
LB;AS;le Liban;Beyrouth;5.4;10452;Livre libanaise;0
IL;AS;Israël;Jérusalem (statut contesté);9.8;22145;Shekel;0
PS;AS;la Palestine;Ramallah (siège administratif);5.4;6020;Shekel;0
JO;AS;la Jordanie;Amman;11.3;89342;Dinar jordanien;0
SA;AS;l'Arabie saoudite;Riyad;36.9;2149690;Riyal saoudien;0
YE;AS;le Yémen;Sanaa;34;527968;Rial yéménite;0
OM;AS;Oman;Mascate;4.6;309500;Rial omanais;0
AE;AS;les Émirats arabes unis;Abou Dabi;9.5;83600;Dirham;0
QA;AS;le Qatar;Doha;2.7;11586;Riyal qatarien;0
BH;AS;Bahreïn;Manama;1.5;780;Dinar bahreïni;0
KW;AS;le Koweït;Koweït;4.3;17818;Dinar koweïtien;0
MM;AS;la Birmanie;Naypyidaw;54;676578;Kyat;0
TH;AS;la Thaïlande;Bangkok;71.8;513120;Baht;0
LA;AS;le Laos;Vientiane;7.6;236800;Kip;0
KH;AS;le Cambodge;Phnom Penh;17;181035;Riel;0
VN;AS;le Viêt Nam;Hanoï;100;331212;Dong;0
MY;AS;la Malaisie;Kuala Lumpur;34;330803;Ringgit;0
SG;AS;Singapour;Singapour;5.9;734;Dollar de Singapour;0
ID;AS;l'Indonésie;Jakarta;278;1904569;Roupie indonésienne;0
PH;AS;les Philippines;Manille;117;300000;Peso philippin;0
BN;AS;Brunei;Bandar Seri Begawan;0.45;5765;Dollar de Brunei;0
TL;AS;le Timor oriental;Dili;1.4;14874;Dollar américain;0
TW;AS;Taïwan;Taipei;23.4;36197;Nouveau dollar de Taïwan;0
MA;AF;le Maroc;Rabat;37;446550;Dirham marocain;0
DZ;AF;l'Algérie;Alger;46;2381741;Dinar algérien;0
TN;AF;la Tunisie;Tunis;12.5;163610;Dinar tunisien;0
LY;AF;la Libye;Tripoli;6.9;1759540;Dinar libyen;0
EG;AF;l'Égypte;Le Caire;112;1001450;Livre égyptienne;0
SD;AF;le Soudan;Khartoum;48;1861484;Livre soudanaise;0
SS;AF;le Soudan du Sud;Djouba;11;619745;Livre sud-soudanaise;0
ET;AF;l'Éthiopie;Addis-Abeba;126;1104300;Birr;0
ER;AF;l'Érythrée;Asmara;3.7;117600;Nakfa;0
DJ;AF;Djibouti;Djibouti;1.1;23200;Franc de Djibouti;0
SO;AF;la Somalie;Mogadiscio;18;637657;Shilling somalien;0
KE;AF;le Kenya;Nairobi;55;580367;Shilling kényan;0
UG;AF;l'Ouganda;Kampala;48;241550;Shilling ougandais;0
TZ;AF;la Tanzanie;Dodoma;67;947303;Shilling tanzanien;0
RW;AF;le Rwanda;Kigali;14;26338;Franc rwandais;0
BI;AF;le Burundi;Gitega;13;27834;Franc burundais;0
CD;AF;la république démocratique du Congo;Kinshasa;102;2344858;Franc congolais;0
CG;AF;le Congo;Brazzaville;6;342000;Franc CFA;0
GA;AF;le Gabon;Libreville;2.4;267668;Franc CFA;0
GQ;AF;la Guinée équatoriale;Malabo;1.7;28051;Franc CFA;0
CM;AF;le Cameroun;Yaoundé;28;475442;Franc CFA;0
CF;AF;la Centrafrique;Bangui;5.7;622984;Franc CFA;0
TD;AF;le Tchad;N'Djaména;18;1284000;Franc CFA;0
NE;AF;le Niger;Niamey;27;1267000;Franc CFA;0
NG;AF;le Nigeria;Abuja;224;923768;Naira;0
BJ;AF;le Bénin;Porto-Novo;13.7;114763;Franc CFA;0
TG;AF;le Togo;Lomé;9;56785;Franc CFA;0
GH;AF;le Ghana;Accra;34;238533;Cedi;0
CI;AF;la Côte d'Ivoire;Yamoussoukro;29;322463;Franc CFA;0
BF;AF;le Burkina Faso;Ouagadougou;23;274200;Franc CFA;0
ML;AF;le Mali;Bamako;23;1240192;Franc CFA;0
MR;AF;la Mauritanie;Nouakchott;4.9;1030700;Ouguiya;0
SN;AF;le Sénégal;Dakar;18;196722;Franc CFA;0
GM;AF;la Gambie;Banjul;2.7;11295;Dalasi;0
GW;AF;la Guinée-Bissau;Bissau;2.1;36125;Franc CFA;0
GN;AF;la Guinée;Conakry;14;245857;Franc guinéen;0
SL;AF;la Sierra Leone;Freetown;8.8;71740;Leone;0
LR;AF;le Liberia;Monrovia;5.4;111369;Dollar libérien;0
AO;AF;l'Angola;Luanda;37;1246700;Kwanza;0
ZM;AF;la Zambie;Lusaka;20;752612;Kwacha zambien;0
MW;AF;le Malawi;Lilongwe;21;118484;Kwacha malawite;0
MZ;AF;le Mozambique;Maputo;33;801590;Metical;0
ZW;AF;le Zimbabwe;Harare;16;390757;ZiG (or du Zimbabwe);0
BW;AF;le Botswana;Gaborone;2.7;581730;Pula;0
NA;AF;la Namibie;Windhoek;2.6;825615;Dollar namibien;0
ZA;AF;l'Afrique du Sud;Pretoria;62;1221037;Rand;0
LS;AF;le Lesotho;Maseru;2.3;30355;Loti;0
SZ;AF;l'Eswatini;Mbabane;1.2;17364;Lilangeni;0
MG;AF;Madagascar;Antananarivo;30;587041;Ariary;0
US;AN;les États-Unis;Washington;335;9833520;Dollar américain;0
CA;AN;le Canada;Ottawa;40;9984670;Dollar canadien;0
MX;AN;le Mexique;Mexico;129;1964375;Peso mexicain;0
GT;AN;le Guatemala;Guatemala;18;108889;Quetzal;0
BZ;AN;le Belize;Belmopan;0.41;22966;Dollar bélizien;0
SV;AN;le Salvador;San Salvador;6.3;21041;Dollar américain;0
HN;AN;le Honduras;Tegucigalpa;10.4;112492;Lempira;0
NI;AN;le Nicaragua;Managua;6.9;130373;Córdoba;0
CR;AN;le Costa Rica;San José;5.2;51100;Colón;0
PA;AN;le Panama;Panama;4.4;75417;Balboa;0
CU;AN;Cuba;La Havane;11;109884;Peso cubain;0
JM;AN;la Jamaïque;Kingston;2.8;10991;Dollar jamaïcain;0
HT;AN;Haïti;Port-au-Prince;11.7;27750;Gourde;0
DO;AN;la République dominicaine;Saint-Domingue;11.3;48671;Peso dominicain;0
BS;AN;les Bahamas;Nassau;0.41;13943;Dollar bahaméen;0
TT;AN;Trinité-et-Tobago;Port-d'Espagne;1.5;5128;Dollar de Trinité-et-Tobago;0
CO;AN;la Colombie;Bogota;52;1141748;Peso colombien;0
VE;AN;le Venezuela;Caracas;28;916445;Bolivar;0
GY;AN;le Guyana;Georgetown;0.8;214969;Dollar guyanien;0
SR;AN;le Suriname;Paramaribo;0.62;163820;Dollar surinamais;0
EC;AN;l'Équateur;Quito;18;283561;Dollar américain;0
PE;AN;le Pérou;Lima;34;1285216;Sol;0
BR;AN;le Brésil;Brasilia;203;8515767;Real;0
BO;AN;la Bolivie;Sucre;12.4;1098581;Boliviano;0
PY;AN;le Paraguay;Asuncion;6.9;406752;Guarani;0
CL;AN;le Chili;Santiago;19.6;756102;Peso chilien;0
AR;AN;l'Argentine;Buenos Aires;46;2780400;Peso argentin;0
UY;AN;l'Uruguay;Montevideo;3.4;176215;Peso uruguayen;0
AU;OC;l'Australie;Canberra;27;7692024;Dollar australien;0
NZ;OC;la Nouvelle-Zélande;Wellington;5.2;268021;Dollar néo-zélandais;0
PG;OC;la Papouasie-Nouvelle-Guinée;Port Moresby;10;462840;Kina;0
FJ;OC;les Fidji;Suva;0.93;18274;Dollar fidjien;0
SB;OC;les Îles Salomon;Honiara;0.72;28896;Dollar des Salomon;0
VU;OC;le Vanuatu;Port-Vila;0.33;12189;Vatu;0`;
const GEO={};GEO_RAW.split('\n').forEach(l=>{const [id,ct,art,cap,pop,area,cur,ue]=l.split(';');const m=art.match(/^(le |la |les |l')?(.*)$/);GEO[id]={id,ct:ct.split(','),full:art,nm:m[2].charAt(0).toUpperCase()+m[2].slice(1),cap,pop:+pop,area:+area,cur,ue:ue==='1'}});
const GREG={EU:{n:'Europe',i:'🏰',b:[-25,34,45,71.5],f:c=>c.ct.includes('EU')},AS:{n:'Asie',i:'🏯',b:[25,-11,150,62],f:c=>c.ct.includes('AS')},AF:{n:'Afrique',i:'🦁',b:[-20,-36,55,38],f:c=>c.ct.includes('AF')},AN:{n:'Amérique',i:'🌎',b:[-170,-56,-30,75],f:c=>c.ct.includes('AN')},OC:{n:'Océanie',i:'🦘',b:[110,-48,180,2],f:c=>c.ct.includes('OC')},WO:{n:'Le monde entier',i:'🌍',b:[-170,-57,190,80],f:()=>true},UE:{n:'Union européenne',i:'🇪🇺',b:[-12,34,35,70.5],f:c=>c.ue}};
const flagOf=id=>id==='XK'?'🇽🇰':String.fromCodePoint(...id.split('').map(c=>127397+c.charCodeAt(0)));
