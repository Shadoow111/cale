// Conduite sur la piste : pédales, levier, commodos à l'écran, et un moniteur qui dit quoi faire ensuite
import {VUES} from './scene.js'; import {svg} from './symboles.js'; import {son} from './sons.js'; import {VOLANT_MAX,KMH} from './simu.js';
const $=(s,e=document)=>e.querySelector(s),fl=(d,x=24)=>`<svg class="ic" viewBox="0 0 ${x} 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch{}};
let sc,V,fini,Z,info=null,E;
export const enRoute=()=>!!Z;
export function conduire(scene,finir){sc=scene;V=sc.v;fini=finir;const e=V.e;V.reset();sc.conduire(true);V.S='';E={fautes:0,minStop:99,vite:0,gauche:0,parti:false,vuG:false,s0:null,dist:0};document.documentElement.classList.add('roule');
 Z=document.createElement('div');Z.id='poste';const b=(k,i,n,c='')=>`<button data-b="${k}" class="${c}" aria-label="${n}">${i}<span>${n}</span></button>`,ped=(k,n)=>`<div class="ped ${k}" data-p="${k}" role="slider" aria-label="${n}" aria-valuemin="0" aria-valuemax="100"><i></i><b>${n}<small></small></b></div>`;
 Z.innerHTML=`<div class="tete-r"><div class="dit" role="status" aria-live="polite"></div><button class="rond" data-b="fin" aria-label="Quitter la conduite">${fl('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
 <div class="oeil"><button data-o="g" aria-label="Regarder à gauche">${fl('<path d="M15 5l-7 7 7 7"/>')}</button><button data-o="r" aria-label="Regarder le rétroviseur intérieur">${fl('<path d="M4 8h16v6q0 2-2 2H6q-2 0-2-2zM12 8V4"/>')}</button><button data-o="v" aria-label="Changer de vue">${fl('<path d="M3 13l2-5q.6-1.500 2-1.500h10q1.400 0 2 1.500l2 5v5h-3v-2H6v2H3z"/>')}</button><button data-o="d" aria-label="Regarder à droite">${fl('<path d="M9 5l7 7-7 7"/>')}</button></div>
 <div class="bord"><canvas id="tdb" width="1024" height="490" role="img" aria-label="Tableau de bord"></canvas>
 <div class="etat" aria-live="off"><b></b><span></span><span></span></div>
 <div class="dir" role="slider" tabindex="0" aria-label="Volant : glisse à gauche ou à droite pour tourner" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0">${fl('<path d="M9 5l-6 6 6 6M3 11h11q6 0 6 7"/>')}<em></em><i>${fl('<circle cx="12" cy="12" r="9.500"/><circle cx="12" cy="12" r="2.600"/><path d="M2.700 11l6.700.500M21.300 11l-6.700.500M12 14.600V21"/>')}</i>${fl('<path d="M15 5l6 6-6 6M21 11H10q-6 0-6 7"/>')}</div>
 <div class="cde">${b('cg',svg('cligno_g'),'Gauche','cl')}${b('feux',svg('croisement'),'Feux')}${b('route',svg('route'),'Route')}${b('essuie',svg('essuie'),'Essuie')}${b('det',svg('detresse'),'Détresse')}${b('cd',svg('cligno_d'),'Droite','cl')}</div>
 <div class="cde c2">${b('start','<b>START</b>','Moteur')}${b('cein',svg('ceinture'),'Ceinture')}${b('park',svg('frein_p'),'Parking')}${b('aide',svg('limiteur'),'Limiteur')}${b('klax',fl('<path d="M4 10v4h4l6 4V6l-6 4zM18 9q2 3 0 6"/>'),'Klaxon')}</div>
 <div class="pieds">${e.auto?'':ped('embrayage','Embrayage')}<div class="boite ${e.auto?'au':''}">${e.auto?['P','R','N','D','B'].map(x=>`<button data-a="${x}">${x}</button>`).join(''):[7,1,3,5,0,2,4,6].map(x=>`<button data-r="${x}">${x==7?'R':x||'N'}</button>`).join('')}</div>${ped('frein','Frein')}${ped('accel','Accél.')}</div></div>`;
 $('#app').append(Z);sc.va('route',true);lier();sc.surVolant=dx=>{const e=V.e;if(dx===null){e.tientVolant=false;return}e.tientVolant=true;if(Math.abs(dx)>1)E.aTourne=true;e.volantA=Math.max(-VOLANT_MAX,Math.min(VOLANT_MAX,e.volantA-dx*.021*(1+Math.min(1,Math.abs(e.volantA)*.35))));sc.reveil(300)};
 sc.chaque=tic;V.surEvt=k=>{if(k=='cale')dis((+e.frein>.05?'Calé : pour t’arrêter, enfonce l’embrayage en même temps que le frein.':e.rapport>1?`Calé : la ${nom(e.rapport)} est trop haute pour repartir.`:'Calé : tu as relâché l’embrayage trop vite.')+' Embrayage à fond, puis START.','non',5,true);if(k=='frein_auto')dis('Frein de stationnement desserré tout seul au départ.','',2.5);if(k=='frein_refus')dis('La voiture ne se libère pas sans ceinture ni avec une porte ouverte.','non',3)};V.surEcran=peindre;V.S='';sc.taille();sc.reveil(1500)}
export function finir(){if(!Z)return;Z.remove();Z=null;document.documentElement.classList.remove('roule');sc.surVolant=sc.chaque=V.surEvt=V.surEcran=null;V.reset();sc.conduire(false);V.S='';fini()}
const dis=(t,c='',s=4,f=false)=>{info={t,c,fin:V.t+s};if(f){E.fautes++;vib([60,40,60])}};
function peindre(){const c=$('#tdb');if(c)c.getContext('2d').drawImage(V.cv[0].c,0,0)}
function oeil(d){const v=VUES.route;sc.vue='route';if(!sc.int)sc.va('route');sc.but.p.copy(v.p);sc.zoom=1;if(!d)sc.regarde(v.p,v.r);else if(d=='r'){const b=V.centre('retro_int');sc.regarde(v.p,b.min.clone().add(b.max).multiplyScalar(.5));sc.zoom=.62}else{const b=V.centre(d=='g'?'retro_g':'retro_d'),p=b.min.clone().add(b.max).multiplyScalar(.5);if(d=='g')p.z+=.22;sc.regarde(v.p,p);sc.zoom=.9}sc.reveil(900)}
function lier(){const e=V.e,dir=(f)=>{const t=f();if(t)dis(t,'',2.6)};
 // pédales : plus le doigt est bas, plus la pédale est enfoncée ; relâchée, elle remonte
 for(const p of Z.querySelectorAll('.ped')){const k=p.dataset.p;let id=null,t0=0,y0=0,bouge=false,etait=false;const pos=x=>{const r=p.getBoundingClientRect();let v=Math.max(0,Math.min(1,(x.clientY-r.top-r.height*.14)/(r.height*.62)));/* un simple appui agit déjà, même en haut */const m=k=='frein'?.42:.28;e[k]=m+(1-m)*v;sc.reveil(500)};
  p.addEventListener('pointerdown',x=>{x.preventDefault();p.setPointerCapture(x.pointerId);id=x.pointerId;t0=performance.now();y0=x.clientY;bouge=false;etait=E['bloc_'+k]&&e[k]>.6;E['tient_'+k]=true;E['bloc_'+k]=false;if(k=='embrayage')e[k]=1;else pos(x);if(k=='accel'){E.bloc_frein=false;/* vitesse passée, embrayage resté au plancher : accélérer le fait remonter */if(e.contact==2&&e.rapport&&!e.auto&&E.bloc_embrayage){E.bloc_embrayage=false;dis('L’embrayage remonte tout seul, garde l’accélérateur.','oui',2.2)}}vib(8)});
  p.addEventListener('pointermove',x=>{if(x.pointerId!=id)return;if(Math.abs(x.clientY-y0)>9)bouge=true;if(k=='embrayage'){const r=p.getBoundingClientRect();e[k]=Math.max(0,Math.min(1,1+(x.clientY-y0)/(r.height*.75)));sc.reveil(500)}else pos(x)});
  const f=x=>{if(x.pointerId!=id)return;id=null;E['tient_'+k]=false;const bref=!bouge&&performance.now()-t0<350;
   // l'embrayage reste au plancher quand on lève le doigt ; un nouvel appui bref le relâche en douceur. Le frein reste serré à l'arrêt.
   if(k=='embrayage'){E.bloc_embrayage=!(bref&&etait)&&e[k]>.6;if(E.bloc_embrayage)e[k]=1}else if(k=='frein'&&!E.tient_accel&&e.vitesse<.8&&!(bref&&etait)&&(e.contact!=2||e.auto)){E.bloc_frein=true;e[k]=1}};p.addEventListener('pointerup',f);p.addEventListener('pointercancel',f)}
 // volant : la position du doigt sur la barre donne l'angle ; moins de débattement quand la vitesse monte
 {const d=$('.dir',Z);let id=null;const pos=x=>{const r=d.getBoundingClientRect(),v=(x.clientX-r.left-r.width/2)/(r.width/2-26);E.dir=Math.max(-1,Math.min(1,v));e.tientVolant=true;sc.reveil(500)},f=x=>{if(x.pointerId!=id)return;id=null;E.dir=null;e.tientVolant=false};
  d.addEventListener('pointerdown',x=>{if(id!==null)return;x.preventDefault();d.setPointerCapture(x.pointerId);id=x.pointerId;E.aTourne=true;vib(8);pos(x)});d.addEventListener('pointermove',x=>{if(x.pointerId==id)pos(x)});d.addEventListener('pointerup',f);d.addEventListener('pointercancel',f);
  d.addEventListener('keydown',x=>{const s=x.key=='ArrowLeft'?-1:x.key=='ArrowRight'?1:0;if(!s)return;x.preventDefault();E.aTourne=true;E.dir=s*.6;e.tientVolant=true;sc.reveil(500)});for(const n of['keyup','blur'])d.addEventListener(n,()=>{if(id===null){E.dir=null;e.tientVolant=false}})}
 // clignotants : appui bref = trois éclats, appui tenu = le commodo reste enclenché
 for(const[s,n]of[['cg','cligno_g'],['cd','cligno_d']]){const b=$(`[data-b=${s}]`,Z);let t0=0,h=0;b.addEventListener('pointerdown',()=>{t0=1;h=setTimeout(()=>{t0=0;vib(18);dir(()=>V.cmd(n))},260)});const f=()=>{clearTimeout(h);if(t0){t0=0;const d=s=='cg'?-1:1;if(e.cligno&&!e.finCligno){V.cmd(e.cligno<0?'cligno_g':'cligno_d');dis('Clignotant éteint','',1.5)}else{V.cmd(n,'bref');dis('Trois éclats. Garde le doigt appuyé pour qu’il reste.','',2.6)}}};b.addEventListener('pointerup',f);b.addEventListener('pointercancel',()=>{clearTimeout(h);t0=0});b.addEventListener('keydown',x=>{if(x.key=='Enter'||x.key==' ')dir(()=>V.cmd(n))})}
 const A={fin:finir,feux:()=>dir(()=>V.cmd('bague_feux')),route:()=>dir(()=>V.cmd('route')),essuie:()=>dir(()=>V.cmd('essuie')),det:()=>dir(()=>V.cmd('detresse')),start:()=>{const k=e.auto?'frein':'embrayage';if(e.contact!=2&&e[k]<.5){V.cmd('contact',1);dis(e.auto?'Contact mis. Touche d’abord la pédale de frein, puis START.':'Contact mis. Touche d’abord la pédale d’embrayage, puis START.','non',4);return}dir(()=>V.cmd('bouton_start'))},cein:()=>dir(()=>V.cmd('ceinture_c')),park:()=>dir(()=>V.cmd('frein_parking')),aide:()=>{if(e.aide=='off'){V.cmd('vol_mode','limiteur');e.consigne=e.limite||50;e.aideActive=true;dis('Limiteur réglé sur '+e.consigne+' km/h','',2.6)}else dir(()=>V.cmd('vol_mode','off'))},klax:()=>V.cmd('klaxon')};
 // Android n'envoie de « click » que pour un doigt posé seul : avec une pédale tenue, il faut écouter pointerup
 const presse=new Map();Z.addEventListener('pointerdown',x=>{const b=x.target.closest('button');if(b&&x.button<1)presse.set(x.pointerId,b)});Z.addEventListener('pointercancel',x=>presse.delete(x.pointerId));
 Z.addEventListener('pointerup',x=>{const b=presse.get(x.pointerId);presse.delete(x.pointerId);if(!b||b.dataset.b=='fin')return;const r=b.getBoundingClientRect();if(x.clientX>r.left-14&&x.clientX<r.right+14&&x.clientY>r.top-14&&x.clientY<r.bottom+14)agit(b)});
 Z.addEventListener('click',x=>{const b=x.target.closest('button');if(b&&(b.dataset.b=='fin'||!x.detail))agit(b)});
 const agit=b=>{sc.reveil();const d=b.dataset;if(A[d.b])A[d.b]();else if(d.r!==undefined){const r=+d.r,t=V.cmd('levier_vitesse',r);vib(12);if(e.rapport!=r)dis(t,'non',2.6);else if(r)dis(t,'',1.6)}else if(d.a){const t=V.cmd('selecteur_auto',d.a);dis(t,e.rapportAuto==d.a?'':'non',2.4)}else if(d.o=='v'){if(sc.int){sc.va('ext');sc.vue='ext';sc.orb.y=Math.PI;sc.orb.h=.24;sc.orb.d=6.4;sc.traj=null}else oeil()}};
 for(const b of Z.querySelectorAll('[data-o]')){const o=b.dataset.o;if(o=='v')continue;b.addEventListener('pointerdown',x=>{b.setPointerCapture(x.pointerId);oeil(o);if(o=='g')E.vuG=V.t});for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>oeil())}
 for(const n of['contextmenu','selectstart'])Z.addEventListener(n,x=>x.preventDefault())}
// angle du volant au bout de la barre : tout le braquage pour manœuvrer, une grande courbe sur route
const butee=v=>VOLANT_MAX/(1+(v/32)**2);
// à chaque image : retour des pédales, position sur la piste, fautes, conseils
function tic(dt){if(!Z)return;const e=V.e,P=sc.piste,p=e.pose;if(E.dir!=null){const m=butee(e.vitesse),c=-Math.sign(E.dir)*Math.abs(E.dir)**1.5*m;e.volantA+=Math.max(-dt*11,Math.min(dt*11,c-e.volantA))}
 for(const[k,v]of[['embrayage',3.2],['frein',6],['accel',5]])if(!E['tient_'+k]&&!E['bloc_'+k]&&e[k]){
  // pied qui remonte tout seul : lent au point de patinage quand la voiture démarre, comme on l'apprend
  const doux=k=='embrayage'&&e.contact==2&&e.rapport&&e.vitesse<9&&e[k]<.82&&e[k]>.26;e[k]=Math.max(0,e[k]-dt*(doux?.22:v))}
 const r=P.repere(p),ville=r.s<245,dro=(()=>{const a=P.at(r.s,0),b=P.at(r.s+1,0);return(b.x-a.x)*-Math.sin(p.h)+(b.z-a.z)*-Math.cos(p.h)>.3})();
 e.limite=P.limite(r.s);e.hors=ville?r.o<-4.3||r.o>6.4:r.d>4.9;if(E.s0===null)E.s0=r.s;E.dist+=Math.abs(e.v)*dt;
 // obstacles : voitures garées et façades
 let choc=ville&&Math.abs(r.o)>8.4;for(const g of P.garees){const x=g.x-p.x,z=g.z-p.z,c=Math.cos(p.h),s=Math.sin(p.h),X=Math.abs(x*c-z*s),Y=Math.abs(x*s+z*c);if(X<1.72&&Y<4.15)choc=true}
 if(choc&&E.av){Object.assign(p,E.av);if(e.vitesse>1.5)dis('Choc. Je te replace sur ta voie.','non',4,true);e.v=0;E.replace=V.t+1.4}else if(!choc)E.av={x:p.x,z:p.z,h:p.h};
 if(E.replace&&V.t>E.replace){E.replace=0;const s=r.s,a=P.at(s,1.75),b=P.at(s+1,1.75);p.x=a.x;p.z=a.z;p.h=Math.atan2(a.x-b.x,a.z-b.z);e.v=0;e.volantA=0;E.av={x:p.x,z:p.z,h:p.h};if(!e.auto){e.rapport=0;E.bloc_embrayage=false}}
 // stop
 const q=P.stopS-r.s;if(dro&&q<9&&q>0)E.minStop=Math.min(E.minStop,e.vitesse);if(q>12)E.juge=false;if(E.q>0&&q<=0&&dro&&E.q<5&&!E.juge){E.juge=true;if(E.minStop>1)dis('Stop non marqué : les roues doivent s’arrêter complètement. 135 € et 4 points.','non',5,true);else dis('Arrêt bien marqué au stop.','oui',3);E.minStop=99}E.q=q;
 // vitesse, côté de la route, départ
 E.vite=e.vitesse>e.limite+5?E.vite+dt:0;if(E.vite>1.5&&E.zone!=e.limite){E.zone=e.limite;dis(`Trop vite : ${Math.round(e.vitesse)} km/h pour ${e.limite}.`,'non',4,true)}if(!E.vite)E.zone=0;
 E.gauche=dro&&r.o<-.7&&e.vitesse>8?E.gauche+dt:0;if(E.gauche>1.6){E.gauche=-6;dis('Tu es à gauche de la chaussée : serre à droite.','non',4,true)}
 if(!E.parti&&E.dist>1.2&&e.v>0){E.parti=true;if(!(e.cligno<0))dis('Départ sans clignotant gauche.','non',4,true);else if(!E.vuG)dis('Départ sans regarder l’angle mort à gauche.','non',4,true);else dis('Bon départ. Rejoins ta voie et accélère doucement.','oui',3.5)}
 if(E.dist>900&&r.s>94&&r.s<100){dis(E.fautes?`Tour terminé avec ${E.fautes} faute${E.fautes>1?'s':''}. Recommence pour faire mieux.`:'Tour terminé sans faute.',E.fautes?'':'oui',7);E.dist=2;E.fautes=0}
 if(!e.ceinture&&e.vitesse>10&&Math.floor(V.t*1.3)!=E.b){E.b=Math.floor(V.t*1.3);son('bip')}
 // affichage, dix fois par seconde
 if((E.td=(E.td||0)+dt)<.09)return;E.td=0;for(const b of Z.querySelectorAll('.ped')){const v=+e[b.dataset.p];b.style.setProperty('--p',v.toFixed(2));b.setAttribute('aria-valuenow',Math.round(v*100))}
 {const d=$('.dir',Z),x=-Math.sign(e.volantA)*Math.min(1,Math.abs(e.volantA)/butee(e.vitesse))**(1/1.5);d.style.setProperty('--x',(E.dir??x).toFixed(3));d.style.setProperty('--a',(-e.volantA).toFixed(2)+'rad');d.setAttribute('aria-valuenow',Math.round((E.dir??x)*100))}
 const on={cg:e.cligno<0||e.detresse,cd:e.cligno>0||e.detresse,feux:e.feuxOn||e.position,route:e.route,essuie:e.essuie,det:e.detresse,start:e.contact==2,cein:e.ceinture,park:e.freinPark,aide:e.aide!='off'};for(const k in on)$(`[data-b=${k}]`,Z).classList.toggle('on',!!on[k]);
 for(const b of Z.querySelectorAll('.boite button'))b.classList.toggle('on',b.dataset.a?b.dataset.a==e.rapportAuto:+b.dataset.r==e.rapport);
 const ra=+e.accel>.05?raison(e):'';etat(e,ra);const f=$('.dit',Z);let t,c='';if(ra&&E.tient_accel){t=ra;c='non'}else if(info&&V.t<info.fin){t=info.t;c=info.c}else t=conseil(e,r,q,dro);if(f.textContent!=t)f.textContent=t;f.className='dit '+(c||'');f.hidden=!t;
 const ici=cible(e);if(ici!=E.ici){E.ici=ici;for(const b of Z.querySelectorAll('.ici'))b.classList.remove('ici');if(ici)$(ici,Z)?.classList.add('ici')}}
// pourquoi l'accélérateur n'a pas d'effet, et quoi faire
const nom=r=>r==7?'marche arrière':r==1?'1re':r+'e';
function raison(e){const emb=+e.embrayage;
 if(e.contact!=2)return'Moteur éteint : accélérer ne fait rien. '+(e.auto?'Frein, puis START.':'Embrayage, puis START.');
 if(e.freinPark&&(!e.ceinture||e.porteOuverte))return e.ceinture?'Frein de stationnement serré : une porte est ouverte.':'Frein de stationnement serré : boucle ta ceinture pour partir.';
 if(e.auto&&/[PN]/.test(e.rapportAuto))return`Tu es sur ${e.rapportAuto} : les roues ne sont pas entraînées. Frein, puis D.`;
 if(!e.auto){if(!e.rapport)return'Point mort : le moteur tourne dans le vide. Embrayage, puis '+(e.vitesse<8?'1.':'une vitesse.');
  if(emb>.78)return'Embrayage enfoncé : le moteur tourne dans le vide. Relâche-le.';
  if(e.rapport>1&&e.rapport<7&&e.vitesse<KMH[e.rapport]*.75)return`La ${nom(e.rapport)} est trop haute à cette allure : passe la ${nom(Math.max(1,KMH.findIndex((k,i)=>i&&e.vitesse<k*2)))}.`}
 if(+e.frein>.2)return'Tu freines en même temps : lâche le frein.';
 if(e.aideActive&&e.aide=='limiteur'&&e.vitesse>e.consigne-2)return`Limiteur à ${e.consigne} km/h : il bloque l’accélérateur.`;
 return''}
// ce que fait la voiture en ce moment, et l'effet de chaque pédale
function etat(e,ra){const emb=e.auto?0:+e.embrayage,fr=+e.frein,ga=+e.accel,v=e.vitesse,lie=e.auto?/[RDB]/.test(e.rapportAuto):e.rapport&&emb<.78,acc=E.acc=(E.acc||0)*.6+(e.accL||0)*Math.sign(e.v||1)*.4;let t,c='';
 if(v<.5){t=e.contact!=2?'Moteur éteint':fr>.05||e.tenu?'À l’arrêt, frein serré':e.freinPark?'À l’arrêt, frein de parking':'À l’arrêt';c=ga>.05&&ra?'non':''}
 else if(fr>.05){t='Tu freines';c='fr'}else if(ga>.05)[t,c]=ra?['Accélérateur sans effet','non']:acc>.12?['Tu accélères','oui']:['Vitesse stable','oui'];
 else if(!lie)t='Roue libre';else if(acc<-.12)t='Frein moteur';else t='Tu roules';if(e.v<-.1)t+=', en arrière';
 const B=$('.etat',Z),w=(x,s)=>{if(x.textContent!=s)x.textContent=s};w(B.children[0],t);B.className='etat '+c;w(B.children[1],e.auto?'Position '+e.rapportAuto:e.rapport?(e.rapport==7?'Marche arrière':nom(e.rapport)):'Point mort');w(B.children[2],Math.round(v)+' km/h, limite '+e.limite);
 const P={embrayage:emb>.78?'Enfoncé':emb>.3?'Patine':'Relâché',frein:fr<.05?'':E.bloc_frein?'Maintenu':Math.round(fr*100)+' %',accel:ga<.05?'':ra?'Sans effet':Math.round(ga*100)+' %'};
 for(const p of Z.querySelectorAll('.ped')){const k=p.dataset.p;w($('small',p),P[k]);p.classList.toggle('actif',k=='accel'?ga>.05&&!ra:k=='frein'?fr>.05:emb>.3);p.classList.toggle('vide',k=='accel'&&ga>.05&&!!ra)}}
// prochaine commande à toucher pour partir, mise en évidence à l'écran
function cible(e){const p=k=>`[data-p=${k}]`,emb=+e.embrayage;if(!e.ceinture)return'[data-b=cein]';const k=e.auto?'frein':'embrayage';if(e.contact!=2)return e[k]>.5?'[data-b=start]':p(k);if(e.vitesse>=1)return E.parti&&!E.aTourne&&e.vitesse>4?'.dir':'';
 if(e.auto){if(/[PN]/.test(e.rapportAuto))return e.frein>.1?'[data-a=D]':p('frein')}else if(!e.rapport)return emb>.5?'[data-r="1"]':p(k);
 if(!E.parti){if(!(e.cligno<0))return'[data-b=cg]';if(!E.vuG)return'[data-o=g]'}return p('accel')}
function conseil(e,r,q,dro){const emb=+e.embrayage;
 if(!e.ceinture)return'Boucle ta ceinture.';
 if(e.contact!=2)return e.auto?(+e.frein>.5?'Frein enfoncé. Touche START.':'Touche la pédale de frein.'):emb>.5?'Embrayage enfoncé. Touche START.':'Touche la pédale d’embrayage : elle reste au plancher.';
 if(e.vitesse<1){
  if(e.auto){if(e.rapportAuto=='P'||e.rapportAuto=='N')return'Frein appuyé, passe sur D.'}
  else if(!e.rapport)return emb>.5?'Passe la 1re : touche 1.':'Touche la pédale d’embrayage.';
  if(!E.parti){if(!(e.cligno<0))return'Clignotant gauche : garde le doigt appuyé pour qu’il reste.';if(!E.vuG)return'Regarde à gauche : rétroviseur, puis angle mort.'}
  if(q>0&&q<9&&dro)return'Arrêt marqué. Regarde à gauche et à droite, puis repars.';
  return e.auto?'Appuie sur l’accélérateur : le frein se relâche tout seul.':emb>.82?'Appuie sur l’accélérateur : l’embrayage remonte tout seul.':'Garde un peu d’accélérateur pendant que l’embrayage remonte.'}
 if(q>0&&q<75&&dro)return q<12?'Arrête-toi à la ligne, puis embrayage.':'Stop devant : freine, rétrograde.';
 const pa=sc.piste.passage-r.s;if(pa>0&&pa<35&&dro)return'Passage piétons : ralentis et observe les trottoirs.';
 if(E.parti&&!E.aTourne&&e.vitesse>4)return'Pour tourner, glisse le doigt sur la barre du volant.';
 if(!e.auto&&e.vitesse<9&&e.rapport>1&&emb<.3)return'Embrayage, sinon le moteur va caler.';
 if(e.conseil>0)return`Lâche les gaz, embrayage, passe la ${e.rapport+1}e.`;if(e.conseil<0)return`Le moteur force : repasse la ${e.rapport-1}${e.rapport==2?'re':'e'}.`;
 if(e.hors)return'Reviens sur la chaussée.';
 if(e.route&&e.limite<=50)return'En ville éclairée, repasse en croisement.';
 return''}
