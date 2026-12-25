// Décor de la conduite : matières de la ville et de la campagne, ombres cuites une fois pour toutes, ciel, formes de base.
import * as T from 'three'; import {houppier,herbes} from './feuilles.js'; import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const SOLEIL=new T.Vector3(-.46,.80,.36).normalize();
const BRUIT=`float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const SORTIE=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
// sorte : 0 uni, 1 chaussée et trottoirs, 2 mur, 3 toit, 4 feuillage, 5 vitre, 6 prés et champs, 7 lampe, 8 carrosserie, 9 paille, 10 herbes, 11 haie taillée
export const matieres=U=>{const vs=`varying vec3 c;varying float va;varying vec3 w;varying vec3 pw;varying vec3 nn;varying vec3 nv;varying vec3 lo;varying vec3 sl;varying vec3 de;varying vec2 pl;varying float ra;
 #ifdef USE_INSTANCING
 attribute vec4 teinte;
 #endif
 #ifdef SOL
 attribute vec3 so;
 #endif
 void main(){vec4 q=vec4(position,1.);vec3 no=normal;lo=position;va=0.;sl=vec3(0.);de=vec3(1.);pl=uv;ra=length(position);
 #ifdef USE_INSTANCING
 vec3 e=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));lo*=e;de=e*.5;no=mat3(instanceMatrix)*(no/(e*e));q=instanceMatrix*q;va=teinte.w;
 #endif
 #ifdef SOL
 sl=so;
 #endif
 c=COUL;pw=q.xyz;
 nn=normalize(no);nv=mat3(modelMatrix)*nn;vec4 m=modelMatrix*q;w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`;
 const fs=`varying vec3 c;varying float va;varying vec3 w;varying vec3 pw;varying vec3 nn;varying vec3 nv;varying vec3 lo;varying vec3 sl;varying vec3 de;varying vec2 pl;varying float ra;uniform sampler2D feuilles;uniform float nuit;uniform float phare;uniform sampler2D masque;uniform vec3 cadre;const vec3 S=vec3(${SOLEIL.toArray().map(x=>x.toFixed(5)).join(',')});
 ${BRUIT}
 float trait(float x,float e){float f=abs(fract(x)-.5),d=fwidth(x);return smoothstep(.5-e-d,.5-e+d*.2,f)*clamp(1.2-d*2.4,0.,1.);}
 // ce que renvoie une surface lisse : ciel clair à l'horizon, façades et arbres sombres dessous
 vec3 miroir(vec3 v,vec3 n,float net){vec3 r=reflect(v,n);float o=.06+.10*b(vec2(atan(r.x,r.z)*5.,net))+.05*b(vec2(atan(r.x,r.z)*17.,net+3.));vec3 h=mix(vec3(.70,.78,.86),vec3(.17,.34,.64),pow(clamp(r.y,0.,1.),.55)),s=mix(vec3(.075,.078,.08),vec3(.20,.19,.17),smoothstep(-.5,.1,r.y));return mix(s,h,smoothstep(o-.02,o+.03,r.y));}
 void main(){vec3 n=normalize(nn);float d=length(w.xz),pres=1.-smoothstep(7.,30.,d),moyen=1.-smoothstep(35.,110.,d);vec3 k=c,refl=vec3(0.);float brille=0.,trans=0.;vec3 lampe=vec3(0.);
 vec2 m=(pw.xz-cadre.xy)/cadre.z*vec2(.5,-.5)+.5;vec4 q=all(lessThan(abs(m-.5),vec2(.5)))?texture2D(masque,m):vec4(0.);float ombre=0.;
 #if K==1
 n=vec3(0.,1.,0.);ombre=q.r;float g=b(pw.xz*.33)*.6+b(pw.xz*1.7)*.4;
 if(sl.z>2.5){k*=.80+.26*b(pw.xz*5.);}
 else if(sl.z>1.5){float e=abs(sl.y)<6.35&&sl.y>0.||sl.y<0.&&abs(sl.y)<4.28?1.:0.;vec2 z=vec2(sl.x/.9,sl.y/.6);z.x+=.5*mod(floor(z.y),2.);k*=(.90+.16*h(floor(z)))*(.92+.14*g);k*=1.-.34*max(trait(z.x+.5,.018),trait(z.y+.5,.026))*(1.-e);k=mix(k,vec3(.52,.51,.48),e*.5);}
 else if(sl.z>.5){float a=abs(abs(sl.y)-1.75);k*=.86+.26*g;k*=1.-.13*exp(-pow((a-.76)/.26,2.));k*=1.10+.34*(h(floor(pw.xz*85.))-.5)*pres+.22*(b(pw.xz*24.)-.5)*moyen;float jt=abs(abs(sl.y)-.12-.05*b(vec2(sl.x*.7,2.)));k*=1.-.42*(1.-smoothstep(.008,.022,jt))*step(.55,b(vec2(sl.x*.05,3.)))*moyen;brille=.16*pow(1.-abs(normalize(w-cameraPosition).y),9.)*(1.-smoothstep(60.,200.,d));refl=vec3(.62,.70,.80);float r=smoothstep(.70,.72,b(vec2(sl.x*.045,floor(sl.y/3.5)*7.3)));k*=1.-.16*r;k*=1.-.4*smoothstep(3.35,3.9,abs(sl.y))*step(abs(sl.y),3.95)*g;}
 else{k=mix(vec3(.20,.17,.115),vec3(.135,.175,.066),smoothstep(3.9,6.,abs(sl.y)+(g-.5)*2.6));k*=.9+.2*mix(.5,h(floor(pw.xz*60.)),pres);}
 #elif K==6
 n=vec3(0.,1.,0.);ombre=q.r;float g=b(pw.xz*.045)*.5+b(pw.xz*.21)*.3+b(pw.xz*1.3)*.2;
 vec2 p=mat2(.94,-.34,.34,.94)*pw.xz/vec2(118.,84.),i=floor(p),f=fract(p);float t=h(i+3.7);vec3 ch=t<.24?vec3(.42,.31,.115):t<.40?vec3(.50,.43,.035):t<.54?vec3(.155,.105,.066):t<.76?vec3(.098,.158,.052):vec3(.135,.185,.066);
 float rang=sin(dot(pw.xz,t<.5?vec2(.94,-.34):vec2(.34,.94))*2.6);ch*=1.+(t<.54?.16:.05)*rang*moyen;vec2 bo=min(f,1.-f)*vec2(118.,84.);float haie=1.-smoothstep(1.2,2.6,min(bo.x,bo.y)+(b(pw.xz*.6)-.5)*2.);ch=mix(ch,vec3(.045,.085,.025),haie);
 k=mix(ch,k*(1.+.35*(b(pw.xz*.02)-.5)),q.g);k*=.70+.60*g;k*=1.+(.40*(h(floor(pw.xz*vec2(38.,21.)))-.5)+.55*(b(pw.xz*9.)-.5))*pres+.35*(b(pw.xz*3.1)-.5)*moyen;
 #elif K==2
 float g=b(vec2(pw.x+pw.z,pw.y)*.7)*.6+b(vec2(pw.x-pw.z,pw.y)*3.)*.4;k*=.86+.24*g;k*=1.-.30*exp(-pw.y*1.3);float co=b(vec2((pw.x+pw.z)*2.6,pw.y*.16));k*=1.-.13*smoothstep(.55,.85,co)*moyen;float hm=de.y-lo.y;if(de.x>2.){k*=.62+.38*smoothstep(.10,.95,hm);if(va<.5){float ru=floor(pw.y/.34),bx=abs(lo.x)>de.x-.01?de.z-abs(lo.z):de.x-abs(lo.x);float ch=step(bx,mix(.30,.48,mod(ru,2.))); vec3 pi=vec3(.66,.61,.51)*(.88+.2*h(vec2(ru,sign(lo.x))));pi*=1.-.35*(1.-smoothstep(.0,.04,abs(fract(pw.y/.34)-.5)*-1.+.5))*moyen;k=mix(k,pi,ch*.85);}}
 if(va>.5){vec2 z=vec2((lo.x+lo.z)/.23,pw.y/.085);z.x+=.5*mod(floor(z.y),2.);k*=1.-.12+.24*h(floor(z))*moyen;k=mix(k,vec3(.50,.44,.38),max(trait(z.x,.03),trait(z.y,.08))*.7);}
 #elif K==3
 float y=length(vec2(lo.y,lo.z))/.34;vec2 z=vec2(lo.x/.26,y);z.x+=.5*mod(floor(y),2.);k*=.80+.36*mix(.5,h(floor(z)),moyen);k*=1.-.38*(1.-smoothstep(0.,.30,fract(y)))*moyen;k*=.86+.28*b(pw.xz*.9);
 #elif K==4
 vec4 t=texture2D(feuilles,pl);if(t.a*(1.+d*.010)<.42)discard;float g=t.r/max(t.a,.05),g2=b(pw.xz*.9+pw.y*.7);n=normalize(n+vec3(g-.5,(g-.5)*.6,.5-g)*.5);
 k*=(.24+1.02*g)*(.80+.34*g2)*mix(.36,1.10,smoothstep(.30,1.05,ra))*(.74+.34*smoothstep(-.8,.8,n.y));k=mix(k,k*vec3(1.16,1.06,.70),g*g*.5);trans=.30*g;
 #elif K==5
 float g=b(pw.xz*.35+pw.y*.5);vec3 v=normalize(w-cameraPosition);float f=pow(1.-abs(dot(normalize(nv),v)),3.);if(va<.15||va>.25){vec2 z=(de.xy-abs(lo.xy))/max(de.xy,vec2(.01));float ri=smoothstep(.62,.50,z.x)*step(.3,fract(va*13.))*step(va,.88);k=mix(k,vec3(.50,.48,.44)*(.8+.2*sin(lo.x*70.)),ri*.55);k*=.55+.45*smoothstep(0.,.16,min(z.x*de.x,(de.y-lo.y)));}
 refl=miroir(v,normalize(nv),floor(pw.x*.31+pw.z*.27));brille=(va>.15&&va<.25?.22:.30)+.60*f;if(va>.42)lampe=mix(vec3(.80,.46,.18),vec3(.70,.60,.42),fract(va*7.))*(.55+.35*g);
 #elif K==7
 lampe=vec3(1.7,1.25,.72);
 #elif K==8
 vec3 v=normalize(w-cameraPosition);float f=pow(1.-abs(dot(normalize(nv),v)),4.);brille=.13+.60*f;refl=miroir(v,normalize(nv),2.);
 {float z=lo.z,y=lo.y,cote=step(.6,abs(lo.x)/.80);float jo=min(min(abs(z+.62),abs(z-.36)),min(abs(z-1.08)+step(y,.52)*9.,9.));jo=y>.36&&y<.95?jo:9.;float li=(1.-smoothstep(.004,.012+fwidth(z),jo))*cote;float ro=min(length(vec2(z-1.26,y-.31)),length(vec2(z+1.26,y-.31)));float pa=1.-smoothstep(.355,.375,ro);float bas=1.-smoothstep(.33,.36,y);k*=1.-.8*li;k=mix(k,vec3(.022),max(pa*cote,bas));brille*=1.-max(max(pa*cote,bas),li);}
 #elif K==9
 k=mix(vec3(.10,.17,.045),k,smoothstep(.10,.34,pw.y));k*=.62+.6*smoothstep(0.,.5,pw.y);k*=.85+.3*h(floor(pw.xz*9.));
 #elif K==10
 vec4 t=texture2D(feuilles,pl);if(t.a*(1.+d*.02)<.40)discard;float g=t.r/max(t.a,.05);if(va>.5){vec2 z=pl*vec2(26.,11.),i=floor(z);vec2 o=vec2(h(i+pw.xz*0.),h(i+7.))*.5+.25;float fl=(1.-smoothstep(.20,.27,length((fract(z)-o)*vec2(1.,.9))))*step(.52,h(i+3.))*smoothstep(.38,.5,pl.y);k=mix(vec3(.105,.135,.045),k*1.35/(.25+.95*g),fl);}k*=(.25+.95*g)*mix(.45,1.05,pl.y);n=vec3(0.,1.,0.);trans=.25*g;
 #elif K==11
 vec2 z=abs(n.x)>.6?pw.zy:abs(n.y)>.6?pw.xz:pw.xy;z=abs(fract(z*.42)*2.-1.)*vec2(.20,.40)+vec2(.15,.30);vec4 t=texture2D(feuilles,z);float g=t.r/max(t.a,.05);k*=.42+1.15*g;n=normalize(n+vec3(g-.5,g-.5,.5-g)*.8);trans=.15*g;
 #elif K==0
 if(va>.2&&va<.4){k*=.72+.34*smoothstep(.15,.5,abs(fract(pw.y/.075)-.5)*2.*moyen+.5*(1.-moyen));}
 else if(va>.5)k*=.60+.75*b(vec2(atan(lo.x,lo.z)*5.,pw.y*1.3))*(.7+.5*b(pw.xy*vec2(22.,3.)));
 #endif
 float l=max(max(0.,dot(n,S)),trans)*(1.-.94*ombre);vec3 ciel=mix(vec3(.25,.235,.20),vec3(.30,.375,.52),.5+.5*n.y);vec3 j=k*(ciel*(1.-.22*ombre)+vec3(1.62,1.42,1.08)*l);j=mix(j,refl*(1.-.35*ombre),brille);
 float cap=atan(w.x,-w.z),feu=w.z<-1.?phare*exp(-cap*cap*7.)*(.10+.90*exp(-d*.030))*smoothstep(1.,5.,d):0.;
 vec3 no=k*(.045+vec3(1.,.96,.86)*feu*1.35+vec3(1.,.70,.38)*q.b*.75*mix(1.,.45,smoothstep(0.,6.,pw.y)))+lampe;
 vec3 r=mix(mix(j,vec3(.64,.735,.83),(1.-exp(-max(0.,d-60.)*.0027))*.93),mix(no,vec3(.012,.016,.028),smoothstep(70.,280.,d)),nuit);gl_FragColor=vec4(r,1.);${SORTIE}`;
 return(k,coul)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:U,defines:{K:k,COUL:coul,...(k==1?{SOL:1}:{})},vertexColors:coul=='color',side:T.DoubleSide})};
// Vue de dessus, dessinée une fois à l'entrée : rouge = ombres portées, vert = abords de la route, bleu = halos des lampadaires
export function cuire(r,U,L,rubans,lampes){if(!U.masque.value){const rt=new T.WebGLRenderTarget(2048,2048,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4}),s=new T.Scene(),vers='vec4((q.x-cadre.x)/cadre.z,-(q.z-cadre.y)/cadre.z,0.,1.)',m=(v,f)=>new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,vertexShader:'uniform vec3 cadre;varying vec2 u;void main(){'+v+'gl_Position='+vers+';}',fragmentShader:'uniform sampler2D feuilles;varying vec2 u;void main(){'+f+'}'});
  const o=m(`vec4 q=instanceMatrix*vec4(position,1.);u=vec2(0.);q.xz-=vec2(${(SOLEIL.x/SOLEIL.y).toFixed(4)},${(SOLEIL.z/SOLEIL.y).toFixed(4)})*max(0.,q.y);`,'gl_FragColor=vec4(1.,0.,0.,1.);');const o2=m(`vec4 q=instanceMatrix*vec4(position,1.);u=uv;q.xz-=vec2(${(SOLEIL.x/SOLEIL.y).toFixed(4)},${(SOLEIL.z/SOLEIL.y).toFixed(4)})*max(0.,q.y);`,'if(texture2D(feuilles,u).a<.45)discard;gl_FragColor=vec4(1.,0.,0.,1.);');for(const a of L){const n=new T.InstancedMesh(a.geometry,a.userData.feuille?o2:o,a.count);n.instanceMatrix=a.instanceMatrix;n.frustumCulled=false;s.add(n)}
  const maille=(p,mt,uv)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const n=new T.Mesh(g,mt);n.frustumCulled=false;s.add(n)};
  const v=m('vec4 q=vec4(position,1.);u=vec2(0.);','gl_FragColor=vec4(0.,1.,0.,1.);');for(const p of rubans)maille(p,v);
  const P=[],V=[];for(const[x,z,R]of lampes)for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]]){P.push(x+a*R,0,z+b*R);V.push(a,b)}maille(P,m('vec4 q=vec4(position,1.);u=uv;','float d=max(0.,1.-length(u));gl_FragColor=vec4(0.,0.,d*d*(3.-2.*d),1.);'),V);
  U.masque.value=rt.texture;U.masque.rt=rt;U.masque.s=s}
 const t=r.getRenderTarget(),c=r.getClearColor(new T.Color()),a=r.getClearAlpha(),tex=U.masque.value;U.masque.value=null;r.setRenderTarget(U.masque.rt);r.setClearColor(0,1);r.clear();r.render(U.masque.s,new T.Camera());r.setRenderTarget(t);r.setClearColor(c,a);U.masque.value=tex}
export const ciel=U=>new T.Mesh(new T.SphereGeometry(300,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.)).xyww;}',fragmentShader:`varying vec3 d;uniform float nuit;const vec3 S=vec3(${SOLEIL.toArray().map(x=>x.toFixed(5)).join(',')});
 ${BRUIT}
 float f4(vec2 p){return b(p)*.50+b(p*2.1+3.)*.27+b(p*4.3+7.)*.15+b(p*9.1)*.08;}
 void main(){vec3 v=normalize(d);float y=max(0.,v.y);vec3 c=mix(vec3(.66,.755,.85),vec3(.045,.20,.62),pow(y,.42));c+=vec3(.55,.45,.28)*pow(max(0.,dot(v,S)),10.)*.6;
 vec2 p=v.xz/(y+.13)*1.35;float n=f4(p),s=f4(p+S.xz*.28);float q=smoothstep(.50,.70,n)*smoothstep(.015,.16,y);c=mix(c,mix(vec3(1.12,1.10,1.06),vec3(.60,.66,.76),smoothstep(.42,.80,s)*.85),q*.94);
 vec3 k=mix(vec3(.012,.016,.028),vec3(.003,.005,.014),y);k+=step(.9985,h(floor(v.xz/(y+.3)*170.)))*smoothstep(.08,.4,y)*.5;
 float a=atan(v.x,v.z),l1=.052+.020*sin(a*3.+1.)+.011*sin(a*7.+2.4)+.006*sin(a*16.),l2=.024+.010*sin(a*4.+4.)+.007*sin(a*11.+.6)+.0022*sin(a*47.)+.0016*sin(a*131.),e=fwidth(v.y)+.0004;
 float m1=1.-smoothstep(l1-e,l1+e,v.y),m2=1.-smoothstep(l2-e,l2+e,v.y);c=mix(c,mix(vec3(.62,.71,.80),vec3(.40,.52,.64),smoothstep(0.,.07,v.y)),m1);c=mix(c,mix(vec3(.60,.69,.76),vec3(.27,.38,.36),smoothstep(-.002,.030,v.y)),m2);k=mix(k,vec3(.007,.010,.018),max(m1*.6,m2));
 gl_FragColor=vec4(mix(c,k,nuit),1.);${SORTIE}`}));
const fusion=G=>{const L=G.map(g=>g.index?g.toNonIndexed():g),m=new T.BufferGeometry();for(const k of['position','normal']){const A=L.map(g=>g.attributes[k].array),t=new Float32Array(A.reduce((n,a)=>n+a.length,0));let i=0;for(const a of A){t.set(a,i);i+=a.length}m.setAttribute(k,new T.BufferAttribute(t,3))}return m};
const faces=F=>{const p=[];for(const f of F)for(let i=1;i<f.length-1;i++)p.push(...f[0],...f[i],...f[i+1]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
export const geo={boite:()=>new T.BoxGeometry(1,1,1),cylindre:n=>new T.CylinderGeometry(1,1,1,n),
 pignon:()=>faces([[[-.5,0,.5],[-.5,1,0],[-.5,0,-.5]],[[.5,0,-.5],[.5,1,0],[.5,0,.5]]]),
 toit:()=>faces([[[-.5,0,.5],[.5,0,.5],[.5,1,0],[-.5,1,0]],[[.5,0,-.5],[-.5,0,-.5],[-.5,1,0],[.5,1,0]]]),
 auvent:()=>faces([[[-.5,1,0],[-.5,.28,1],[.5,.28,1],[.5,1,0]],[[-.5,.28,1],[-.5,0,1],[.5,0,1],[.5,.28,1]],[[-.5,1,0],[-.5,.28,0],[-.5,.28,1]],[[.5,1,0],[.5,.28,1],[.5,.28,0]]]),
 haie:()=>new T.BoxGeometry(1,1,1,4,2,2),
 // feuillage : cartes de feuilles, plus nombreuses et plus fines près de la route
 feuillage:pres=>pres?houppier(34,.50):houppier(15,.66),touffe:herbes,tronc:()=>new T.CylinderGeometry(.62,1.18,1,9),
 // carrosserie : cabine resserrée vers le haut, nez et poupe arrondis vus de dessus, arêtes adoucies
 galbe(g){const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const h=Math.max(0,y-.90)/.5,b=Math.max(0,Math.abs(z)-1.25)/.75;x*=(1-.17*h)*(1-.17*b*b);if(y<.9)x*=1+.018*Math.sin((y-.3)*5);z*=1-.035*(x/.86)**2*Math.min(1,b*2);p.setXYZ(i,x,y,z)}g.computeVertexNormals();return toCreasedNormals(g,.62)},
 jantes(){const G=[];for(const z of[-1.26,1.26])for(const x of[-.885,.885])for(let i=0;i<5;i++)G.push(new T.BoxGeometry(.012,.20,.075).translate(0,.105,0).rotateX(i*1.2566).translate(x,.31,z));return fusion(G)},
 botte:()=>new T.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2),
 roues(){const G=[];for(const z of[-1.26,1.26])for(const x of[-.78,.78])G.push(new T.CylinderGeometry(.31,.31,.2,18).rotateZ(Math.PI/2).translate(x,.31,z));return fusion(G)}};
