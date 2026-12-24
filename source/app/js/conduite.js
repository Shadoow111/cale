// Conduite sur la piste : pédales, levier, commodos à l'écran, et un moniteur qui dit quoi faire ensuite
import {VUES} from './scene.js'; import {svg} from './symboles.js'; import {son} from './sons.js'; import {VOLANT_MAX} from './simu.js';
const $=(s,e=document)=>e.querySelector(s),fl=(d,x=24)=>`<svg class="ic" viewBox="0 0 ${x} 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch{}};
let sc,V,fini,Z,info=null,E;
export const enRoute=()=>!!Z;
export function conduire(scene,finir){sc=scene;V=sc.v;fini=finir;const e=V.e;V.reset();sc.conduire(true);V.S='';E={fautes:0,minStop:99,vite:0,gauche:0,parti:false,vuG:false,s0:null,dist:0};document.documentElement.classList.add('roule');
 Z=document.createElement('div');Z.id='poste';const b=(k,i,n,c='')=>`<button data-b="${k}" class="${c}" aria-label="${n}">${i}<span>${n}</span></button>`,ped=(k,n)=>`<div class="ped ${k}" data-p="${k}" role="slider" aria-label="${n}" aria-valuemin="0" aria-valuemax="100"><i></i><b>${n}</b></div>`;
 Z.innerHTML=`<div class="tete-r"><div class="dit" role="status" aria-live="polite"></div><button class="rond" data-b="fin" aria-label="Quitter la conduite">${fl('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
 <div class="oeil"><button data-o="g" aria-label="Regarder à gauche">${fl('<path d="M15 5l-7 7 7 7"/>')}</button><button data-o="r" aria-label="Regarder le rétroviseur intérieur">${fl('<path d="M4 8h16v6q0 2-2 2H6q-2 0-2-2zM12 8V4"/>')}</button><button data-o="v" aria-label="Changer de vue">${fl('<path d="M3 13l2-5q.6-1.500 2-1.500h10q1.400 0 2 1.500l2 5v5h-3v-2H6v2H3z"/>')}</button><button data-o="d" aria-label="Regarder à droite">${fl('<path d="M9 5l7 7-7 7"/>')}</button></div>
 <div class="bord"><canvas id="tdb" width="1024" height="490" role="img" aria-label="Tableau de bord"></canvas>
 <div class="cde">${b('cg',svg('cligno_g'),'Gauche','cl')}${b('feux',svg('croisement'),'Feux')}${b('route',svg('route'),'Route')}${b('essuie',svg('essuie'),'Essuie')}${b('det',svg('detresse'),'Détresse')}${b('cd',svg('cligno_d'),'Droite','cl')}</div>
 <div class="cde c2">${b('start','<b>START</b>','Moteur')}${b('cein',svg('ceinture'),'Ceinture')}${b('park',svg('frein_p'),'Parking')}${b('aide',svg('limiteur'),'Limiteur')}${b('klax',fl('<path d="M4 10v4h4l6 4V6l-6 4zM18 9q2 3 0 6"/>'),'Klaxon')}</div>
 <div class="pieds">${e.auto?'':ped('embrayage','Embrayage')}<div class="boite ${e.auto?'au':''}">${e.auto?['P','R','N','D','B'].map(x=>`<button data-a="${x}">${x}</button>`).join(''):[7,1,3,5,0,2,4,6].map(x=>`<button data-r="${x}">${x==7?'R':x||'N'}</button>`).join('')}</div>${ped('frein','Frein')}${ped('accel','Accél.')}</div></div>`;
 $('#app').append(Z);sc.va('route',true);lier();sc.surVolant=dx=>{const e=V.e;if(dx===null){e.tientVolant=false;return}e.tientVolant=true;e.volantA=Math.max(-VOLANT_MAX,Math.min(VOLANT_MAX,e.volantA-dx*.021*(1+Math.min(1,Math.abs(e.volantA)*.35))));sc.reveil(300)};
 sc.chaque=tic;V.surEvt=k=>{if(k=='cale')dis('Calé : tu as relâché l’embrayage trop vite. Embrayage à fond, puis START.','non',5,true);if(k=='frein_auto')dis('Frein de stationnement desserré tout seul au départ.','',2.5);if(k=='frein_refus')dis('La voiture ne se libère pas sans ceinture ni avec une porte ouverte.','non',3)};V.surEcran=peindre;V.S='';sc.taille();sc.reveil(1500)}
export function finir(){if(!Z)return;Z.remove();Z=null;document.documentElement.classList.remove('roule');sc.surVolant=sc.chaque=V.surEvt=V.surEcran=null;V.reset();sc.conduire(false);V.S='';fini()}
const dis=(t,c='',s=4,f=false)=>{info={t,c,fin:V.t+s};if(f){E.fautes++;vib([60,40,60])}};
function peindre(){const c=$('#tdb');if(c)c.getContext('2d').drawImage(V.cv[0].c,0,0)}
function oeil(d){const v=VUES.route;sc.vue='route';if(!sc.int)sc.va('route');sc.but.p.copy(v.p);sc.zoom=1;if(!d)sc.regarde(v.p,v.r);else if(d=='r'){const b=V.centre('retro_int');sc.regarde(v.p,b.min.clone().add(b.max).multiplyScalar(.5));sc.zoom=.62}else{const b=V.centre(d=='g'?'retro_g':'retro_d'),p=b.min.clone().add(b.max).multiplyScalar(.5);if(d=='g')p.z+=.22;sc.regarde(v.p,p);sc.zoom=.9}sc.reveil(900)}
function lier(){const e=V.e,dir=(f)=>{const t=f();if(t)dis(t,'',2.6)};
 // pédales : plus le doigt est bas, plus la pédale est enfoncée ; relâchée, elle remonte
 for(const p of Z.querySelectorAll('.ped')){const k=p.dataset.p;let id=null;const pos=x=>{const r=p.getBoundingClientRect();let v=Math.max(0,Math.min(1,(x.clientY-r.top-r.height*.10)/(r.height*.66)));e[k]=E['vise_'+k]=v;sc.reveil(500)};
  p.addEventListener('pointerdown',x=>{x.preventDefault();p.setPointerCapture(x.pointerId);id=x.pointerId;E['tient_'+k]=true;if(k=='embrayage')e[k]=E['vise_'+k]=1;else pos(x);if(k=='embrayage')E.y0=x.clientY;vib(8)});
  p.addEventListener('pointermove',x=>{if(x.pointerId!=id)return;if(k=='embrayage'){const r=p.getBoundingClientRect();e[k]=Math.max(0,Math.min(1,1+(x.clientY-E.y0)/(r.height*.75)));sc.reveil(500)}else pos(x)});
  const f=x=>{if(x.pointerId!=id)return;id=null;E['tient_'+k]=false};p.addEventListener('pointerup',f);p.addEventListener('pointercancel',f)}
 // clignotants : appui bref = trois éclats, appui tenu = le commodo reste enclenché
 for(const[s,n]of[['cg','cligno_g'],['cd','cligno_d']]){const b=$(`[data-b=${s}]`,Z);let t0=0,h=0;b.addEventListener('pointerdown',()=>{t0=1;h=setTimeout(()=>{t0=0;vib(18);dir(()=>V.cmd(n))},260)});const f=()=>{clearTimeout(h);if(t0){t0=0;const d=s=='cg'?-1:1;if(e.cligno&&!e.finCligno){V.cmd(e.cligno<0?'cligno_g':'cligno_d');dis('Clignotant éteint','',1.5)}else{V.cmd(n,'bref');dis('Trois éclats. Garde le doigt appuyé pour qu’il reste.','',2.6)}}};b.addEventListener('pointerup',f);b.addEventListener('pointercancel',()=>{clearTimeout(h);t0=0});b.addEventListener('keydown',x=>{if(x.key=='Enter'||x.key==' ')dir(()=>V.cmd(n))})}
 const A={fin:finir,feux:()=>dir(()=>V.cmd('bague_feux')),route:()=>dir(()=>V.cmd('route')),essuie:()=>dir(()=>V.cmd('essuie')),det:()=>dir(()=>V.cmd('detresse')),start:()=>dir(()=>V.cmd('bouton_start')),cein:()=>dir(()=>V.cmd('ceinture_c')),park:()=>dir(()=>V.cmd('frein_parking')),aide:()=>{if(e.aide=='off'){V.cmd('vol_mode','limiteur');e.consigne=e.limite||50;e.aideActive=true;dis('Limiteur réglé sur '+e.consigne+' km/h','',2.6)}else dir(()=>V.cmd('vol_mode','off'))},klax:()=>V.cmd('klaxon')};
 Z.addEventListener('click',x=>{const b=x.target.closest('button');if(!b)return;sc.reveil();const d=b.dataset;if(A[d.b])A[d.b]();else if(d.r!==undefined){const r=+d.r,t=V.cmd('levier_vitesse',r);vib(12);if(e.rapport!=r)dis(t,'non',2.6);else if(r)dis(t,'',1.6)}else if(d.a){const t=V.cmd('selecteur_auto',d.a);dis(t,e.rapportAuto==d.a?'':'non',2.4)}else if(d.o=='v'){if(sc.int){sc.va('ext');sc.vue='ext';sc.orb.y=Math.PI;sc.orb.h=.24;sc.orb.d=6.4;sc.traj=null}else oeil()}});
 for(const b of Z.querySelectorAll('[data-o]')){const o=b.dataset.o;if(o=='v')continue;b.addEventListener('pointerdown',x=>{b.setPointerCapture(x.pointerId);oeil(o);if(o=='g')E.vuG=V.t});for(const n of['pointerup','pointercancel'])b.addEventListener(n,()=>oeil())}
 for(const n of['contextmenu','selectstart'])Z.addEventListener(n,x=>x.preventDefault())}
// à chaque image : retour des pédales, position sur la piste, fautes, conseils
function tic(dt){if(!Z)return;const e=V.e,P=sc.piste,p=e.pose;for(const[k,v]of[['embrayage',3.2],['frein',6],['accel',5]])if(!E['tient_'+k]&&e[k])e[k]=Math.max(0,e[k]-dt*v);
 const r=P.repere(p),ville=r.s<245,dro=(()=>{const a=P.at(r.s,0),b=P.at(r.s+1,0);return(b.x-a.x)*-Math.sin(p.h)+(b.z-a.z)*-Math.cos(p.h)>.3})();
 e.limite=P.limite(r.s);e.hors=ville?r.o<-4.3||r.o>6.4:r.d>4.9;if(E.s0===null)E.s0=r.s;E.dist+=Math.abs(e.v)*dt;
 // obstacles : voitures garées et façades
 let choc=ville&&Math.abs(r.o)>8.4;for(const g of P.garees){const x=g.x-p.x,z=g.z-p.z,c=Math.cos(p.h),s=Math.sin(p.h),X=Math.abs(x*c-z*s),Y=Math.abs(x*s+z*c);if(X<1.72&&Y<4.15)choc=true}
 if(choc&&E.av){Object.assign(p,E.av);if(e.vitesse>1.5)dis('Choc. Recule doucement et redresse.','non',4,true);e.v=0}else if(!choc)E.av={x:p.x,z:p.z,h:p.h};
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
 const on={cg:e.cligno<0||e.detresse,cd:e.cligno>0||e.detresse,feux:e.feuxOn||e.position,route:e.route,essuie:e.essuie,det:e.detresse,start:e.contact==2,cein:e.ceinture,park:e.freinPark,aide:e.aide!='off'};for(const k in on)$(`[data-b=${k}]`,Z).classList.toggle('on',!!on[k]);
 for(const b of Z.querySelectorAll('.boite button'))b.classList.toggle('on',b.dataset.a?b.dataset.a==e.rapportAuto:+b.dataset.r==e.rapport);
 const f=$('.dit',Z);let t,c='';if(info&&V.t<info.fin){t=info.t;c=info.c}else t=conseil(e,r,q,dro);if(f.textContent!=t)f.textContent=t;f.className='dit '+(c||'');f.hidden=!t}
function conseil(e,r,q,dro){const emb=+e.embrayage;
 if(!e.ceinture)return'Boucle ta ceinture.';
 if(e.contact!=2)return e.auto?'Garde le frein appuyé, puis touche START.':'Garde l’embrayage appuyé, puis touche START.';
 if(e.vitesse<1){
  if(e.auto){if(e.rapportAuto=='P'||e.rapportAuto=='N')return'Frein appuyé, passe sur D.'}
  else if(!e.rapport)return'Embrayage à fond, passe la 1re.';
  if(!E.parti){if(!(e.cligno<0))return'Clignotant gauche : garde le doigt appuyé pour qu’il reste.';if(!E.vuG)return'Regarde à gauche : rétroviseur, puis angle mort.'}
  if(q>0&&q<9&&dro)return'Arrêt marqué. Regarde à gauche et à droite, puis repars.';
  return e.auto?'Lâche le frein, accélère doucement.':emb>.75?'Remonte lentement l’embrayage jusqu’à ce que la voiture avance, avec un filet de gaz.':'Embrayage à fond, puis relâche-le lentement.'}
 if(q>0&&q<75&&dro)return q<12?'Arrête-toi à la ligne, puis embrayage.':'Stop devant : freine, rétrograde.';
 const pa=sc.piste.passage-r.s;if(pa>0&&pa<35&&dro)return'Passage piétons : ralentis et observe les trottoirs.';
 if(!e.auto&&e.vitesse<9&&e.rapport>1&&emb<.3)return'Embrayage, sinon le moteur va caler.';
 if(e.conseil>0)return`Lâche les gaz, embrayage, passe la ${e.rapport+1}e.`;if(e.conseil<0)return`Le moteur force : repasse la ${e.rapport-1}${e.rapport==2?'re':'e'}.`;
 if(e.hors)return'Reviens sur la chaussée.';
 if(e.route&&e.limite<=50)return'En ville éclairée, repasse en croisement.';
 return''}
