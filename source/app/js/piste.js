// Piste d'entraînement : boucle fermée d'environ 1,3 km. La voiture reste à l'origine, c'est la piste qui bouge.
import * as T from 'three'; import {matieres,cuire,ciel,geo} from './decor.js'; import {planche} from './feuilles.js';
const C=[[0,70],[0,-60],[0,-170],[22,-236],[84,-272],[162,-262],[222,-212],[262,-146],[330,-112],[396,-62],[408,20],[368,92],[290,120],[206,112],[132,146],[64,166],[14,130]];
const L=3.5; // largeur d'une voie
export const ZONES_V=[[0,50],[95,30],[178,50],[262,80],[760,50]]; // abscisse, limite
const alea=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
export class Piste{
 constructor(scene,rendu){const g=this.g=new T.Group();g.matrixAutoUpdate=false;g.visible=false;scene.add(g);
  const k=new T.CatmullRomCurve3(C.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');this.lg=k.getLength();const n=this.n=Math.round(this.lg/2);this.P=k.getSpacedPoints(n).slice(0,n);this.N=this.P.map((p,i)=>{const d=this.P[(i+1)%n].clone().sub(this.P[(i-1+n)%n]).normalize();return new T.Vector3(-d.z,0,d.x)});// normale vers la droite
  const xs=this.P.map(p=>p.x),zs=this.P.map(p=>p.z);this.plan={b:[Math.min(...xs)-20,Math.min(...zs)-20,Math.max(...xs)+20,Math.max(...zs)+20],l:this.P.filter((_,i)=>i%6==0).map(p=>[p.x,p.z])};
  this.stopS=this.lg-300;this.passage=150;
  // sol
  const pos=[],col=[],idx=[],so=[];const tri=(a,b,c,d,y,h,k=0,S=[0,0,0,0,0,0,0,0])=>{const i=pos.length/3,q=new T.Color(h);[a,b,c,d].forEach((p,j)=>{pos.push(p.x,y,p.z);col.push(q.r,q.g,q.b);so.push(S[j*2],S[j*2+1],k)});idx.push(i,i+1,i+2,i+2,i+1,i+3)};
  const at=(s,o)=>{s=((s%this.lg)+this.lg)%this.lg;const f=s/this.lg*n,i=Math.floor(f)%n,u=f-Math.floor(f),j=(i+1)%n;return this.P[i].clone().lerp(this.P[j],u).addScaledVector(this.N[i].clone().lerp(this.N[j],u).normalize(),o)};this.at=at;
  const bande=(s0,s1,o0,o1,y,h,pas=2,k=h==0x585a5d||h==0x4d4f52?1:h==0xa5a39c?2:h==0x77786c?0:3)=>{for(let s=s0;s<s1-.01;s+=pas){const e=Math.min(s1,s+pas);tri(at(s,o0),at(s,o1),at(e,o0),at(e,o1),y,h,k,[s,o0,s,o1,e,o0,e,o1])}};this.bande=bande;
  bande(0,this.lg,-6.2,6.2,-.035,0x77786c);bande(0,this.lg,-L-.4,L+.4,-.02,0x585a5d);
  // trottoirs et stationnement en ville
  bande(4,240,L+2.7,L+6.6,.03,0xa5a39c);bande(4,240,-L-5.6,-L-.6,.03,0xa5a39c);bande(4,240,L+.4,L+2.7,-.018,0x4d4f52);bande(4,240,L+2.6,L+2.75,.04,0xd2d0c8);bande(4,240,-L-.75,-L-.6,.04,0xd2d0c8);
  for(let s=10;s<236;s+=5.6)if(Math.abs(s-this.passage)>9)bande(s,s+.12,L+.5,L+2.5,-.008,0xe9ebee,.12);
  // marquages : axe discontinu, continu avant le stop et dans les virages, rives
  const cont=s=>s>this.stopS-45&&s<this.stopS-1||s>330&&s<400||s>845&&s<905;for(let s=0;s<this.lg-2;){if(Math.abs(s-this.passage)<4||Math.abs(s-this.stopS-6)<7){s+=1;continue}if(cont(s)){bande(s,s+1,-.07,.07,-.008,0xeceef0,1);s+=1}else{bande(s,s+3,-.07,.07,-.008,0xeceef0,3);s+=s<250?8:13}}
  for(let s=245;s<this.lg-2;s+=6){if(Math.abs(s-this.stopS-6)<9)continue;for(const o of[-1,1])bande(s,s+3,o*L-.09,o*L+.09,-.008,0xeceef0,3)}
  for(let o=-L+.35;o<L;o+=1)bande(this.passage-1.6,this.passage+1.6,o-.25,o+.25,-.007,0xf4f5f6,3.2);
  // croisement avec stop
  const X=this.stopS+6;{const a=at(X,0),d=at(X,1).sub(a);const p=(l,w)=>a.clone().addScaledVector(d,l).add(new T.Vector3(d.z,0,-d.x).multiplyScalar(w));for(const s of[-1,1]){tri(p(s*3.6,-3.4),p(s*3.6,3.4),p(s*160,-3.4),p(s*160,3.4),-.019,0x585a5d,1,[0,-3.4,0,3.4,160,-3.4,160,3.4]);for(let l=8;l<150;l+=13)tri(p(s*l,-.07),p(s*l,.07),p(s*(l+3),-.07),p(s*(l+3),.07),-.008,0xeceef0,3)}}
  bande(this.stopS-.25,this.stopS+.25,.15,L-.1,-.007,0xf4f5f6,.5);
  const gs=new T.BufferGeometry();gs.setAttribute('position',new T.Float32BufferAttribute(pos,3));gs.setAttribute('color',new T.Float32BufferAttribute(col,3));gs.setAttribute('so',new T.Float32BufferAttribute(so,3));gs.setIndex(idx);
  // matières : lumière, ombres cuites, brume et nuit calculées ici, sans recompiler celles de la voiture
  const U=this.U={nuit:{value:0},phare:{value:0},masque:{value:null},feuilles:{value:planche()},cadre:{value:new T.Vector3((this.plan.b[0]+this.plan.b[2])/2,(this.plan.b[1]+this.plan.b[3])/2,Math.max(this.plan.b[2]-this.plan.b[0],this.plan.b[3]-this.plan.b[1])/2+12)}};
  const mat=matieres(U);this.portent=[];
  const sol=new T.Mesh(gs,mat(1,'color'));const herbe=new T.Mesh(new T.CircleGeometry(900,48).rotateX(-Math.PI/2),mat(6,'vec3(.115,.185,.055)'));herbe.position.set(190,-.06,-50);
  g.add(herbe,sol);/* ordre : voiture, objets, ciel, prés, chaussée ; rien n'est calculé derrière le tableau de bord */herbe.renderOrder=8;sol.renderOrder=9;for(const m of[herbe,sol]){m.material.depthWrite=false;m.frustumCulled=false}
  // objets répétés : un dessin par sorte. o : {p position, s taille, r cap, c couleur, w variante}
  const inst=(ge,L,k,ombre=true)=>{const m=new T.InstancedMesh(ge,mat(k,'teinte.rgb'),L.length),M=new T.Matrix4(),q=new T.Quaternion(),t=new Float32Array(L.length*4),c=new T.Color(),Y=new T.Vector3(0,1,0);L.forEach((o,i)=>{M.compose(new T.Vector3(...o.p),q.setFromAxisAngle(Y,o.r||0),new T.Vector3(...o.s));m.setMatrixAt(i,M);c.set(o.c);t.set([c.r,c.g,c.b,o.w||0],i*4)});ge.setAttribute('teinte',new T.InstancedBufferAttribute(t,4));m.frustumCulled=false;m.renderOrder=1;g.add(m);if(ombre)this.portent.push(m);m.userData.feuille=k==4;return m};
  // végétation par carrés de 110 m : ce qui est hors du champ n'est pas dessiné
  const secteurs=(ge,L,k,ombre)=>{const C=new Map();for(const o of L){const c=Math.floor(o.p[0]/110)+','+Math.floor(o.p[2]/110);C.has(c)||C.set(c,[]);C.get(c).push(o)}for(const l of C.values()){const m=inst(ge(),l,k,ombre);m.computeBoundingSphere();m.frustumCulled=true}};
  const ruban=(s0,s1,l)=>{const p=[];for(let s=s0;s<s1;s+=6){const a=at(s,-l),b=at(s,l),c=at(s+6,-l),d=at(s+6,l);for(const q of[a,b,c,c,b,d])p.push(q.x,0,q.z)}return p};
  const X_=X,cr=at(X_,0),dr=at(X_,1).sub(cr),surX=p=>{const v=p.clone().sub(cr);return Math.abs(v.x*-dr.z+v.z*dr.x)<7&&v.length()<170},loin=p=>{let d=1e9;for(let i=0;i<n;i+=3)d=Math.min(d,Math.hypot(p.x-this.P[i].x,p.z-this.P[i].z));return d},libre=(p,m)=>loin(p)>m&&!surX(p);
  const cap=(s,o,v)=>{const p=at(s,o),q=at(s,o-v);return Math.atan2(q.x-p.x,q.z-p.z)},un=L=>L[alea()*L.length|0];
  const B=[],MU=[],PI=[],TO=[],VE=[],STO=[],LA=[],PO=[],lampes=[],HA=[],PRES=[],LOIN=[],TR=[],bati=[];
  // repère d'un objet posé au sol : x le long de la façade, z vers la rue
  const poseur=(p,r)=>{const u=[Math.sin(r),Math.cos(r)],l=[Math.cos(r),-Math.sin(r)];return(L,x,y,z,sx,sy,sz,c,w)=>L.push({p:[p.x+l[0]*x+u[0]*z,y,p.z+l[1]*x+u[1]*z],s:[sx,sy,sz],r,c,w})};
  const fenetre=(P,x,y,z,vol)=>{P(B,x,y,z+.03,1.16,1.46,.07,0xf0eee8);P(VE,x,y,z+.05,.98,1.28,.06,0x1d2731,alea());P(B,x,y,z+.075,.05,1.28,.04,0xf0eee8);P(B,x,y-.78,z+.08,1.36,.09,.20,0xcfc8ba);if(vol!=null)for(const v of[-1,1])P(B,x+v*.86,y,z+.04,.52,1.46,.05,vol,.3)};
  // maison : murs, soubassement, pignons, toit à deux pentes, cheminées, fenêtres et volets, parfois une boutique
  const maison=(p,r,w,et,o={})=>{bati.push(p);const P=poseur(p,r),d=o.d||9,h=et*2.8+.45,F=d/2,mur=un([0xe3d5ba,0xd2bd9a,0xeee6d6,0xc9a988,0xdcd3c6,0xe6c9a8,0xb9a596]),brique=alea()<.22?1:0,c=brique?0xa8644a:mur,vol=un([0x4e6b7c,0x7a2f2c,0x55694a,0x8a8f93,0xe9e4d8,0x3d5a72]),ht=2.2+alea()*.9,tuile=un([0x86503c,0x744034,0x565a62,0x8f5f48]);
   P(MU,0,h/2,0,w,h,d,c,brique);P(PI,0,h,0,w,ht,d,c,brique);P(TO,0,h-.12,0,w+.5,ht+.22,d+.9,tuile);P(B,0,.28,0,w+.08,.56,d+.08,0x9c968a);P(B,0,h-.10,F+.06,w+.1,.20,.20,0xe8e2d4);
   for(const u of alea()<.5?[-.36]:[-.36,.36]){P(MU,w*u,h+ht*.92,-d*.1,.62,1.5,.9,0xa8644a,1);P(B,w*u,h+ht*.92+.8,-d*.1,.72,.12,1,0x6d6a66)}
   const nb=w>11?4:3,pas=w/nb,bout=o.boutique;for(let e=0;e<et;e++)for(let i=0;i<nb;i++){const x=(i-(nb-1)/2)*pas,y=1.55+e*2.8;if(!e&&bout)continue;if(!e&&i==(o.porte??(nb>>1))){P(B,x,1.16,F+.03,1.3,2.32,.08,0xe8e2d4);P(B,x,1.10,F+.06,1.02,2.14,.08,vol);P(VE,x,1.78,F+.09,.5,.5,.05,0x1d2731,alea());P(B,x,.08,F+.35,1.5,.16,.7,0xb7b2a6);continue}fenetre(P,x,y,F,brique?null:vol)}
   if(bout){const t=un([0x1f4d3f,0x7b2230,0x23406b,0x8a5a1e]);P(B,0,1.45,F+.04,w*.88,2.7,.10,t);P(VE,-w*.12,1.50,F+.09,w*.54,1.9,.06,0x26323c,.9);P(VE,w*.30,1.30,F+.09,1.0,2.2,.06,0x26323c,.9);P(B,-w*.12,1.5,F+.12,.06,1.9,.05,t);P(B,0,2.85,F+.12,w*.90,.42,.14,t);P(B,0,2.85,F+.20,w*.36,.12,.02,0xf4ecd8);P(STO,-w*.12,2.55,F+.1,w*.58,.62,1.15,un([0xb8322a,0x2c6b52,0x2b5b97]))}
   return P};
  // la rue
  for(const v of[-1,1]){let k=0;for(let s=14;s<236;k++){const w=9.6+alea()*3,et=1+(alea()*2.6|0),m=s+w/2;const o=v*(v>0?14.7:13.7),r=cap(m,o,v);maison(at(m,o),r,w,Math.max(et,k%3==1?2:et),{boutique:k%3==1});const trou=2.2+alea()*2.4,q=at(s+w+trou/2,v*(v>0?11:10)),P=poseur(q,r);if(alea()<.55){P(MU,0,.75,0,trou+.1,1.5,.25,0xcfc4b0,0);P(B,0,1.54,0,trou+.1,.10,.36,0xa39c8e);const a=at(s+w+trou/2,v*19);PRES.push({p:[a.x,3.6,a.z],s:[1.9,1.9,1.9],r:alea()*6,c:new T.Color().setHSL(.27,.38,.20)});TR.push({p:[a.x,1.4,a.z],s:[.16,2.8,.16],c:0x6a5440,w:.6})}else HA.push({p:[q.x,.8,q.z],s:[trou,1.6,.8],r,c:0x35502a});s+=w+trou}}
  // éclairage, arbres et mobilier
  for(let s=12,i=0;s<240;s+=24,i++)for(const v of[-1,1]){const S=s+(v>0?0:12),o=v>0?L+3:-L-1;if(S>238||Math.abs(S-this.passage)<5)continue;const p=at(S,o),r=cap(S,o,v),P=poseur(p,r);PO.push({p:[p.x,3.1,p.z],s:[.065,6.2,.065],c:0x39424a});P(B,0,.35,0,.24,.7,.24,0x39424a);P(B,0,6.2,.75,.07,.07,1.6,0x39424a);P(LA,0,6.15,1.45,.26,.09,.62,0xe9ecef);const h=at(S,o-v*1.5);lampes.push([h.x,h.z,11])}
  for(let s=24;s<236;s+=24)for(const v of[-1,1]){const S=s+(v>0?0:12);if(S>236||Math.abs(S-this.passage)<8)continue;const p=at(S,v>0?L+4.2:-L-2.6),e=.85+alea()*.3;TR.push({p:[p.x,1.35,p.z],s:[.10,2.7,.10],c:0x6d5844,w:.6});PRES.push({p:[p.x,3.9*e,p.z],s:[1.35,1.55*e,1.35],r:alea()*6,c:new T.Color().setHSL(.25+alea()*.05,.42,.21)});B.push({p:[p.x,.045,p.z],s:[1.1,.05,1.1],r:cap(S,5,1),c:0x4a3a2b})}
  for(const[s,v]of[[33,1],[70,-1],[129,1],[165,-1],[206,1]]){const P=poseur(at(s,v>0?L+5.4:-L-4.2),cap(s,5*v,v));P(B,0,.46,0,1.7,.06,.44,0x8a5e36);P(B,0,.80,-.22,1.7,.34,.05,0x8a5e36);for(const u of[-.7,.7])P(B,u,.23,0,.07,.46,.40,0x2f353a);PO.push({p:[...at(s+2,v>0?L+5.4:-L-4.2).toArray()].map((a,i)=>i==1?.45:a),s:[.24,.9,.24],c:0x2f5a43})}
  for(const v of[-1,1])for(let i=-2;i<3;i++){if(!i)continue;const p=at(this.passage+i*1.5+(i>0?1:-1),v>0?L+2.95:-L-.95);PO.push({p:[p.x,.45,p.z],s:[.055,.9,.055],c:0x2c3338},{p:[p.x,.86,p.z],s:[.06,.10,.06],c:0xe9ecef})}
  {const P=poseur(at(118,L+5.3),cap(118,5,1));P(B,0,2.45,-.1,3.6,.10,1.6,0x3a434b);for(const u of[-1.7,1.7])P(B,u,1.2,-.8,.08,2.4,.08,0x3a434b);P(VE,0,1.3,-.82,3.3,1.9,.03,0x51636f);P(VE,-1.72,1.3,-.2,.03,1.9,1.1,0x51636f);P(B,0,.5,-.5,2.4,.06,.40,0x9aa3ab);P(B,1.74,1.35,-.2,.10,1.8,1.1,0x3a434b);P(LA,1.80,1.35,-.2,.03,1.6,.95,0xe6d9b8)}
  // église derrière la rue, fermes dans les champs
  {const p=at(128,-44),r=cap(128,-44,-1),P=poseur(p,r);bati.push(p);const c=0xcdbf9f;P(MU,0,4.2,0,20,8.4,9,c);P(PI,0,8.4,0,20,4.6,9,c);P(TO,0,8.3,0,20.5,4.9,9.9,0x5c5f66);P(MU,-12.5,9,0,5.6,18,5.6,c);STO.clocher={p:[p.x-Math.cos(r)*12.5,18,p.z+Math.sin(r)*12.5],s:[4.3,9,4.3],r,c:0x4f545d};for(const u of[-6,-2,2,6])P(VE,u,4.6,4.52,1,3,.06,0x2a3442,.1);P(VE,-12.5,14.8,2.83,1.4,2.2,.06,0x15181c,.1)}
  for(const[s,o]of[[430,62],[560,-46],[880,-58],[1010,54]]){const p=at(s,o);if(!libre(p,24))continue;const r=cap(s,o,Math.sign(o))+.5;maison(p,r,13,1+(alea()*2|0),{d:8});const P=poseur(p,r);P(MU,17,2.4,-5,13,4.8,9,0xb9a07f);P(PI,17,4.8,-5,13,2.4,9,0xb9a07f);P(TO,17,4.7,-5,13.6,2.6,9.9,0x744034);P(B,17,1.9,-.45,3.6,3.4,.10,0x5e4128)}
  // arbres : isolés près de la route, allée, bosquets au loin
  const arbre=(p,h,w,pres)=>{const c=new T.Color().setHSL(.23+alea()*.08,.36+alea()*.14,.13+alea()*.08);TR.push({p:[p.x,h*.20,p.z],s:[.05*h**.8,h*.46,.05*h**.8],c:0x66513c,w:.6});(pres?PRES:LOIN).push({p:[p.x,h*.64,p.z],s:[w,h*.37,w],r:alea()*6,c})};
  const hors=(p,m)=>bati.every(b=>Math.hypot(b.x-p.x,b.z-p.z)>m);
  for(let s=560;s<745;s+=15)for(const o of[-9,9]){const p=at(s,o);if(libre(p,8.2))arbre(p,8+alea(),2.6,true)}
  for(let i=0;i<560;i++){const s=alea()*this.lg,u=alea(),o=(alea()<.5?-1:1)*(10+u*u*105),p=at(s,o);if((s<250||s>this.lg-10)&&Math.abs(o)<30||!libre(p,9.5)||!hors(p,Math.abs(o)>30?17:13))continue;arbre(p,4.5+alea()*6,1.8+alea()*1.7,loin(p)<26)}
  for(let i=0;i<90;i++){const s=250+alea()*(this.lg-260),p=at(s,(alea()<.5?-1:1)*(8+alea()*7));if(libre(p,7.6))LOIN.push({p:[p.x,.45,p.z],s:[.7+alea()*.6,.6+alea()*.4,.7+alea()*.6],r:alea()*6,c:new T.Color().setHSL(.24+alea()*.06,.36,.15)})}
  // herbes hautes et fleurs au bord de la route, bottes de paille
  const HE=[],BO=[];for(let i=0;i<1500;i++){const s=248+alea()*(this.lg-252),o=(alea()<.5?-1:1)*(6.5+alea()*alea()*9),p=at(s,o);if(!libre(p,6.3))continue;const f=alea();HE.push({p:[p.x,-.05,p.z],s:[.5+alea()*.5,.25+alea()*.45,.5+alea()*.5],r:alea()*6,c:f<.07?0xc93a2e:f<.14?0xe8d24a:f<.19?0xf1f1ea:new T.Color().setHSL(.19+alea()*.07,.36,.15+alea()*.08),w:f<.19?1:0})}
  for(let i=0;i<60;i++){const p=at(260+alea()*(this.lg-300),(alea()<.5?-1:1)*(30+alea()*45));if(libre(p,27)&&hors(p,22))BO.push({p:[p.x,.68,p.z],s:[1.35,1.35,1.3],r:alea()*3,c:0xb8964e})}
  // balises blanches et glissières du côté extérieur des virages
  for(let s=250;s<this.lg-6;s+=25)for(const o of[-1,1]){if(Math.abs(s-X)<10)continue;const p=at(s,o*(L+1.4)),r=cap(s,o*5,o);B.push({p:[p.x,.5,p.z],s:[.06,1,.13],r:r+Math.PI/2,c:0xf1f2f3},{p:[p.x,.80,p.z],s:[.065,.13,.135],r:r+Math.PI/2,c:0xc8362c})}
  for(const[a,b]of[[322,408],[838,912]]){const m=(a+b)/2,t0=at(m-20,0),t1=at(m,0),t2=at(m+20,0),v=(t1.x-t0.x)*(t2.z-t1.z)-(t1.z-t0.z)*(t2.x-t1.x)>0?-1:1;for(let s=a;s<b;s+=3){const o=v*(L+2.7),p=at(s,o),q=at(s+3,o),x=(p.x+q.x)/2,z=(p.z+q.z)/2,r=Math.atan2(-(q.z-p.z),q.x-p.x),l=p.distanceTo(q);for(const[y,h,e]of[[.70,.10,.09],[.60,.12,.05],[.50,.10,.09]])B.push({p:[x,y,z],s:[l+.02,h,e],r,c:0xb4babf});B.push({p:[p.x,.33,p.z],s:[.10,.68,.12],r,c:0x858c92})}}
  // voitures garées : silhouette extrudée, vitres et roues
  this.garees=[];const CA=[],VI=[],RO=[];for(const x of[36,41.6,58.4,75.2,80.8,181.6,187.2,198.4]){const p=at(x+2.8,L+1.55),q=at(x+3.8,L+1.55),r=Math.atan2(p.x-q.x,p.z-q.z),c=un([0x8f99a5,0x2f5a92,0x932b2b,0xe2e4e6,0x5d656e,0x3f6b5c]),o={p:[p.x,0,p.z],s:[1,1,1],r};this.garees.push(p);CA.push({...o,c});VI.push({...o,c:0x0b0f14,w:.2});RO.push({...o,c:0x0d0e10});const P=poseur(p,r);for(const u of[-.64,.64]){P(B,u,.80,2.02,.36,.15,.12,0xb0201c);P(B,u,.68,-1.99,.36,.13,.12,0xf0f2f4);P(B,u*1.42,.98,-.62,.16,.12,.10,c)}P(B,0,.55,2.06,.5,.11,.06,0xf2f3f4);P(B,0,.42,-2.04,.5,.11,.06,0xf2f3f4);P(B,0,.36,2.0,1.4,.16,.12,0x22262b)}
  const ext=(P,w,b)=>{const f=new T.Shape(P.map(([z,y])=>new T.Vector2(z,y))),h=new T.ExtrudeGeometry(f,{depth:w-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:6});h.translate(0,0,-(w-2*b)/2);return geo.galbe(h.rotateY(-Math.PI/2))};
  // profil : l'avant est à gauche (z négatif après rotation)
  const caisse=[[-1.98,.30],[-2.0,.62],[-1.86,.80],[-1.05,.93],[-.45,1.36],[.95,1.40],[1.72,1.02],[1.98,.92],[2.0,.34],[1.6,.26],[-1.6,.26]],vit=[[-.92,.95],[-.42,1.31],[.92,1.34],[1.55,1.0]];
  inst(ext(caisse,1.72,.10),CA,8);inst(ext(vit,1.735,.02),VI,5,false);inst(ext([[1.09,1.458],[1.70,1.156],[1.66,1.08],[1.05,1.38]],1.30,.004),VI,5,false);inst(geo.roues(),RO,0);inst(geo.jantes(),RO.map(o=>({...o,c:0x9aa1a8})),0,false);
  inst(geo.boite(),B,0);inst(geo.boite(),MU,2);inst(geo.pignon(),PI,2);inst(geo.toit(),TO,3);inst(geo.boite(),VE,5,false);inst(geo.auvent(),STO,0);inst(geo.boite(),LA,7,false);inst(new T.ConeGeometry(1,1,4,1).rotateY(Math.PI/4).translate(0,.5,0),[STO.clocher],0);
  inst(geo.haie(),HA,11);secteurs(()=>geo.feuillage(true),PRES,4);secteurs(()=>geo.feuillage(false),LOIN,4);inst(geo.tronc(),TR,0);secteurs(geo.touffe,HE,10,false);inst(geo.botte(),BO,9);
  // panneaux
  this.pan=[];const panneau=(s,f,o=L+1.5)=>{if(s<245)o=L+3.1;const p=at(s,o),q=at(s-1,o),r=Math.atan2(q.x-p.x,q.z-p.z);PO.push({p:[p.x,1.2,p.z],s:[.06,2.4,.06],c:0x8d9298});const cv=document.createElement('canvas');cv.width=cv.height=128;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const im=new Image();im.onload=()=>{const k=Math.min(124/im.width,124/im.height),w=im.width*k,h=im.height*k;cv.getContext('2d').drawImage(im,64-w/2,64-h/2,w,h);t.needsUpdate=true};im.src='img/pan/'+f+'.svg';const m=new T.Mesh(new T.PlaneGeometry(.95,.95),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4}));m.position.set(p.x+Math.sin(r)*.05,2.35,p.z+Math.cos(r)*.05);m.rotation.y=r;g.add(m);this.pan.push(m.material)};
  panneau(94,'B30_30');panneau(this.passage-3,'C20a');panneau(178,'B51_30');panneau(262,'B14_80');panneau(322,'A1b');panneau(700,'A2b');panneau(760,'B14_50');panneau(this.stopS-3,'AB4');panneau(this.stopS-110,'AB5');panneau(this.passage-45,'A13b');
  // entrée et sortie de ville
  const ville=(s,fin)=>{const o=L+2.6,p=at(s,o),q=at(s-1,o),r=Math.atan2(q.x-p.x,q.z-p.z),lx=Math.cos(r),lz=-Math.sin(r);for(const u of[-.7,.7])PO.push({p:[p.x+lx*u,.85,p.z+lz*u],s:[.04,1.7,.04],c:0x8d9298});const cv=document.createElement('canvas');cv.width=384;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#c4161c';x.fillRect(0,0,384,128);x.fillStyle='#fff';x.fillRect(12,12,360,104);x.fillStyle='#111';x.font='700 58px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('Calé-sur-Rive',192,67,330);if(fin){x.strokeStyle='#c4161c';x.lineWidth=13;x.beginPath();x.moveTo(14,114);x.lineTo(370,14);x.stroke()}const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(1.8,.6),new T.MeshBasicMaterial({map:t}));m.position.set(p.x+Math.sin(r)*.06,1.5,p.z+Math.cos(r)*.06);m.rotation.y=r;g.add(m);this.pan.push(m.material)};ville(this.lg-34,false);ville(252,true);inst(geo.cylindre(6),PO,0);
  this.ciel=ciel(U);this.ciel.renderOrder=7;this.ciel.visible=false;this.ciel.frustumCulled=false;this.ciel.layers.enable(2);scene.add(this.ciel);
  this.cuit=()=>cuire(rendu,U,this.portent,[ruban(0,this.lg,24),ruban(0,245,52)],lampes);
  g.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()});this.ici=0;this.M=new T.Matrix4()}
 // place de départ : garé à droite, entre deux voitures, moteur coupé
 depart(){const s=94,p=this.at(s,L+1.5),q=this.at(s+1,L+1.5);return{x:p.x,z:p.z,h:Math.atan2(p.x-q.x,p.z-q.z)}}
 // abscisse et écart à l'axe (positif : à droite)
 repere(p){const n=this.n;let m=-1,D=1e9;const voir=i=>{i=(i%n+n)%n;const a=this.P[i],d=(p.x-a.x)**2+(p.z-a.z)**2;if(d<D){D=d;m=i}};for(let i=-12;i<=12;i++)voir(this.ici+i);if(D>900){D=1e9;for(let i=0;i<n;i++)voir(i)}this.ici=m;const a=this.P[m],N=this.N[m];const lo=(p.x-a.x)*N.z-(p.z-a.z)*N.x;return{s:(m/n*this.lg+lo+this.lg)%this.lg,o:(p.x-a.x)*N.x+(p.z-a.z)*N.z,d:Math.sqrt(D),cap:N}}
 limite(s){let v=ZONES_V[0][1];for(const[a,b]of ZONES_V)if(s>=a)v=b;return v}
 pose(p,nuit,phare){const m=this.M.makeRotationY(p.h).setPosition(p.x,0,p.z).invert();this.g.matrix.copy(m);this.g.matrixWorldNeedsUpdate=true;this.g.updateMatrixWorld(true);this.U.nuit.value=nuit?1:0;this.U.phare.value=phare;for(const q of this.pan)q.color.setScalar(nuit?.12+phare*.5:.95);this.ciel.rotation.y=-p.h;this.ciel.updateMatrixWorld()}
 montre(v){if(v)this.cuit();this.g.visible=this.ciel.visible=v}
}
