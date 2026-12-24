// Conduite automatique d'un tour complet, avec les mêmes pédales et le même volant que l'utilisateur
import {spawnSync} from 'child_process';
const code=`permis.rouler();await att(400);const e=V.e,P=sc.piste,L=[];let der='';const dt=1/30,z=document.querySelector('.dit');sc.visible=false;
const pas=n=>{for(let i=0;i<n;i++){V.t+=dt;const T=[e.embrayage,e.frein,e.accel];V.applique(dt);sc.chaque(dt);[e.embrayage,e.frein,e.accel]=T;if(z.textContent!=der){der=z.textContent;L.push(Math.round(P.repere(e.pose).s)+' '+der)}}};
let t00;const auto=AUTO;V.cmd('ceinture_c');pas(20);if(auto){e.auto=true;e.frein=1;V.cmd('bouton_start');pas(20);e.frein=1;V.cmd('selecteur_auto','D')}else{e.embrayage=1;V.cmd('bouton_start');pas(20);e.embrayage=1;V.cmd('levier_vitesse',1)}V.cmd('cligno_g');pas(10);document.querySelector('[data-o=g]').dispatchEvent(new PointerEvent('pointerdown',{pointerId:1}));pas(5);
t00=V.t;const Q=[];let dist=0,cale=0,maxO=0,vm=0,t0=V.t;const emb=c=>{e.embrayage=c};let ph=auto?9:1;
for(let i=0;i<30*260;i++){const r=P.repere(e.pose),s=r.s,v=e.vitesse;dist+=Math.abs(e.v)*dt;vm=Math.max(vm,v);if(dist>15)maxO=Math.max(maxO,Math.abs(r.o-1.75));
 const la=Math.max(5,e.v*1.0+3),c=P.at(s+la,1.75),dx=c.x-e.pose.x,dz=c.z-e.pose.z,fx=-Math.sin(e.pose.h),fz=-Math.cos(e.pose.h),x=dx*-fz+dz*fx,k=2*-x/(dx*dx+dz*dz);e.tientVolant=true;const vis=Math.max(-7,Math.min(7,-Math.atan(k*2.59)*14.2*-1));e.volantA+=Math.max(-.35,Math.min(.35,vis-e.volantA));
 let vis2=Math.min(P.limite(s),P.limite(s+Math.max(0,v*.9)),62)-3;const q=P.stopS-s;if(q>0&&q<60&&!window.stopfait)vis2=Math.min(vis2,Math.sqrt(Math.max(0,q-4.5)*2*1.8)*3.6);if(q>0&&q<7&&v<.3&&!window.stopfait){window.stopfait=1;ph=auto?9:1;t0=V.t}
 const ec=vis2-v;e.accel=Math.max(0,Math.min(.8,ec*.09+.12));e.frein=ec<-2?Math.min(1,-ec*.05):0;if(q>0&&q<8&&!window.stopfait&&v<8){e.frein=.6;e.accel=0}
 if(!auto){if(v<9&&(ph!=1)&&e.rapport>1||q>0&&q<9&&!window.stopfait&&v<12){emb(1);if(v<4||!window.stopfait)V.cmd('levier_vitesse',v<6?1:2);ph=v<1?1:ph;if(window.stopfait||q>12||q<0){ph=1;t0=V.t}}
  else if(ph==1){const u=(V.t-t0)/2.6;emb(Math.max(0,1-u));e.accel=Math.max(e.accel,.28);e.accel=Math.min(e.accel,.4);if(u>1)ph=2}
  else if(ph==2){if(e.conseil>0&&e.rapport<5){emb(1);pas(6);emb(1);V.cmd('levier_vitesse',e.rapport+1);t0=V.t;ph=3}else if(e.conseil<0){emb(1);pas(6);emb(1);V.cmd('levier_vitesse',e.rapport-1);t0=V.t;ph=3}}
  else if(ph==3){const u=(V.t-t0)/.5;emb(Math.max(0,1-u));if(u>1)ph=2}}
 if(q>-1&&q<9&&i%5==0)Q.push([+q.toFixed(1),+v.toFixed(1),+(+e.frein).toFixed(1),+(+e.accel).toFixed(1),window.stopfait|0]);pas(1);if(e.contact==1){cale++;e.embrayage=1;e.accel=0;V.cmd('bouton_start');pas(30);emb(1);V.cmd('levier_vitesse',1);ph=1;t0=V.t;if(cale>4)break}
 if(dist>P.lg+20)break}
sc.visible=true;return{tour:Math.round(dist),lg:Math.round(P.lg),duree:Math.round(V.t-t00),cale,Q:Q.slice(0,40).join(' '),ecartMax:+maxO.toFixed(2),vmax:Math.round(vm),L}`;
for(const a of ['false','true']){const r=spawnSync('node',['outils/essai.mjs','essais/tour'+a,code.replace('AUTO',a)],{env:{...process.env,V:'1',D:'.6',A:'300'},encoding:'utf8'});const m=r.stdout.split('\n').find(l=>/^0 /.test(l));if(!m){console.log(r.stdout,r.stderr);process.exit(1)}const o=JSON.parse(m.slice(2));console.log(a=='true'?'AUTOMATIQUE':'MANUELLE',JSON.stringify({...o,L:0}));o.L.forEach(l=>console.log('  ',l))}
