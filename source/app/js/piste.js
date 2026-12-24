// Piste d'entraînement : boucle fermée d'environ 1,3 km. La voiture reste à l'origine, c'est la piste qui bouge.
import * as T from 'three';
const C=[[0,70],[0,-60],[0,-170],[22,-236],[84,-272],[162,-262],[222,-212],[262,-146],[330,-112],[396,-62],[408,20],[368,92],[290,120],[206,112],[132,146],[64,166],[14,130]];
const L=3.5; // largeur d'une voie
export const ZONES_V=[[0,50],[95,30],[178,50],[262,80],[760,50]]; // abscisse, limite
const alea=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
export class Piste{
 constructor(scene){const g=this.g=new T.Group();g.matrixAutoUpdate=false;g.visible=false;scene.add(g);
  const k=new T.CatmullRomCurve3(C.map(([x,z])=>new T.Vector3(x,0,z)),true,'centripetal');this.lg=k.getLength();const n=this.n=Math.round(this.lg/2);this.P=k.getSpacedPoints(n).slice(0,n);this.N=this.P.map((p,i)=>{const d=this.P[(i+1)%n].clone().sub(this.P[(i-1+n)%n]).normalize();return new T.Vector3(-d.z,0,d.x)});// normale vers la droite
  const xs=this.P.map(p=>p.x),zs=this.P.map(p=>p.z);this.plan={b:[Math.min(...xs)-20,Math.min(...zs)-20,Math.max(...xs)+20,Math.max(...zs)+20],l:this.P.filter((_,i)=>i%6==0).map(p=>[p.x,p.z])};
  this.stopS=this.lg-300;this.passage=150;
  // sol
  const pos=[],col=[],idx=[];const tri=(a,b,c,d,y,h)=>{const i=pos.length/3,q=new T.Color(h);for(const p of[a,b,c,d]){pos.push(p.x,y,p.z);col.push(q.r,q.g,q.b)}idx.push(i,i+1,i+2,i+2,i+1,i+3)};
  const at=(s,o)=>{s=((s%this.lg)+this.lg)%this.lg;const f=s/this.lg*n,i=Math.floor(f)%n,u=f-Math.floor(f),j=(i+1)%n;return this.P[i].clone().lerp(this.P[j],u).addScaledVector(this.N[i].clone().lerp(this.N[j],u).normalize(),o)};this.at=at;
  const bande=(s0,s1,o0,o1,y,h,pas=2)=>{for(let s=s0;s<s1-.01;s+=pas){const e=Math.min(s1,s+pas);tri(at(s,o0),at(s,o1),at(e,o0),at(e,o1),y,h)}};this.bande=bande;
  bande(0,this.lg,-6.2,6.2,-.035,0x77786c);bande(0,this.lg,-L-.4,L+.4,-.02,0x3d4045);
  // trottoirs et stationnement en ville
  bande(4,240,L+2.7,L+5,.03,0xa5a39c);bande(4,240,-L-4.6,-L-.6,.03,0xa5a39c);bande(4,240,L+.4,L+2.7,-.018,0x34373b);bande(4,240,L+2.6,L+2.75,.04,0xd2d0c8);bande(4,240,-L-.75,-L-.6,.04,0xd2d0c8);
  for(let s=10;s<236;s+=5.6)if(Math.abs(s-this.passage)>9)bande(s,s+.12,L+.5,L+2.5,-.008,0xe9ebee,.12);
  // marquages : axe discontinu, continu avant le stop et dans les virages, rives
  const cont=s=>s>this.stopS-45&&s<this.stopS-1||s>330&&s<400||s>845&&s<905;for(let s=0;s<this.lg-2;){if(Math.abs(s-this.passage)<4||Math.abs(s-this.stopS-6)<7){s+=1;continue}if(cont(s)){bande(s,s+1,-.07,.07,-.008,0xeceef0,1);s+=1}else{bande(s,s+3,-.07,.07,-.008,0xeceef0,3);s+=s<250?8:13}}
  for(let s=245;s<this.lg-2;s+=6){if(Math.abs(s-this.stopS-6)<9)continue;for(const o of[-1,1])bande(s,s+3,o*L-.09,o*L+.09,-.008,0xeceef0,3)}
  for(let o=-L+.35;o<L;o+=1)bande(this.passage-1.6,this.passage+1.6,o-.25,o+.25,-.007,0xf4f5f6,3.2);
  // croisement avec stop
  const X=this.stopS+6;{const a=at(X,0),d=at(X,1).sub(a);const p=(l,w)=>a.clone().addScaledVector(d,l).add(new T.Vector3(d.z,0,-d.x).multiplyScalar(w));for(const s of[-1,1]){tri(p(s*3.6,-3.4),p(s*3.6,3.4),p(s*160,-3.4),p(s*160,3.4),-.019,0x3d4045);for(let l=8;l<150;l+=13)tri(p(s*l,-.07),p(s*l,.07),p(s*(l+3),-.07),p(s*(l+3),.07),-.008,0xeceef0)}}
  bande(this.stopS-.25,this.stopS+.25,.15,L-.1,-.007,0xf4f5f6,.5);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);
  const U=this.U={nuit:{value:0},phare:{value:0}};
  // éclairage simple et brume calculés ici : aucune recompilation des matières de la voiture
  const vs=`varying vec3 c;varying vec3 w;varying vec3 nn;varying vec2 pl;attribute vec3 teinte;void main(){vec4 q=vec4(position,1.);vec3 no=normal;
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;no=mat3(instanceMatrix)*no;
  #endif
  nn=normalize(mat3(modelMatrix)*no);
  #ifdef PLAT
  nn=vec3(0.,1.,0.);
  #endif
  pl=position.xz;c=COUL;vec4 m=modelMatrix*q;w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`;
  const fs=`varying vec3 c;varying vec3 w;varying vec3 nn;varying vec2 pl;uniform float nuit;uniform float phare;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){vec3 n=normalize(nn);float d=length(w.xz);float l=.62+.55*max(0.,dot(n,normalize(vec3(-.4,.8,.35))));vec3 k=c;
  #ifdef PLAT
  k*=.93+.14*h(floor(pl*3.));
  #endif
  vec3 j=k*l;float a=atan(w.x,-w.z);float f=w.z<-1.?phare*exp(-a*a*7.)*(.10+.90*exp(-d*.030))*smoothstep(1.,5.,d):0.;vec3 no=k*(.045+vec3(1.,.96,.86)*f*1.35);
  vec3 r=mix(mix(j,vec3(.66,.74,.82),smoothstep(90.,420.,d)),mix(no,vec3(.012,.016,.028),smoothstep(60.,260.,d)),nuit);gl_FragColor=vec4(r,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`;
  const mat=(coul,d={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:U,defines:{COUL:coul,...d},vertexColors:coul=='color',side:T.DoubleSide});
  const sol=new T.Mesh(geo,mat('color',{PLAT:1}));const herbe=new T.Mesh(new T.CircleGeometry(900,48).rotateX(-Math.PI/2),mat('vec3(.17,.25,.10)',{PLAT:1}));herbe.position.set(190,-.06,-50);
  g.add(herbe,sol);herbe.renderOrder=-9;sol.renderOrder=-8;for(const m of[herbe,sol]){m.material.depthWrite=false;m.frustumCulled=false}
  // objets répétés : un dessin par sorte
  const inst=(ge,L,coul)=>{const m=new T.InstancedMesh(ge,mat(coul||'teinte'),L.length),M=new T.Matrix4(),q=new T.Quaternion(),t=new Float32Array(L.length*3);L.forEach((o,i)=>{M.compose(new T.Vector3(...o.p),q.setFromAxisAngle(new T.Vector3(0,1,0),o.r||0),new T.Vector3(...o.s));m.setMatrixAt(i,M);const c=new T.Color(o.c);t.set([c.r,c.g,c.b],i*3)});ge.setAttribute('teinte',new T.InstancedBufferAttribute(t,3));m.frustumCulled=false;g.add(m);return m};
  const libre=(p,m)=>{let d=1e9;for(let i=0;i<n;i+=3)d=Math.min(d,Math.hypot(p.x-this.P[i].x,p.z-this.P[i].z));return d>m},cr=at(X,0),dr=at(X,1).sub(cr),surX=p=>{const v=p.clone().sub(cr);return Math.abs(v.x*-dr.z+v.z*dr.x)<7&&v.length()<170};
  const F=[],TR=[];for(let i=0;i<520;i++){const s=alea()*this.lg,o=(alea()<.5?-1:1)*(9+alea()*alea()*95),p=at(s,o);if(s<250&&Math.abs(o)<30||!libre(p,8.5)||surX(p))continue;const h=4+alea()*6,w=1.6+alea()*1.5,c=new T.Color().setHSL(.24+alea()*.08,.32+alea()*.15,.13+alea()*.09);TR.push({p:[p.x,h*.18,p.z],s:[.18,h*.4,.18],c:0x4a3a2a});F.push({p:[p.x,h*.62,p.z],s:[w,h*.42,w],r:alea()*6,c})}
  const ico=new T.IcosahedronGeometry(1,1);{const a=ico.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=1+.16*Math.sin(x*7+z*5)*Math.cos(y*6);a.setXYZ(i,x*k,y*k,z*k)}ico.computeVertexNormals()}inst(ico,F);inst(new T.CylinderGeometry(1,1.3,1,6),TR);
  // maisons de ville
  const M=[],TO=[],FE=[];for(const c of[-1,1])for(let s=14;s<236;s+=13+alea()*3){const o=c*(c>0?14.5:13.5),p=at(s,o),q=at(s,o-c);const r=Math.atan2(q.x-p.x,q.z-p.z),w=9.5+alea()*2.5,h=5.4+alea()*4,cc=[0xd9cdb8,0xc9b79c,0xe4ddd0,0xbfa58a,0xcfc4b6][alea()*5|0];M.push({p:[p.x,h/2,p.z],s:[w,h,9],r,c:cc});TO.push({p:[p.x,h+.9,p.z],s:[w*.76,1.8,7],r:r+Math.PI/4*0,c:[0x7a3f30,0x5b4a48,0x8a5038][alea()*3|0]});const u=new T.Vector3(Math.sin(r),0,Math.cos(r)),l=new T.Vector3(u.z,0,-u.x);for(let y=1.5;y<h-1;y+=2.7)for(const x of[-.3,0,.3]){const f=p.clone().addScaledVector(u,4.53).addScaledVector(l,x*w);const porte=y<2&&x==0;FE.push({p:[f.x,porte?1.05:y,f.z],s:[porte?1:1.05,porte?2.1:1.35,.08],r,c:porte?0x3c4a57:0x2c3743})}}
  const bo=()=>new T.BoxGeometry(1,1,1);inst(bo(),M);inst(new T.CylinderGeometry(.55,1,1,4,1).rotateY(Math.PI/4),TO);inst(bo(),FE);
  // balises, voitures garées, plots
  const B=[];for(let s=250;s<this.lg-6;s+=25)for(const o of[-1,1]){if(Math.abs(s-X)<10)continue;const p=at(s,o*(L+1.4));B.push({p:[p.x,.5,p.z],s:[.12,1,.06],c:0xf1f2f3},{p:[p.x,.80,p.z],s:[.125,.13,.065],c:0xc8362c})}
  // voitures garées : silhouette extrudée, vitres et roues
  this.garees=[];const CA=[],VI=[],RO=[];for(const x of[36,41.6,58.4,75.2,80.8,114.4,125.6,181.6,198.4]){const p=at(x+2.8,L+1.55),q=at(x+3.8,L+1.55),r=Math.atan2(p.x-q.x,p.z-q.z),c=[0x8f99a5,0x2f5a92,0x932b2b,0xe2e4e6,0x5d656e,0xb9bec4][alea()*6|0],o={p:[p.x,0,p.z],s:[1,1,1],r};this.garees.push(p);CA.push({...o,c});VI.push({...o,c:0x10151b});RO.push({...o,c:0x0d0e10});const a=new T.Vector3(Math.sin(r),0,Math.cos(r));for(const u of[-.64,.64])B.push({p:[p.x+a.x*2.02+a.z*u,.80,p.z+a.z*2.02-a.x*u],s:[.36,.15,.12],r,c:0xb0201c});B.push({p:[p.x+a.x*2.06,.55,p.z+a.z*2.06],s:[.5,.11,.06],r,c:0xf2f3f4})}
  const ext=(P,w,b)=>{const f=new T.Shape(P.map(([z,y])=>new T.Vector2(z,y))),h=new T.ExtrudeGeometry(f,{depth:w-2*b,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:6});h.translate(0,0,-(w-2*b)/2);return h.rotateY(-Math.PI/2)};
  // profil : l'avant est à gauche (z négatif après rotation)
  const caisse=[[-1.98,.30],[-2.0,.62],[-1.86,.80],[-1.05,.93],[-.45,1.36],[.95,1.40],[1.72,1.02],[1.98,.92],[2.0,.34],[1.6,.26],[-1.6,.26]],vit=[[-.92,.95],[-.42,1.31],[.92,1.34],[1.55,1.0]];const inv=P=>P.map(([z,y])=>[z,y]);
  inst(ext(inv(caisse),1.72,.10),CA);inst(ext(inv(vit),1.735,.02),VI);{const G=[];for(const z of[-1.26,1.26])for(const x of[-.78,.78]){const w=new T.CylinderGeometry(.31,.31,.2,18).rotateZ(Math.PI/2);w.translate(x,.31,z);G.push(w.toNonIndexed())}const m=new T.BufferGeometry();for(const k of['position','normal']){const A=G.map(w=>w.attributes[k].array),t=new Float32Array(A.reduce((n,a)=>n+a.length,0));let i=0;for(const a of A){t.set(a,i);i+=a.length}m.setAttribute(k,new T.BufferAttribute(t,3))}inst(m,RO)}
  inst(bo(),B);
  // panneaux
  this.pan=[];const PO=[];const panneau=(s,f,o=L+1.5)=>{if(s<245)o=L+3.1;const p=at(s,o),q=at(s-1,o),r=Math.atan2(q.x-p.x,q.z-p.z);PO.push({p:[p.x,1.2,p.z],s:[.06,2.4,.06],c:0x8d9298});const cv=document.createElement('canvas');cv.width=cv.height=128;const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;const im=new Image();im.onload=()=>{const k=Math.min(124/im.width,124/im.height),w=im.width*k,h=im.height*k;cv.getContext('2d').drawImage(im,64-w/2,64-h/2,w,h);t.needsUpdate=true};im.src='img/pan/'+f+'.svg';const m=new T.Mesh(new T.PlaneGeometry(.95,.95),new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4}));m.position.set(p.x+Math.sin(r)*.05,2.35,p.z+Math.cos(r)*.05);m.rotation.y=r;g.add(m);this.pan.push(m.material)};
  panneau(94,'B30_30');panneau(this.passage-3,'C20a');panneau(178,'B51_30');panneau(262,'B14_80');panneau(322,'A1b');panneau(700,'A2b');panneau(760,'B14_50');panneau(this.stopS-3,'AB4');panneau(this.stopS-110,'AB5');panneau(this.passage-45,'A13b');inst(new T.CylinderGeometry(1,1,1,6),PO);
  // ciel
  this.ciel=new T.Mesh(new T.SphereGeometry(300,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform float nuit;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 v=normalize(d);float y=max(0.,v.y);vec3 c=mix(vec3(.66,.74,.82),vec3(.16,.34,.66),pow(y,.55));vec2 p=v.xz/(y+.16)*2.2;float n=b(p)*.55+b(p*2.3)*.3+b(p*5.)*.15;c=mix(c,vec3(.95,.96,.98),smoothstep(.52,.80,n)*smoothstep(.02,.22,y)*.8);vec3 k=mix(vec3(.012,.016,.028),vec3(.003,.005,.014),y);k+=step(.9985,h(floor(v.xz/(y+.3)*170.)))*smoothstep(.08,.4,y)*.5;gl_FragColor=vec4(mix(c,k,nuit),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));this.ciel.renderOrder=-10;this.ciel.visible=false;this.ciel.frustumCulled=false;this.ciel.layers.enable(2);scene.add(this.ciel);
  g.traverse(o=>{o.matrixAutoUpdate=false;o.updateMatrix()});this.ici=0;this.M=new T.Matrix4()}
 // place de départ : garé à droite, entre deux voitures, moteur coupé
 depart(){const s=94,p=this.at(s,L+1.5),q=this.at(s+1,L+1.5);return{x:p.x,z:p.z,h:Math.atan2(p.x-q.x,p.z-q.z)}}
 // abscisse et écart à l'axe (positif : à droite)
 repere(p){const n=this.n;let m=-1,D=1e9;const voir=i=>{i=(i%n+n)%n;const a=this.P[i],d=(p.x-a.x)**2+(p.z-a.z)**2;if(d<D){D=d;m=i}};for(let i=-12;i<=12;i++)voir(this.ici+i);if(D>900){D=1e9;for(let i=0;i<n;i++)voir(i)}this.ici=m;const a=this.P[m],N=this.N[m];const lo=(p.x-a.x)*N.z-(p.z-a.z)*N.x;return{s:(m/n*this.lg+lo+this.lg)%this.lg,o:(p.x-a.x)*N.x+(p.z-a.z)*N.z,d:Math.sqrt(D),cap:N}}
 limite(s){let v=ZONES_V[0][1];for(const[a,b]of ZONES_V)if(s>=a)v=b;return v}
 pose(p,nuit,phare){const m=this.M.makeRotationY(p.h).setPosition(p.x,0,p.z).invert();this.g.matrix.copy(m);this.g.matrixWorldNeedsUpdate=true;this.g.updateMatrixWorld(true);this.U.nuit.value=nuit?1:0;this.U.phare.value=phare;for(const q of this.pan)q.color.setScalar(nuit?.12+phare*.5:.95);this.ciel.rotation.y=-p.h;this.ciel.updateMatrixWorld()}
 montre(v){this.g.visible=this.ciel.visible=v}
}
