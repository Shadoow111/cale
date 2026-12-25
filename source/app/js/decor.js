// Décor de la conduite : matières de la ville et de la campagne, ombres cuites une fois pour toutes, ciel, formes de base.
import * as T from 'three';
export const SOLEIL=new T.Vector3(-.46,.80,.36).normalize();
const BRUIT=`float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float b(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const SORTIE=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
// sorte : 0 uni, 1 chaussée et trottoirs, 2 mur, 3 toit, 4 feuillage, 5 vitre, 6 prés et champs, 7 lampe, 8 carrosserie, 9 herbe et paille
export const matieres=U=>{const vs=`varying vec3 c;varying float va;varying vec3 w;varying vec3 pw;varying vec3 nn;varying vec3 nv;varying vec3 lo;varying vec3 sl;
 #ifdef USE_INSTANCING
 attribute vec4 teinte;
 #endif
 #ifdef SOL
 attribute vec3 so;
 #endif
 void main(){vec4 q=vec4(position,1.);vec3 no=normal;lo=position;va=0.;sl=vec3(0.);
 #ifdef USE_INSTANCING
 vec3 e=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));lo*=e;no=mat3(instanceMatrix)*(no/(e*e));q=instanceMatrix*q;va=teinte.w;
 #endif
 #ifdef SOL
 sl=so;
 #endif
 c=COUL;pw=q.xyz;
 nn=normalize(no);nv=mat3(modelMatrix)*nn;vec4 m=modelMatrix*q;w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`;
 const fs=`varying vec3 c;varying float va;varying vec3 w;varying vec3 pw;varying vec3 nn;varying vec3 nv;varying vec3 lo;varying vec3 sl;uniform float nuit;uniform float phare;uniform sampler2D masque;uniform vec3 cadre;const vec3 S=vec3(${SOLEIL.toArray().map(x=>x.toFixed(5)).join(',')});
 ${BRUIT}
 float trait(float x,float e){float f=abs(fract(x)-.5),d=fwidth(x);return smoothstep(.5-e-d,.5-e+d*.2,f)*clamp(1.2-d*2.4,0.,1.);}
 void main(){vec3 n=normalize(nn);float d=length(w.xz),pres=1.-smoothstep(7.,30.,d),moyen=1.-smoothstep(35.,110.,d);vec3 k=c;float brille=0.;vec3 lampe=vec3(0.);
 vec2 m=(pw.xz-cadre.xy)/cadre.z*vec2(.5,-.5)+.5;vec4 q=all(lessThan(abs(m-.5),vec2(.5)))?texture2D(masque,m):vec4(0.);float ombre=0.;
 #if K==1
 n=vec3(0.,1.,0.);ombre=q.r;float g=b(pw.xz*.33)*.6+b(pw.xz*1.7)*.4;
 if(sl.z>2.5){k*=.80+.26*b(pw.xz*5.);}
 else if(sl.z>1.5){float e=abs(sl.y)<6.35&&sl.y>0.||sl.y<0.&&abs(sl.y)<4.28?1.:0.;vec2 z=vec2(sl.x/.9,sl.y/.6);z.x+=.5*mod(floor(z.y),2.);k*=(.90+.16*h(floor(z)))*(.92+.14*g);k*=1.-.34*max(trait(z.x+.5,.018),trait(z.y+.5,.026))*(1.-e);k=mix(k,vec3(.52,.51,.48),e*.5);}
 else if(sl.z>.5){float a=abs(abs(sl.y)-1.75);k*=.86+.26*g;k*=1.-.13*exp(-pow((a-.76)/.26,2.));k*=1.+.26*(h(floor(pw.xz*70.))-.5)*pres;float r=smoothstep(.70,.72,b(vec2(sl.x*.045,floor(sl.y/3.5)*7.3)));k*=1.-.16*r;k*=1.-.4*smoothstep(3.35,3.9,abs(sl.y))*step(abs(sl.y),3.95)*g;}
 else{k=mix(vec3(.20,.17,.115),vec3(.125,.19,.06),smoothstep(3.9,6.,abs(sl.y)+(g-.5)*2.6));k*=.9+.2*mix(.5,h(floor(pw.xz*60.)),pres);}
 #elif K==6
 n=vec3(0.,1.,0.);ombre=q.r;float g=b(pw.xz*.045)*.5+b(pw.xz*.21)*.3+b(pw.xz*1.3)*.2;
 vec2 p=mat2(.94,-.34,.34,.94)*pw.xz/vec2(118.,84.),i=floor(p),f=fract(p);float t=h(i+3.7);vec3 ch=t<.24?vec3(.42,.31,.115):t<.40?vec3(.50,.43,.035):t<.54?vec3(.155,.105,.066):t<.76?vec3(.085,.17,.04):vec3(.13,.21,.055);
 float rang=sin(dot(pw.xz,t<.5?vec2(.94,-.34):vec2(.34,.94))*2.6);ch*=1.+.16*rang*moyen;vec2 bo=min(f,1.-f)*vec2(118.,84.);float haie=1.-smoothstep(1.2,2.6,min(bo.x,bo.y)+(b(pw.xz*.6)-.5)*2.);ch=mix(ch,vec3(.045,.085,.025),haie);
 k=mix(ch,k*(1.+.35*(b(pw.xz*.02)-.5)),q.g);k*=.70+.60*g;k*=1.+.45*(h(floor(pw.xz*16.))-.5)*pres;
 #elif K==2
 float g=b(vec2(pw.x+pw.z,pw.y)*.7)*.6+b(vec2(pw.x-pw.z,pw.y)*3.)*.4;k*=.88+.22*g;k*=1.-.22*exp(-pw.y*1.1);
 if(va>.5){vec2 z=vec2((lo.x+lo.z)/.23,pw.y/.085);z.x+=.5*mod(floor(z.y),2.);k*=1.-.12+.24*h(floor(z))*moyen;k=mix(k,vec3(.50,.44,.38),max(trait(z.x,.03),trait(z.y,.08))*.7);}
 #elif K==3
 float y=length(vec2(lo.y,lo.z))/.34;vec2 z=vec2(lo.x/.26,y);z.x+=.5*mod(floor(y),2.);k*=.80+.36*mix(.5,h(floor(z)),moyen);k*=1.-.38*(1.-smoothstep(0.,.30,fract(y)))*moyen;k*=.86+.28*b(pw.xz*.9);
 #elif K==4
 float g=mix(.5,b(pw.xy*10.)*.5+b(pw.zy*10.+5.)*.5,1.-smoothstep(25.,60.,d)),g2=b(pw.xy*2.)*.5+b(pw.zy*2.+9.)*.5;vec3 v=normalize(w-cameraPosition);float a=abs(dot(normalize(nv),v));if(d<90.&&a<.34*g2+.42*(g-.2))discard;
 k*=(.58+.50*g2+.75*(g-.5))*(.72+.42*smoothstep(-.9,.9,n.y));k+=vec3(.03,.045,.0)*max(0.,dot(n,S));
 #elif K==5
 float g=b(pw.xz*.35+pw.y*.5);vec3 v=normalize(w-cameraPosition);float f=pow(1.-abs(dot(normalize(nv),v)),3.);k=mix(k,vec3(.42,.52,.63),(va>.15&&va<.25?.10:.16+.34*g)+.45*f);if(va>.42)lampe=mix(vec3(.80,.46,.18),vec3(.70,.60,.42),fract(va*7.))*(.55+.35*g);
 #elif K==7
 lampe=vec3(1.7,1.25,.72);
 #elif K==8
 vec3 v=normalize(w-cameraPosition);float f=pow(1.-abs(dot(normalize(nv),v)),4.);brille=.03+.45*f;k*=pw.y<.34?.35:1.;
 #elif K==9
 k=mix(vec3(.10,.17,.045),k,smoothstep(.10,.34,pw.y));k*=.62+.6*smoothstep(0.,.5,pw.y);k*=.85+.3*h(floor(pw.xz*9.));
 #endif
 float l=max(0.,dot(n,S))*(1.-.94*ombre);vec3 ciel=vec3(.35,.41,.52)*(.80+.24*n.y);vec3 j=k*(ciel*(1.-.18*ombre)+vec3(1.10,1.0,.82)*l);j=mix(j,vec3(.60,.70,.82)*(.55+.45*max(0.,n.y)),brille);
 float cap=atan(w.x,-w.z),feu=w.z<-1.?phare*exp(-cap*cap*7.)*(.10+.90*exp(-d*.030))*smoothstep(1.,5.,d):0.;
 vec3 no=k*(.045+vec3(1.,.96,.86)*feu*1.35+vec3(1.,.70,.38)*q.b*.75*mix(1.,.45,smoothstep(0.,6.,pw.y)))+lampe;
 vec3 r=mix(mix(j,vec3(.66,.74,.82),smoothstep(70.,480.,d)*.94),mix(no,vec3(.012,.016,.028),smoothstep(70.,280.,d)),nuit);gl_FragColor=vec4(r,1.);${SORTIE}`;
 return(k,coul)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:U,defines:{K:k,COUL:coul,...(k==1?{SOL:1}:{})},vertexColors:coul=='color',side:T.DoubleSide})};
// Vue de dessus, dessinée une fois à l'entrée : rouge = ombres portées, vert = abords de la route, bleu = halos des lampadaires
export function cuire(r,U,L,rubans,lampes){if(!U.masque.value){const rt=new T.WebGLRenderTarget(2048,2048,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4}),s=new T.Scene(),vers='vec4((q.x-cadre.x)/cadre.z,-(q.z-cadre.y)/cadre.z,0.,1.)',m=(v,f)=>new T.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.MaxEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,vertexShader:'uniform vec3 cadre;varying vec2 u;void main(){'+v+'gl_Position='+vers+';}',fragmentShader:'varying vec2 u;void main(){'+f+'}'});
  const o=m(`vec4 q=instanceMatrix*vec4(position,1.);u=vec2(0.);q.xz-=vec2(${(SOLEIL.x/SOLEIL.y).toFixed(4)},${(SOLEIL.z/SOLEIL.y).toFixed(4)})*max(0.,q.y);`,'gl_FragColor=vec4(1.,0.,0.,1.);');for(const a of L){const n=new T.InstancedMesh(a.geometry,o,a.count);n.instanceMatrix=a.instanceMatrix;n.frustumCulled=false;s.add(n)}
  const maille=(p,mt,uv)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));const n=new T.Mesh(g,mt);n.frustumCulled=false;s.add(n)};
  const v=m('vec4 q=vec4(position,1.);u=vec2(0.);','gl_FragColor=vec4(0.,1.,0.,1.);');for(const p of rubans)maille(p,v);
  const P=[],V=[];for(const[x,z,R]of lampes)for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]]){P.push(x+a*R,0,z+b*R);V.push(a,b)}maille(P,m('vec4 q=vec4(position,1.);u=uv;','float d=max(0.,1.-length(u));gl_FragColor=vec4(0.,0.,d*d*(3.-2.*d),1.);'),V);
  U.masque.value=rt.texture;U.masque.rt=rt;U.masque.s=s}
 const t=r.getRenderTarget(),c=r.getClearColor(new T.Color()),a=r.getClearAlpha(),tex=U.masque.value;U.masque.value=null;r.setRenderTarget(U.masque.rt);r.setClearColor(0,1);r.clear();r.render(U.masque.s,new T.Camera());r.setRenderTarget(t);r.setClearColor(c,a);U.masque.value=tex}
export const ciel=U=>new T.Mesh(new T.SphereGeometry(300,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=(projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.)).xyww;}',fragmentShader:`varying vec3 d;uniform float nuit;const vec3 S=vec3(${SOLEIL.toArray().map(x=>x.toFixed(5)).join(',')});
 ${BRUIT}
 float f4(vec2 p){return b(p)*.50+b(p*2.1+3.)*.27+b(p*4.3+7.)*.15+b(p*9.1)*.08;}
 void main(){vec3 v=normalize(d);float y=max(0.,v.y);vec3 c=mix(vec3(.66,.74,.82),vec3(.12,.30,.66),pow(y,.50));c+=vec3(.55,.45,.28)*pow(max(0.,dot(v,S)),10.)*.6;
 vec2 p=v.xz/(y+.13)*1.35;float n=f4(p),s=f4(p+S.xz*.28);float q=smoothstep(.47,.72,n)*smoothstep(.015,.16,y);c=mix(c,mix(vec3(.97,.97,.96),vec3(.62,.67,.75),smoothstep(.45,.85,s)*.8),q*.92);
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
 // feuillage : une boule bosselée au loin, un groupe de boules près de la route
 feuillage(pres){const bosse=(g,k)=>{const a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),q=1+.17*Math.sin(x*7+z*5+k)*Math.cos(y*6+k);a.setXYZ(i,x*q,y*q,z*q)}return g},lisse=g=>{const a=g.attributes.position,n=g.attributes.normal;for(let i=0;i<a.count;i++){const v=new T.Vector3().fromBufferAttribute(a,i).normalize();n.setXYZ(i,v.x,v.y,v.z)}return g};if(!pres)return lisse(bosse(new T.IcosahedronGeometry(1,1),0));
  return fusion([[0,.18,0,.80],[.48,-.12,.18,.56],[-.40,-.20,.34,.54],[-.10,-.18,-.52,.56],[.12,.58,.10,.50]].map(([x,y,z,r],i)=>lisse(bosse(new T.IcosahedronGeometry(1,1),i*2)).scale(r,r,r).translate(x,y,z)))},
 touffe(){const F=[];for(let i=0;i<5;i++){const a=i*1.26,x=Math.cos(a),z=Math.sin(a),b=.10;F.push([[x*.12-z*b,0,z*.12+x*b],[x*.12+z*b,0,z*.12-x*b],[x*.42,.75+.25*(i%2),z*.42]])}return faces(F)},
 botte:()=>new T.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2),
 roues(){const G=[];for(const z of[-1.26,1.26])for(const x of[-.78,.78])G.push(new T.CylinderGeometry(.31,.31,.2,18).rotateZ(Math.PI/2).translate(x,.31,z));return fusion(G)}};
