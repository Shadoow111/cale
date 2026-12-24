// Combiné d'instruments et écran central de la voiture (canvas -> texture)
import {dessine} from './symboles.js'; import {allume} from './simu.js';
const F=(p,z)=>`${p} ${z}px "Overpass Variable",sans-serif`;
const MODES={confort:['CONFORT','#2563ff','#0b1f7a'],eco:['ECO','#4f9d17','#0a3a0b'],sport:['SPORT','#ff3b30','#6a0d0a'],perso:['MY SENSE','#b04dff','#3b0f66']};
export {MODES};
// position des témoins sur le combiné (pour les montrer et les reconnaître au toucher), d'après la photo d'une Clio 6 à la
// mise du contact : jaunes sous la vitesse, rouges au-dessus de la température, serrage et alerte à gauche, airbag à droite.
// Feux, portes et clignotants n'y sont pas allumés : ils occupent les deux colonnes des bords.
export const VOYANTS={cligno_g:[32,120],autohold:[32,172],porte:[32,218],alerte:[32,264],frein_p:[32,310],
 cligno_d:[990,120],route:[990,168],croisement:[990,214],airbag:[990,262],position:[990,310],brouillard_ar:[990,356],brouillard_av:[990,402],
 ceinture:[96,168],service:[138,302],abs:[126,340],esp:[159,340],esp_off:[192,340],collision:[225,340],freinage_off:[258,340],veille_off:[291,340],pneu:[324,340],attention:[359,340],voie_off:[366,382],moteur:[403,382],
 huile:[730,374],frein:[768,374],direction:[806,374],batterie:[844,374],stop:[893,374],temp_eau:[722,420],carburant:[131,422],jauge:[210,422]};
export function voyantA(uv){const x=uv.x*1024,y=uv.y*490;let m=null,d=40;for(const k in VOYANTS){const[a,b]=VOYANTS[k],q=k=='jauge'?Math.max(Math.abs(x-a)-58,Math.abs(y-b)-14,0):Math.hypot(x-a,y-b);if(q<d){d=q;m=k}}return m}
const quad=(c,P)=>{c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
const trait=(c,x,y0,y1,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='butt';c.beginPath();c.moveTo(x+(310-y0)*.5-27,y0);c.lineTo(x+(310-y1)*.5-27,y1);c.stroke()};
// segments inclinés au-dessus d'un filet, comme les jauges de carburant et de température
const jauge=(c,x,y,n,w,f,rouge)=>{for(let i=0;i<n;i++){const a=x+i*(w+3);c.fillStyle='#dfe6ea';const k=Math.max(0,Math.min(1,f*n-i));if(k>0){quad(c,[[a+6,y-9],[a+6+w*k,y-9],[a+w*k,y],[a,y]]);c.fill()}c.fillStyle='#6f7a80';c.fillRect(a-1,y+3,w,3);if(i==rouge){c.fillStyle='#e8231c';rouge?c.fillRect(a+w*.55,y+3,w*.45,3):c.fillRect(a-1,y+3,w*.45,3)}}};
export function combine(c,e,t){
 const W=1024,H=490; c.globalAlpha=1;c.fillStyle='#030506';c.fillRect(0,0,W,H);
 if(e.contact==0){ if(e.porteOuverte&&e.reveil){dessine(c,'porte',W/2,H/2,120,'#ff3b30',6)} return; }
 const [nom,c1,c2]=MODES[e.mode], blink=allume(e,t), demar=t-e.tContact<2.6||e.test, prete=e.contact==2, eco=e.mode=='eco', enc=eco?'#071004':'#fff', av=e.avaries||{};
 const N=(x,y,s,z,p=700,al='center',col='#fff')=>{c.fillStyle=col;c.font=F(p,z);c.textAlign=al;c.fillText(s,x,y)};
 // panneau de vitesse, clair au centre, coupé en biais, avec sa bande sombre
 c.fillStyle=c2;quad(c,[[390,24],[408,24],[296,322],[278,322]]);c.fill();
 const g=c.createRadialGradient(262,120,10,240,190,250);g.addColorStop(0,c1);g.addColorStop(.45,c1);g.addColorStop(1,c2);c.fillStyle=g;quad(c,[[62,84],[142,24],[392,24],[262,398],[72,398]]);c.fill();
 // ceintures : témoin et places
 {const x=96,y=222;c.fillStyle='#0b0e0b';c.beginPath();c.roundRect(x-13,y-29,26,58,9);c.fill();c.fillStyle='#2b312b';c.fillRect(x-9,y-17,18,8);const P=(dx,dy,ok,la)=>{c.fillStyle=la?(ok?'#5dff8f':'#ff3528'):'#8d968d';c.fillRect(x+dx-2.5,y+dy,5,5)};P(-5,-3,e.ceinture,1);P(5,-3,e.ceinturePass,0);for(const d of[-7,0,7])P(d,8,0,0);
  if(!e.ceinture&&(e.vitesse<20||t%.8<.5)||demar)dessine(c,'ceinture',...VOYANTS.ceinture,36,e.vitesse>1&&!e.ceinture?'#ff3528':'#fff',8)}
 // aides à la conduite et consigne
 {const act=e.aideActive,col=e.aide=='off'?(eco?'#1b2a12':'rgba(255,255,255,.55)'):act?(e.aide=='limiteur'?'#ffd27a':'#aaffcf'):'#fff';dessine(c,'adas',168,136,32,eco?'#1b2a12':'rgba(255,255,255,.55)',7);dessine(c,e.aide=='off'?'regulateur':e.aide,206,136,34,col,7);N(228,147,e.consigne&&e.aide!='off'?e.consigne:'---',30,750,'left',col)}
 // vitesse
 {const v=Math.round(e.vitesse),z=v>99?98:128;N(v>99?258:266,262,v,z,650,'center',enc);N(250,308,'km/h',23,600,'center',enc)}
 // panneau de limitation lu par la caméra
 if(e.limite){const vite=e.vitesse>e.limite+3&&t%1<.5;c.fillStyle='#fff';c.beginPath();c.arc(392,222,29,0,7);c.fill();c.strokeStyle='#e0202a';c.lineWidth=vite?12:7;c.beginPath();c.arc(392,222,25,0,7);c.stroke();N(392,232,e.limite,29,800,'center','#111')}
 else{c.fillStyle='#050708';c.strokeStyle='#8d979c';c.lineWidth=2;c.beginPath();c.arc(392,222,25,0,7);c.fill();c.stroke();c.fillStyle='#b9c3c8';for(const d of[-8,0,8])c.fillRect(390.5+d,220.5,3,3)}
 if(demar){c.strokeStyle='#d8c23a';c.lineWidth=2.4;c.beginPath();c.arc(431,222,10,0,7);c.stroke();N(431,228,'!',17,800,'center','#d8c23a')}
 // compte-tours : chiffres, filets inclinés, zone ECO verte, zone rouge
 const x0=476,L=30;
 if(e.auto){N(x0-4,176,'CHARGE',18,650,'left','#4dc48a');N(x0+212,176,'POWER',18,650,'right','#cfd8e6');const p=prete?Math.max(-1,Math.min(1,(e.accL||0)/3)):0;for(let i=0;i<24;i++){const k=(i-7)/17,on=k<0?p<0&&k>=p*.45:p>0&&k<=p;trait(c,x0+i*9,196,244,on?(k<0?'#4dff8a':'#fff'):'#37444a',5)}if(prete)N(x0-4,284,'READY',28,800,'left','#4dff8a');if(e.regime>300)N(x0+212,284,'moteur en marche',17,550,'right','#cfd8e6')}
 else{const r=e.regime/1000;
  if(r>.05)for(let i=0;i<r*8;i++)trait(c,x0+i*L/8,206,246,i>=48?'#ff4438':i>=12&&i<20?'#62e0a0':'#e9eff2',2.6);
  trait(c,x0,196,246,'#7d888d',1.6);for(const v of[1.5,2.5])trait(c,x0+v*L+12,194,290,'#2f9c74',2.6);for(const v of[6,7])trait(c,x0+v*L,196,246,'#d42a22',2.8);
  for(let i=0;i<=7;i++){if(i<6)c.fillStyle='#9aa5aa',c.fillRect(x0+i*L+10,243,3,3);N(x0+i*L-4,274,i,21,650,'center',i>=6?'#e2322a':'#eef2f4')}
  N(x0+3.4*L,182,'ECO',20,600,'center','#2f9c74');N(x0+5.4*L,310,'x1000',19,550,'center','#7d888d')}
 // rapport engagé, conseil de changement, consommation : au-dessus, une fois le moteur en marche
 if(prete||e.rapport){const rp=e.auto?e.rapportAuto:e.rapport==0?'N':e.rapport==7?'R':e.rapport;N(560,118,rp,64,750);if(e.conseil){const u=e.conseil>0;c.fillStyle='#4dff8a';quad(c,u?[[612,74],[630,102],[594,102]]:[[612,110],[630,82],[594,82]]);c.fill()}}
 if(prete){N(866,132,(e.conso||0).toFixed(1).replace('.',','),30,650,'right');N(872,132,'L/100',18,500,'left','#8d979c')}
 // compteurs kilométriques
 N(860,204,Math.floor(e.km),30,600,'right','#eef2f4');N(867,204,'km',21,500,'left','#8d979c');N(838,266,(e.trajet||0).toFixed(1),30,600,'right','#eef2f4');N(845,266,'km',21,500,'left','#8d979c');
 c.save();c.translate(878,240);c.scale(.68,.62);c.strokeStyle='#8d979c';c.lineWidth=2.6;c.lineJoin='round';c.stroke(new Path2D('M4 40Q2 28 10 24L30 20Q42 6 58 5H84Q104 6 116 20Q124 24 122 40H112M94 40H36M18 40H4M18 40a9 9 0 1 0 18 0a9 9 0 1 0-18 0M94 40a9 9 0 1 0 18 0a9 9 0 1 0-18 0M34 20H108M70 6V20'));c.restore();
 // carburant et température
 const bas=e.carburant<.12;dessine(c,'carburant',...VOYANTS.carburant,32,bas||demar?'#e8d23a':'#eef2f4',7);c.fillStyle=bas||demar?'#e8d23a':'#eef2f4';quad(c,[[149,417],[156,422],[149,427]]);c.fill();jauge(c,166,424,4,26,e.carburant,0);
 {const au=String(Math.round(e.carburant*780));N(290,432,au,26,600,'left');N(294+c.measureText(au).width,432,'km',19,500,'left','#8d979c')}
 dessine(c,'temp_eau',...VOYANTS.temp_eau,34,av.temp_eau||demar?'#ff3528':prete&&(e.eau??.18)<.3?'#5aa0ff':'#eef2f4',7);jauge(c,750,424,4,26,e.eau??.18,3);
 // témoins : à la mise du contact, tous s'allument
 const T=(k,col,on,z=32)=>{if(on||demar)dessine(c,k,...VOYANTS[k],z,col,7)},R='#ff3528',O='#ecd23c',G='#2fe06a',B='#5aa0ff';
 if((e.detresse||e.cligno<0)&&blink||demar)dessine(c,'cligno_g',...VOYANTS.cligno_g,46,G);if((e.detresse||e.cligno>0)&&blink||demar)dessine(c,'cligno_d',...VOYANTS.cligno_d,46,G);
 T('alerte',R,av.huile||av.temp_eau||av.frein||av.batterie,36);T('frein_p',R,e.freinPark,38);T('porte',R,e.porteOuverte,36);T('autohold',e.tenu?G:'#e3e9f2',e.hold,38);T('airbag','#ffa22a',av.airbag,38);
 if(av.moteur||av.abs||demar){const[x,y]=VOYANTS.service;c.fillStyle='#0b0e06';c.strokeStyle=O;c.lineWidth=2.4;c.beginPath();c.roundRect(x-21,y-14,42,28,6);c.fill();c.stroke();dessine(c,'service',x,y,26,O,8)}
 for(const k of['abs','esp','esp_off','collision','freinage_off','veille_off','pneu','attention','voie_off','moteur']){if(!(demar||av[k]||k=='moteur'&&e.contact==1))continue;const[x,y]=VOYANTS[k];c.fillStyle='rgba(6,12,4,.62)';c.beginPath();c.roundRect(x-15,y-16,30,32,7);c.fill();dessine(c,k,x,y,30,O,7)}
 T('huile',R,e.contact==1&&!e.auto||av.huile,36);T('frein',R,av.frein,36);T('direction',R,av.direction,34);T('batterie',R,e.contact==1&&!e.auto||av.batterie,34);T('stop',R,av.huile||av.temp_eau||av.frein||av.batterie,46);
 T('position',G,e.position&&!e.feuxOn,38);T('croisement',G,e.feuxOn,38);T('route',B,e.route&&e.feuxOn||e.appel>t,38);T('brouillard_ar',O,e.brouillardAr,38);T('brouillard_av',G,e.mauvais,38);
 if(e.message&&t<e.message.fin){c.fillStyle='rgba(6,10,20,.97)';c.beginPath();c.roundRect(440,322,274,92,14);c.fill();c.strokeStyle=e.message.col||'#6d7c92';c.lineWidth=3;c.stroke();let x=456;if(e.message.ico){dessine(c,e.message.ico,480,368,46,e.message.col||'#fff',7);x=514}const Z=e.message.txt.split('\n');Z.forEach((l,i)=>{c.fillStyle='#fff';c.textAlign='left';c.font=F(650,24);c.fillText(l,x,368+8+(i-(Z.length-1)/2)*29,704-x)})}
}
const av0=(e,k)=>(e.avaries||{})[k];
export const ZONES=[];
export function central(c,e,t){
 const W=1024,H=611;ZONES.length=0;c.fillStyle='#04060b';c.fillRect(0,0,W,H); if(e.contact==0)return;
 const [nom,c1,c2]=MODES[e.mode]; const z=(x,y,w,h,f)=>ZONES.push([x/W,y/H,(x+w)/W,(y+h)/H,f]);
 // barre latérale
 const M=[['accueil','M20 50L50 22L80 50V82H20Z'],['audio','M38 74a10 10 0 1 0 .1 0M38 74V24L76 16V64M66 66a10 10 0 1 0 .1 0'],['tel',null],['clim',null],['vehicule','M14 60L24 38H76L86 60V80H14ZM24 38L34 22H66L76 38']];
 M.forEach(([p,d],i)=>{const y=70+i*88;if(e.page==p){const g=c.createLinearGradient(0,0,92,0);g.addColorStop(0,c1);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(0,y-40,92,80)}
  if(d){c.save();c.translate(22,y-22);c.scale(.44,.44);c.strokeStyle='#fff';c.lineWidth=7;c.lineJoin='round';c.stroke(new Path2D(d));c.restore()}else dessine(c,p=='tel'?'tel':'ventil',44,y,44); z(0,y-44,92,88,()=>e.page=p)});
 const h=new Date();c.fillStyle='#fff';c.textAlign='right';c.font=F(600,30);c.fillText(`${e.tExt}°C   ${String(h.getHours()).padStart(2,'0')}:${String(h.getMinutes()).padStart(2,'0')}`,996,40);
 const carte=(x,y,w,hh,on)=>{c.fillStyle=on?c1:'#141a24';c.beginPath();c.roundRect(x,y,w,hh,16);c.fill()};
 if(e.page=='accueil'&&e.piste&&e.plan){const P=e.plan,[x0,z0,x1,z1]=P.b,k=Math.min(800/(x1-x0),420/(z1-z0)),X=x=>573+(x-(x0+x1)/2)*k,Y=z=>288+(z-(z0+z1)/2)*k;c.fillStyle=e.nuit?'#1a2433':'#d9ead2';c.beginPath();c.roundRect(112,62,884,452,20);c.fill();c.lineJoin=c.lineCap='round';for(const[w,col]of[[20,e.nuit?'#5a6c88':'#8e99a8'],[13,e.nuit?'#33435c':'#fff']]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();P.l.forEach(([x,z],i)=>i?c.lineTo(X(x),Y(z)):c.moveTo(X(x),Y(z)));c.closePath();c.stroke()}c.save();c.translate(X(e.pose.x),Y(e.pose.z));c.rotate(-e.pose.h);c.fillStyle='#2f7bff';c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(0,-26);c.lineTo(19,20);c.lineTo(0,9);c.lineTo(-19,20);c.closePath();c.stroke();c.fill();c.restore();c.fillStyle=e.nuit?'#dfe7f2':'#2b3442';c.font=F(700,26);c.textAlign='left';c.fillText('Piste d’entraînement',136,100);
 }else if(e.page=='accueil'){
  // seconde colonne : applications récentes
  for(const[i,k]of ['#28b7c9','#7a4bd6','#e9edf2','#2f7bff','#5b6573'].entries()){c.fillStyle=k;c.beginPath();c.arc(116,104+i*78,17,0,7);c.fill();c.strokeStyle=i==2?'#1b2430':'#fff';c.lineWidth=3.5;c.stroke(new Path2D(['M108 104H124M116 96V112','M107 186L116 176L125 186L116 194Z','M109 254L123 260L109 266','M116 328V348M109 341L116 348L123 341','M108 408H124V424H108Z'][i]))}
  c.save();c.beginPath();c.roundRect(150,62,846,452,20);c.clip();const N=e.nuit;c.fillStyle=N?'#1a2433':'#d9ead2';c.fillRect(150,62,846,452);
  c.fillStyle=N?'#222b3a':'#f1e6e8';c.fill(new Path2D('M470 62C520 150 455 230 480 330C500 420 640 440 610 514H996V62Z'));c.fillStyle=N?'#1d3440':'#c5e2bd';c.fill(new Path2D('M150 330C260 300 330 380 420 370L450 514H150Z'));c.fill(new Path2D('M820 62H996V170C930 190 850 140 820 62Z'));
  c.strokeStyle=N?'#46566e':'#fff';c.lineCap='round';c.lineJoin='round';for(const [w,p] of [[15,'M600 514C650 400 700 330 790 250C850 200 900 130 910 62'],[10,'M480 330C560 300 640 330 700 330M790 250C850 290 930 300 996 290M700 330C760 400 860 420 996 400'],[7,'M640 440L760 470L800 514M860 270L840 410M930 296L960 404M560 312L590 420L640 440M880 170L996 190M740 292L700 200L620 170L520 180M620 170L640 62']]){c.lineWidth=w;c.stroke(new Path2D(p))}
  c.strokeStyle='#2f7bff';c.lineWidth=9;c.stroke(new Path2D('M560 430C590 420 625 440 640 420C680 360 720 310 790 250C830 215 865 170 885 130'));
  c.fillStyle='#2f7bff';c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(560,404);c.lineTo(584,452);c.lineTo(560,440);c.lineTo(536,452);c.closePath();c.stroke();c.fill();
  c.fillStyle=N?'#93a1b5':'#5d6672';c.font=F(600,20);c.textAlign='left';c.fillText('Avenue de la Gare',660,366);c.fillText('Parc',230,250);
  for(let i=0;i<4;i++){const X=742+i*68;c.fillStyle='#20262f';c.beginPath();c.arc(X,104,27,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=3.5;c.stroke(new Path2D([`M${X-11} 106L${X} 95L${X+11} 106V115H${X-11}Z`,`M${X-10} 94H${X+10}V112H${X-10}ZM${X} 94V112`,`M${X-3} 94a8 8 0 1 0 .1 0M${X+4} 108L${X+11} 115`,`M${X-10} 98H${X+10}M${X-10} 104H${X+10}M${X-10} 110H${X+10}`][i]))}
  c.fillStyle='#20262f';c.beginPath();c.roundRect(170,440,250,56,14);c.fill();c.fillStyle='#fff';c.font=F(700,24);c.fillText('12 min   4,8 km',190,476);c.restore();
 }else if(e.page=='vehicule'){
  carte(112,66,340,440);c.fillStyle='#fff';c.textAlign='left';c.font=F(700,24);c.fillText('MULTI-SENSE',134,106);c.fillStyle=c1;c.font=F(800,50);c.fillText(nom,134,156);
  Object.keys(MODES).forEach((m,i)=>{const x=134+(i%2)*152,y=190+Math.floor(i/2)*92;c.fillStyle=e.mode==m?MODES[m][1]:'#222b38';c.beginPath();c.roundRect(x,y,142,78,12);c.fill();c.fillStyle='#fff';c.font=F(700,22);c.textAlign='center';c.fillText(MODES[m][0],x+71,y+47);z(x,y,142,78,()=>e.mode=m)});c.textAlign='left';
  c.font=F(500,22);c.fillStyle='#aab4c2';c.fillText('Pression des pneus',134,420);c.fillStyle=(e.avaries||{}).pneu?'#ffa800':'#35e06b';c.font=F(700,28);c.fillText((e.avaries||{}).pneu?'À contrôler':'Correcte',134,458);
  [['Limiteur',()=>e.aide=='limiteur',()=>e.cmd('vol_mode')],['Verrouillage',()=>e.verrou,()=>e.cmd('touche_verrou')],['Essuie-glace AR en marche AR',()=>e.essuieArAuto,()=>e.essuieArAuto=!e.essuieArAuto],['AutoHold',()=>e.hold,()=>e.cmd('autohold')]].forEach(([n,on,f],i)=>{const y=66+i*112;carte(470,y,526,98);c.fillStyle='#fff';c.font=F(600,27);c.textAlign='left';c.fillText(n,496,y+58);const o=on();c.fillStyle=o?c1:'#3a4554';c.beginPath();c.roundRect(900,y+30,72,38,19);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(o?953:919,y+49,15,0,7);c.fill();z(470,y,526,98,f)});
 }else if(e.page=='audio'){carte(112,66,884,440);c.fillStyle='#fff';c.font=F(800,46);c.textAlign='left';c.fillText('Radio',150,150);c.font=F(500,30);c.fillStyle='#aab4c2';c.fillText('FM 105.5',150,200);c.fillStyle='#fff';c.font=F(700,30);c.fillText('Volume '+e.volume,150,420);c.fillStyle='#222b38';c.fillRect(330,400,600,12);c.fillStyle=c1;c.fillRect(330,400,e.volume*20,12);for(let i=0;i<30;i++){c.fillRect(400+i*18,320,10,-(e.volume?20+60*Math.abs(Math.sin(t*3+i*1.7)):4))}z(150,370,400,120,()=>e.volume=Math.max(0,e.volume-3));z(560,370,420,120,()=>e.volume=Math.min(30,e.volume+3));
 }else if(e.page=='tel'){carte(112,66,884,440);c.fillStyle='#fff';c.font=F(800,42);c.textAlign='left';c.fillText('Téléphone',150,140);c.fillStyle='#aab4c2';c.font=F(500,28);c.fillText('Aucun appareil connecté',150,190);c.fillText('Au volant, le téléphone en main et les écouteurs sont interdits.',150,440);
 }else{ // clim
  carte(112,66,884,440);const P=[['degivrage_ar','degivreAr'],['voir_clair','voirClair'],['recyclage','recyclage'],['ac_max','acMax']];P.forEach(([k,s],i)=>{const x=140+i*210;c.fillStyle=e[s]?c1:'#222b38';c.beginPath();c.roundRect(x,96,190,130,14);c.fill();dessine(c,k,x+95,160,92);z(x,96,190,130,()=>e.cmd('touche_'+k))});
  c.fillStyle='#fff';c.font=F(800,96);c.textAlign='center';c.fillText(e.temp+'°',300,380);c.font=F(700,60);c.fillText('−',170,370);c.fillText('+',430,370);z(112,290,140,140,()=>e.temp=Math.max(15,e.temp-1));z(370,290,130,140,()=>e.temp=Math.min(28,e.temp+1));
  dessine(c,'ventil',620,350,90);for(let i=0;i<8;i++){c.fillStyle=i<e.vent?c1:'#2b3543';c.fillRect(690+i*32,386-i*9,22,-(20+i*0));c.fillRect(690+i*32,386,22,-(18+i*9))}z(600,280,380,180,()=>e.cmd('touche_ventil'));
 }
 const g=c.createLinearGradient(0,528,0,611);g.addColorStop(0,c2);g.addColorStop(1,'#07090f');c.fillStyle=g;c.fillRect(0,528,W,83);c.fillStyle=c1;c.fillRect(0,526,W,3);
 c.fillStyle='#fff';c.textAlign='left';c.font=F(700,36);c.fillText(e.vent?e.temp+'°C':'--°C',40,584);dessine(c,'ventil',200,570,44);c.fillText(e.vent||'OFF',230,584);c.fillStyle=e.ac?'#35e06b':'#8a94a2';c.fillText('A/C',400,584);dessine(c,'repartition',880,570,52,'#fff',6);
 const DIR=['Visage','Visage et pieds','Pieds','Pare-brise et pieds','Pare-brise'];c.fillStyle='#cfd6df';c.font=F(500,24);c.textAlign='right';c.fillText(DIR[e.repartition],840,582);z(0,528,500,83,()=>e.page='clim');z(560,528,464,83,()=>e.cmd('touche_repartition'));
}
