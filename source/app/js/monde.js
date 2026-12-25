// Décor : salon automobile. Plateau tournant, anneau lumineux, plafond de lumière, fond uni.
import * as T from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
export const R_PLATEAU=3.05;
export function monde(scene){
 const g=new T.Group();g.name='monde';scene.add(g);
 const U={nuit:{value:0}};
 // fond : mur courbe sans arête, clair en bas, panneaux verticaux très doux
 const fond=new T.Mesh(new T.SphereGeometry(60,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform float nuit;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  void main(){vec3 v=normalize(d);float y=v.y,a=atan(v.x,-v.z);
  vec3 bas=vec3(.250,.252,.256),mil=vec3(.160,.162,.167),haut=vec3(.042,.043,.046);
  vec3 c=y<0.?mix(bas,vec3(.20,.21,.225),smoothstep(0.,-.35,y)):mix(mix(bas,mil,smoothstep(.0,.16,y)),haut,smoothstep(.12,.75,y));
  float k=abs(fract(a/6.2832*18.)-.5)*2.,m=smoothstep(.0,.05,y)*(1.-smoothstep(.16,.44,y)),b=(smoothstep(.972,.982,k)+.16*smoothstep(.72,1.,k))*m;c+=vec3(.95,.97,1.)*b*.42;
  vec3 n=mix(vec3(.030,.034,.048),vec3(.006,.007,.012),smoothstep(-.02,.45,y));n+=vec3(.10,.22,.75)*b*.55;
  c=mix(c,n,nuit)+(h(gl_FragCoord.xy)-.5)/255.;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));fond.renderOrder=-10;g.add(fond);
 // sol de la salle, fondu dans le mur
 const sol=new T.Mesh(new T.CircleGeometry(40,64).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float nuit;void main(){float r=length(p);vec3 c=mix(vec3(.080,.084,.092),vec3(.250,.252,.256),smoothstep(3.,17.,r));c*=1.-.45*exp(-pow((r-3.5)*1.6,2.));vec3 n=mix(vec3(.016,.02,.036),vec3(.030,.034,.048),smoothstep(3.,16.,r))+vec3(.05,.13,.55)*exp(-(r-3.4)*2.2)*step(3.4,r)*.5;gl_FragColor=vec4(mix(c,n,nuit),1.-smoothstep(16.,30.,r));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));sol.position.y=-.17;sol.renderOrder=-9;sol.name='sol';g.add(sol);
 // plateau
 const plateau=new T.Group();g.add(plateau);
 const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d',{willReadFrequently:true});x.scale(2,2);x.fillStyle='#3a3c40';x.fillRect(0,0,1024,1024);
 for(let r=4;r<512;r+=1.5){const v=52+Math.random()*16|0;x.strokeStyle=`rgba(${v},${v+1},${v+3},.5)`;x.lineWidth=1.2;x.beginPath();x.arc(512,512,r,0,7);x.stroke()}
 x.strokeStyle='rgba(20,21,24,.9)';x.lineWidth=2.5;for(const r of[498,470,250]){x.beginPath();x.arc(512,512,r,0,7);x.stroke()}
 for(let i=0;i<72;i++){const a=i/72*Math.PI*2,l=i%6?6:16;x.strokeStyle=i%6?'rgba(190,194,200,.55)':'rgba(235,238,242,.95)';x.lineWidth=i%6?1.6:3;x.beginPath();x.moveTo(512+Math.cos(a)*(494-l),512+Math.sin(a)*(494-l));x.lineTo(512+Math.cos(a)*494,512+Math.sin(a)*494);x.stroke()}
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 const dessus=new T.Mesh(new T.CircleGeometry(R_PLATEAU,96).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:t,roughness:.42,metalness:.35}));dessus.receiveShadow=true;plateau.add(dessus);
 const tour=(P,m)=>{const q=new T.Mesh(new T.LatheGeometry(P.map(([a,b])=>new T.Vector2(a,b)),128),m);plateau.add(q);return q};
 const noir=new T.MeshStandardMaterial({color:0x17181b,roughness:.32,metalness:.4,side:T.DoubleSide}),alu=new T.MeshStandardMaterial({color:0xc9ccd1,roughness:.22,metalness:1,side:T.DoubleSide}),led=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,toneMapped:false});
 tour([[R_PLATEAU,0],[R_PLATEAU+.035,-.004],[R_PLATEAU+.045,-.016]],alu);tour([[R_PLATEAU+.045,-.016],[R_PLATEAU+.040,-.050]],noir);const anneau=tour([[R_PLATEAU+.036,-.050],[R_PLATEAU+.036,-.066]],led);tour([[R_PLATEAU+.036,-.066],[R_PLATEAU+.05,-.075],[R_PLATEAU+.05,-.10],[R_PLATEAU+.36,-.102],[R_PLATEAU+.375,-.112],[R_PLATEAU+.375,-.17]],noir);
 // ombre de contact sous la caisse
 const o=document.createElement('canvas');o.width=256;o.height=512;const y=o.getContext('2d',{willReadFrequently:true});y.filter='blur(16px)';y.fillStyle='rgba(0,0,0,.80)';y.beginPath();y.roundRect(46,46,164,420,46);y.fill();y.filter='blur(7px)';y.fillStyle='rgba(0,0,0,.9)';for(const [a,b] of[[44,96],[178,96],[44,376],[178,376]])y.fillRect(a,b,36,50);
 const om=new T.Mesh(new T.PlaneGeometry(2.62,5.0).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(o),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));om.position.y=.003;om.renderOrder=1;g.add(om);
 // reflet du plateau laqué, atténué vers le bord
 const reflet=new Reflector(new T.CircleGeometry(R_PLATEAU-.02,64),{textureWidth:512,textureHeight:512,clipBias:.002,multisample:0,shader:{name:'reflet',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},force:{value:.30}},
  vertexShader:'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform sampler2D tDiffuse;uniform float force;varying vec4 u;varying vec3 w;void main(){vec2 p=u.xy/u.w;vec3 c=vec3(0.);float s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float k=1./(1.+float(i*i+j*j));c+=texture2D(tDiffuse,p+vec2(float(i),float(j))*.0036).rgb*k;s+=k;}c/=s;vec3 v=normalize(cameraPosition-w);float f=mix(force,.75,pow(1.-abs(v.y),4.));gl_FragColor=vec4(c,f);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}});reflet.material.transparent=true;reflet.material.depthWrite=false;reflet.material.polygonOffset=true;reflet.material.polygonOffsetFactor=-1;reflet.rotateX(-Math.PI/2);reflet.position.y=.0015;reflet.renderOrder=0;reflet.visible=false;g.add(reflet);
 // plafond : grands panneaux lumineux (vus d'en dessous et dans les reflets de la carrosserie ; invisibles d'en haut, la caméra peut passer au-dessus)
 const pan=new T.MeshBasicMaterial({color:new T.Color(5.3,5.3,5.3)}),pan2=new T.MeshBasicMaterial({color:new T.Color(2.6,2.65,2.75)});
 const plaf=new T.Group();g.add(plaf);
 const P=(w,l,X,Y,Z,m,rx=Math.PI/2,ry=0)=>{const q=new T.Mesh(new T.PlaneGeometry(w,l),m);q.rotation.set(rx,ry,0,'YXZ');q.position.set(X,Y,Z);plaf.add(q);return q};
 P(1.1,6.4,-1.5,5.2,0,pan);P(1.1,6.4,1.5,5.2,0,pan);for(const s of[-1,1]){P(.55,5.2,s*4.6,4.3,0,pan2,Math.PI/2,s*.7);P(6,.5,0,4.4,s*6.2,pan2,Math.PI/2)}
 const hemi=new T.HemisphereLight(0xffffff,0x55575c,.40),cle=new T.DirectionalLight(0xffffff,1.75),contre=new T.DirectionalLight(0xdfe8ff,.7);cle.position.set(-5,14,-6);contre.position.set(7,6,8);cle.castShadow=true;cle.shadow.mapSize.set(2048,2048);Object.assign(cle.shadow.camera,{left:-3.6,right:3.6,top:3.6,bottom:-3.6,near:4,far:26});cle.shadow.bias=-.0004;cle.shadow.normalBias=.012;cle.shadow.radius=3;scene.add(hemi,cle,contre);{const f=reflet.getReflectionCamera;reflet.getReflectionCamera=function(c){const r=f.call(this,c);r.layers.set(2);return r};const o=reflet.onBeforeRender;let n=0;reflet.net=false;reflet.onBeforeRender=function(...a){if(this.net||n++%2==0)o.apply(this,a)}}for(const l of[hemi,cle,contre])l.layers.enable(2);fond.layers.enable(2);plaf.traverse(q=>q.layers.enable(2));
 return {montre(v){for(const o of[fond,sol,plateau,plaf])o.visible=v;om.position.y=v?.003:.012},g,sol,soleil:cle,reflet,plaf,anneau,fond,jourNuit(n){U.nuit.value=n?1:0;hemi.intensity=n?.16:.40;cle.intensity=n?.14:1.75;contre.intensity=n?.35:.7;const k=n?.05:1;pan.color.setRGB(5.3*k,5.3*k,(n?9:5.3)*k);pan2.color.setRGB(2.6*k,2.65*k,(n?6:2.75)*k);led.color.set(n?0x3f7dff:0xffffff);dessus.material.envMapIntensity=n?.7:1}};
}
