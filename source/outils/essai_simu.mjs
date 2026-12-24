// Essai du moteur de simulation, sans écran : node outils/essai_simu.mjs
import {simule,cligno,KMH} from '../app/js/simu.js';
const N=()=>({contact:0,tContact:-9,vitesse:0,regime:0,rapport:0,rapportAuto:'P',auto:false,cligno:0,aide:'off',aideActive:false,consigne:0,carburant:.6,km:0,embrayage:0,frein:0,accel:0,freinPark:false,ceinture:true,volantA:0,piste:true,pose:{x:0,z:0,h:0}});
let t,L,ko=0;const va=(e,s,f)=>{const a=t;for(;t<a+s;t+=1/30){f&&f(t-a);simule(e,1/30,t,x=>L.push(x))}},neuf=x=>{t=100;L=[];return Object.assign(N(),x)},ok=(n,c,i)=>{console.log(c?'ok  ':'RATÉ',n,i??'');if(!c)ko++};
let e=neuf({contact:2,tContact:90,regime:850});va(e,5);ok('ralenti stable',Math.abs(e.regime-850)<90,e.regime|0);
e=neuf({contact:2,regime:850,embrayage:1,rapport:1});va(e,1);e.embrayage=0;va(e,1.5);ok('embrayage lâché d’un coup : cale',e.contact==1&&L.includes('cale'));
e=neuf({contact:2,regime:850,embrayage:1,rapport:1});va(e,1);va(e,4,s=>e.embrayage=Math.max(0,1-s/3));ok('relâché doucement sans gaz : ça part',e.contact==2&&e.vitesse>4,e.vitesse.toFixed(1));
e=neuf({contact:2,regime:850,embrayage:1,rapport:1});va(e,2.5,s=>{e.embrayage=1-s/2.5;e.accel=.25});ok('départ normal',e.contact==2&&e.vitesse>6,e.vitesse.toFixed(1));
const T0=t;e.accel=1;let c=null;while(t<T0+40){if(e.regime>5600&&e.rapport<6){e.embrayage=1;va(e,.25);e.rapport++;e.embrayage=0}va(e,.05);if(e.vitesse>=100){c=t-T0;break}}ok('0 à 100 km/h entre 8 et 13 s',c>8&&c<13,c?.toFixed(1));
const d0=e.pose.z;e.accel=0;e.embrayage=1;e.frein=1;va(e,8);ok('freinage depuis 100 : 38 à 60 m',e.v==0&&d0-e.pose.z>38&&d0-e.pose.z<60,(d0-e.pose.z).toFixed(0)+' m');
for(let r=2;r<7;r++){const v=KMH[r]*2;const s=neuf({contact:2,regime:2000,rapport:r,v:v/3.6,accel:.4});va(s,2);ok('rapport '+r+' tient',s.contact==2,s.regime|0)}
e=neuf({contact:2,regime:850,embrayage:1,rapport:7});va(e,1);va(e,5,s=>e.embrayage=Math.max(0,1-s/4));ok('marche arrière recule',e.v<-1&&e.pose.z>0,[e.v.toFixed(2),e.pose.z.toFixed(2),e.contact]);
e=neuf({contact:2,regime:850,freinPark:true,rapport:1,embrayage:1});va(e,3,s=>{e.embrayage=1-s/3;e.accel=.3});ok('frein à main se desserre seul avec ceinture',!e.freinPark&&e.v>0);
e=neuf({contact:2,regime:850,freinPark:true,ceinture:false,rapport:1,embrayage:1});va(e,3,s=>{e.embrayage=1-s/3;e.accel=.2});ok('sans ceinture il reste serré',e.freinPark&&e.vitesse<1);
e=neuf({contact:2,regime:850,piste:false,rapport:1,embrayage:1});va(e,2,s=>{e.embrayage=1-s/2});ok('au salon la voiture ne roule pas',e.vitesse==0);
e=neuf({contact:1});cligno(e,t,-1,true);va(e,2.2);const a=e.cligno;va(e,.2);ok('impulsion : trois éclats puis arrêt',a==-1&&e.cligno==0);
e=neuf({contact:1});cligno(e,t,-1);va(e,5);const b=e.cligno;e.volantA=2;va(e,.1);e.volantA=0;va(e,.1);ok('verrouillé, puis retour avec le volant',b==-1&&e.cligno==0);
e=neuf({contact:2,regime:2500,rapport:4,v:20,accel:.5,aide:'limiteur',aideActive:true,consigne:80});va(e,40);ok('limiteur à 80',Math.abs(e.vitesse-79)<3,e.vitesse.toFixed(1));
e=neuf({contact:2,regime:2000,rapport:4,v:16,aide:'regulateur',aideActive:true,consigne:70});va(e,40);ok('régulateur à 70',Math.abs(e.vitesse-70)<3,e.vitesse.toFixed(1));e.frein=.3;va(e,.2);ok('le frein le met en veille',!e.aideActive);
e=neuf({contact:2,auto:true,rapportAuto:'D'});va(e,5);ok('automatique : rampe en D',e.vitesse>4&&e.vitesse<9,e.vitesse.toFixed(1));e.rapportAuto='P';va(e,2);ok('P immobilise',e.v==0);
e=neuf({contact:2,regime:2000,rapport:3,v:10});e.tientVolant=true;e.volantA=2;va(e,1);ok('volant à gauche : tourne à gauche',e.pose.h>.1&&e.pose.x<0);
process.exit(ko?1:0);
