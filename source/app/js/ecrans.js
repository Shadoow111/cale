// Combiné d'instruments et écran central de la voiture (canvas -> texture)
import {dessine} from './symboles.js'; import {allume} from './simu.js';
const F=(p,z)=>`${p} ${z}px "Overpass Variable",sans-serif`;
const MODES={confort:['CONFORT','#2563ff','#0b1f7a'],eco:['ECO','#2fbf4a','#0c4a20'],sport:['SPORT','#ff3b30','#6a0d0a'],perso:['MY SENSE','#b04dff','#3b0f66']};
export {MODES};
// position des témoins sur le combiné (pour les montrer et les reconnaître au toucher), d'après les photos officielles :
// deux colonnes dans le cadre noir, les feux en bas du panneau bleu, les alertes en haut
export const VOYANTS={cligno_g:[44,176],stop:[44,240],frein_p:[44,304],ceinture:[44,368],porte:[44,112],cligno_d:[980,176],frein:[980,240],airbag:[980,304],service:[980,368],autohold:[980,112],
 moteur:[500,40],abs:[558,40],esp:[616,40],pneu:[674,40],direction:[732,40],batterie:[500,98],huile:[558,98],temp_eau:[616,98],position:[136,232],croisement:[136,290],route:[136,174],brouillard_av:[194,348],brouillard_ar:[136,348],carburant:[150,452],jauge:[262,452]};
export function voyantA(uv){const x=uv.x*1024,y=uv.y*490;let m=null,d=46;for(const k in VOYANTS){const[a,b]=VOYANTS[k],q=k=='jauge'?Math.max(Math.abs(x-a)-78,Math.abs(y-b)-14,0):Math.hypot(x-a,y-b);if(q<d){d=q;m=k}}return m}
const quad=(c,P)=>{c.beginPath();P.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
export function combine(c,e,t){
 const W=1024,H=490; c.globalAlpha=1;c.fillStyle='#020308';c.fillRect(0,0,W,H);
 if(e.contact==0){ if(e.porteOuverte&&e.reveil){dessine(c,'porte',W/2,H/2,120,'#ff3b30',6)} return; }
 const [nom,c1,c2]=MODES[e.mode], blink=allume(e,t), demar=t-e.tContact<2.6||e.test, prete=e.contact==2;
 const N=(x,y,s,z,p=700,al='center',col='#fff')=>{c.fillStyle=col;c.font=F(p,z);c.textAlign=al;c.fillText(s,x,y)};
 // panneau de vitesse : dégradé clair vers la diagonale
 const g=c.createRadialGradient(330,230,20,300,240,320);g.addColorStop(0,c1);g.addColorStop(.35,c1);g.addColorStop(1,c2);c.fillStyle=g;quad(c,[[92,14],[452,14],[316,428],[92,428]]);c.fill();
 c.fillStyle='rgba(255,255,255,.20)';quad(c,[[428,14],[452,14],[316,428],[292,428]]);c.fill();
 // panneau de droite et socle, plus sombres
 const g3=c.createLinearGradient(760,400,960,20);g3.addColorStop(0,'rgba(0,0,0,0)');g3.addColorStop(1,c2);c.fillStyle=g3;quad(c,[[866,14],[936,14],[936,394],[742,394]]);c.fill();
 const g4=c.createLinearGradient(0,330,0,440);g4.addColorStop(0,'rgba(0,0,0,0)');g4.addColorStop(1,c2);c.fillStyle=g4;quad(c,[[345,340],[762,340],[736,432],[315,432]]);c.fill();
 // vitesse
 N(382-(e.vitesse>=99.5?0:14),268,Math.round(e.vitesse),e.vitesse>=99.5?112:128,800,'right');N(318,308,'km/h',26,600);N(116,408,nom,27,700,'left',e.mode=='confort'?'#8fb6ff':'#fff');
 // rapport engagé, conseil de changement
 const rp=e.auto?e.rapportAuto:e.rapport==0?'N':e.rapport==7?'R':e.rapport;N(372,112,rp,62,800);if(e.conseil){const u=e.conseil>0;c.fillStyle='#4dff8a';quad(c,u?[[412,74],[430,100],[394,100]].map(([x,y])=>[x+6,y-8]):[[412,112],[430,86],[394,86]].map(([x,y])=>[x+6,y-2]));c.fill()}
 // limiteur ou régulateur, avec la consigne
 {const act=e.aideActive,col=e.aide=='off'?'rgba(255,255,255,.45)':act?(e.aide=='limiteur'?'#ffd27a':'#7dffb0'):'#fff';dessine(c,e.aide=='off'?'regulateur':e.aide,212,88,44,col,6);N(240,100,e.consigne&&e.aide!='off'?e.consigne:'---',36,700,'left',col)}
 // panneau de limitation lu par la caméra
 c.lineWidth=3;if(e.limite){const vite=e.vitesse>e.limite+3&&t%1<.5;c.fillStyle='#fff';c.beginPath();c.arc(436,238,36,0,7);c.fill();c.strokeStyle='#e0202a';c.lineWidth=vite?14:9;c.beginPath();c.arc(436,238,31,0,7);c.stroke();N(436,251,e.limite,36,800,'center','#111')}
 else{c.fillStyle='#0a0d14';c.strokeStyle='#e8edf5';c.beginPath();c.arc(436,238,32,0,7);c.fill();c.stroke();N(436,246,'---',26,600)}
 // compte-tours en barres inclinées, ou jauge de l'hybride
 c.save();c.translate(496,256);
 if(e.auto){N(0,-74,'CHARGE',22,650,'left','#7dffb0');N(240,-74,'POWER',22,650,'right','#cfd8e6');const p=(e.contact==2?Math.max(-1,Math.min(1,(e.accL||0)/3)):0);for(let i=0;i<26;i++){const k=(i-8)/18,on=k<0?p<0&&k>=p*.45:p>0&&k<=p;c.fillStyle=on?(k<0?'#4dff8a':'#fff'):'#2a3342';c.save();c.translate(i*9.1,0);c.transform(1,0,-.36,1,0,0);c.fillRect(0,-52,5.8,46);c.restore()}if(prete)N(0,38,'READY',36,800,'left','#4dff8a');if(e.regime>300)N(130,37,'moteur en marche',19,550,'left','#cfd8e6')}
 else{const r=e.regime/1000,L=232/7;for(let i=0;i<42;i++){const v=i/6;c.save();c.translate(i*L/6,0);c.transform(1,0,-.36,1,0,0);const on=v<r-.02,gr=i%6==0;c.fillStyle=on?(v>=6?'#ff4438':'#fff'):v>=6?'#5a1a1c':v>=1.5&&v<2.5?'#1c6b3c':'#2a3342';c.fillRect(0,-54,on?5.6:gr?3:2,48);c.restore()}
  for(let i=0;i<=7;i++)N(i*L-6,28,i,26,700,'center',i>=6?'#ff5a4a':'#fff');N(2*L+14,-66,'ECO',19,750,'center','#4dd884');N(236,60,'x1000 tr/min',19,550,'right','#b9c4d4')}
 c.restore();
 // consommation instantanée
 {const v=e.contact==2?(e.conso||0):0;N(832,262,v.toFixed(1).replace('.',','),38,750,'right');N(832,290,'L/100',19,550,'right','#cfd8e6');for(let i=0;i<=20;i++){const y=322-i*9.2,x=846+i*3.6;c.fillStyle=i<=v+.001&&e.contact==2?'#fff':'#46536b';c.fillRect(x,y,i%5?9:16,i%5?2.2:3.4);if(i%5==0)N(x+22,y+8,i,19,650,'left')}}
 // bas : carburant, autonomie, kilométrage, température
 const bas=e.carburant<.12;dessine(c,'carburant',150,452,42,bas||demar?'#ffb000':'#fff',6);c.fillStyle='#fff';quad(c,[[122,452],[131,445],[131,459]]);c.fill();for(let i=0;i<4;i++)for(let j=0;j<2;j++){const k=(i*2+j)/8;c.fillStyle=k<e.carburant?(i==0&&j==0?'#ff4a3d':'#fff'):'#333c48';c.save();c.transform(1,0,-.36,1,184+i*42+j*19,458);c.fillRect(0,-10,j?19:19.5,10);c.restore()}
 const au=String(Math.round(e.carburant*780));N(360,462,au,34,700,'left');N(364+c.measureText(au).width,462,'km',21,550,'left');
 N(700,462,Math.floor(e.km).toLocaleString('fr-FR').replace(/\u202f/g,' ')+' km',27,650,'right','#e3e9f2');N(520,462,(e.trajet||0).toFixed(1).replace('.',',')+' km',22,550,'center','#9fb0c8');
 dessine(c,'temp_eau',776,452,36,av0(e,'temp_eau')?'#ff3528':'#fff',7);for(let i=0;i<8;i++){c.fillStyle=i/8<(e.eau??.18)?'#fff':i>6?'#7a2020':'#333c48';c.save();c.transform(1,0,-.36,1,808+i*16,458);c.fillRect(0,-9,14,9);c.restore()}
 // témoins : pendant deux secondes à la mise du contact, tous s'allument
 const T=(k,col,on,z=46)=>{if(on||demar)dessine(c,k,...VOYANTS[k],z,col,7)},R='#ff3528',O='#ffa800',V='#2fe06a',B='#5aa0ff',av=e.avaries||{};
 if((e.detresse||e.cligno<0)&&blink||demar)dessine(c,'cligno_g',...VOYANTS.cligno_g,56,V);if((e.detresse||e.cligno>0)&&blink||demar)dessine(c,'cligno_d',...VOYANTS.cligno_d,56,V);
 T('stop',R,av.huile||av.temp_eau||av.frein||av.batterie);T('frein_p',R,e.freinPark);T('ceinture',R,!e.ceinture&&(e.vitesse<20||t%.8<.5));T('porte',R,e.porteOuverte);T('frein',R,av.frein);T('airbag',R,av.airbag);T('service',O,av.moteur||av.abs);T('autohold',e.tenu?V:'#e3e9f2',e.hold);
 T('moteur',O,av.moteur||e.contact==1);T('abs',O,av.abs);T('esp',O,av.esp);T('pneu',O,av.pneu);T('direction',R,av.direction);T('batterie',R,e.contact==1&&!e.auto||av.batterie);T('huile',R,e.contact==1&&!e.auto||av.huile);T('temp_eau',R,av.temp_eau);
 const pas=(k,col,on)=>{if(!on&&!demar)return;const[x,y]=VOYANTS[k];c.fillStyle='rgba(2,4,14,.72)';c.beginPath();c.roundRect(x-27,y-26,54,52,12);c.fill();dessine(c,k,x,y,42,col,7)};
 pas('position',V,e.position&&!e.feuxOn);pas('croisement',V,e.feuxOn);pas('route',B,e.route&&e.feuxOn||e.appel>t);pas('brouillard_ar',O,e.brouillardAr);pas('brouillard_av',V,e.mauvais);
 if(e.message&&t<e.message.fin){c.fillStyle='rgba(6,10,20,.96)';c.beginPath();c.roundRect(444,322,378,96,16);c.fill();c.strokeStyle=e.message.col||'#6d7c92';c.lineWidth=3;c.stroke();let x=464;if(e.message.ico){dessine(c,e.message.ico,494,370,54,e.message.col||'#fff',7);x=532}const L=e.message.txt.split('\n');L.forEach((l,i)=>{c.fillStyle='#fff';c.textAlign='left';c.font=F(650,27);c.fillText(l,x,370+9+(i-(L.length-1)/2)*32,808-x)})}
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
