// Simulation : moteur, embrayage, boîte, freins, direction, clignotants. Sans dépendance, pour pouvoir la tester seule.
const borne=(v,a,b)=>v<a?a:v>b?b:v,lisse=(a,b,x)=>{x=borne((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const PERIODE=.76;
// km/h pour 1 000 tr/min, du 1er au 6e rapport, puis marche arrière
export const KMH=[0,7.6,14.2,21.8,29.6,37.5,45.5,-8.2];
const MASSE=1180,INERTIE=.16,RALENTI=850,PAS=1/240;
export const allume=(e,t)=>((t-(e.tCligno||0))%PERIODE)<PERIODE/2;
export const VOLANT_MAX=7.8;
const couple=n=>n<900?95:n<1800?95+(n-900)/900*95:n<4000?190:190-(n-4000)*.026;
export function cligno(e,t,s,bref){e.cligno=s;e.tCligno=t;e.finCligno=bref&&s?t+3*PERIODE:0;e.tourne=0}
/** Avance la voiture de dt secondes. e : état partagé avec l'affichage ; ev(nom) : événement (cale, frein_auto…). */
export function simule(e,dt,t,ev=()=>{}){
 // clignotants : impulsion de trois éclats, retour automatique quand le volant revient
 if(e.finCligno&&t>=e.finCligno){e.cligno=0;e.finCligno=0}
 if(e.cligno&&!e.finCligno){const a=-e.cligno*e.volantA;if(a>1.1)e.tourne=1;else if(e.tourne&&a<.35){e.cligno=0;e.tourne=0;ev('retour_cligno')}}
 const emb=e.auto?0:+e.embrayage,fr=+e.frein,gaz=e.accel===true?.2:+e.accel,k=KMH[e.rapport],n=Math.max(1,Math.ceil(dt/PAS)),h=dt/n,prise=1-lisse(.32,.80,emb);
 let v=e.v||0,w=e.regime||0;const v0=v;
 // aides
 let g=gaz;const kmh=Math.abs(v)*3.6,sens=e.auto?(e.rapportAuto=='R'?-1:1):(e.rapport==7?-1:1);
 if(e.aideActive&&e.consigne){if(e.aide=='limiteur'&&gaz<.96)g=Math.min(g,borne((e.consigne-kmh)*.25,0,1));
  if(e.aide=='regulateur'&&e.piste){if(fr>.05||kmh<25){e.aideActive=false;ev('veille')}else g=Math.max(g,borne(.18+(e.consigne-kmh)*.12,0,1))}}
 // AutoHold et desserrage automatique du frein de stationnement
 const veut=e.contact==2&&gaz>.06&&(e.auto?/[RDB]/.test(e.rapportAuto):e.rapport&&emb<.75);
 if(e.freinPark&&veut&&e.piste){if(e.ceinture&&!e.porteOuverte){e.freinPark=false;ev('frein_auto')}else ev('frein_refus')}
 if(e.hold&&e.piste&&Math.abs(v)<.05&&fr>.3)e.tenu=true;if(!e.hold||veut)e.tenu=false;
 const fixe=!e.piste,Ff=fr*fr*10500+(e.freinPark?9000:0)+(e.tenu?6000:0)+(fixe?60000:0)+(e.auto&&e.rapportAuto=='P'?20000:0);let conso=0,sec=e.hors?900:0;
 for(let i=0;i<n;i++){let F=0;
  if(e.auto){// hybride : moteur électrique seul à basse vitesse
   if(e.contact==2&&/[RDB]/.test(e.rapportAuto)&&!fixe){const P=g*105e3;F=Math.min(5200,P/Math.max(3,Math.abs(v)));if(g<.02&&fr<.05&&Math.abs(v)<1.9)F=750;if(g<.02&&v*sens>2.2)F=e.rapportAuto=='B'?-1500:-420;F*=sens}
   const c=e.contact==2?(kmh>48||g>.55?1100+kmh*14+g*1700:0):0;w+=(c-w)*Math.min(1,h*3);conso+=w>400?.4+g*9:0}
  else{let T=0;if(e.contact==2){T=(w<6300?g*couple(w):0)-(15+w*.0055);if(w<RALENTI+60)T+=borne((RALENTI+30-w)*.7,0,88);conso+=.35+g*w*.0022}else T=w>0?-(22+w*.01):0;
   let Tc=0;if(k){const W=v*3.6/k*1000;Tc=borne((w-W)*1.4,-prise*265,prise*265);F=borne(Tc*104.72*3.6/k*.9,-6200,6200)}
   w=Math.max(0,w+(T-Tc)/INERTIE*9.55*h);
   if(e.contact==2&&w<430&&t-e.tContact>.8){e.contact=1;ev('cale')}
   if(e.contact==2&&t-e.tContact<.8)w=Math.max(w,RALENTI*lisse(.1,.6,t-e.tContact))}
  const R=Math.abs(v)>.001?-Math.sign(v)*(150+sec*4+.38*v*v):0,frein=Ff;
  let a=(F+R)/MASSE;v+=a*h;const d=frein/MASSE*h;if(Math.abs(v)<=d+.0004*(Math.abs(F)<260))v=0;else v-=Math.sign(v)*Math.min(d,9.5*h)}
 e.v=v;e.regime=w;e.vitesse=Math.abs(v)*3.6;e.accL=(v-v0)/Math.max(dt,.001);
 // compteurs
 const d=Math.abs(v)*dt;e.km+=d/1000;e.trajet=(e.trajet||0)+d/1000;const lh=conso/n;e.carburant=Math.max(.03,e.carburant-lh*dt/3600/42);
 const c100=e.contact==2?(e.vitesse>4?Math.min(20,lh/e.vitesse*100):0):0;e.conso=(e.conso??0)+(c100-(e.conso??0))*Math.min(1,dt*1.5);
 e.eau=(e.eau??.18)+((e.contact==2?.5:.18)-(e.eau??.18))*Math.min(1,dt/70);
 e.conseil=!e.auto&&e.contact==2&&e.rapport&&e.rapport<7&&e.vitesse>6&&emb<.3?(e.vitesse/k*1000>2450&&e.vitesse/KMH[e.rapport+1]*1000>1350&&e.rapport<6?1:e.vitesse/k*1000<1150&&e.rapport>1?-1:0):0;
 // direction : cap et position sur la piste
 if(e.piste){if(!e.tientVolant&&kmh>1.5)e.volantA*=Math.exp(-dt*Math.min(4.5,.5+kmh*.09));e.volantA=borne(e.volantA,-VOLANT_MAX,VOLANT_MAX);
  let l=v*Math.tan(e.volantA/14.2)/2.59;const m=7.5/Math.max(1,Math.abs(v));l=borne(l,-m,m);const p=e.pose;p.h+=l*dt;p.x-=Math.sin(p.h)*v*dt;p.z-=Math.cos(p.h)*v*dt}
}
