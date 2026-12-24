// Matières et textures procédurales
import * as T from 'three';
const N=256;
function normale(h,force,rep,aniso=4){ // carte de normales à partir d'une hauteur raccordable
 const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true}),im=x.createImageData(N,N),H=new Float32Array(N*N);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=h(i/N,j/N,i,j);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const dx=(H[j*N+(i+1)%N]-H[j*N+(i+N-1)%N])*force,dy=(H[((j+1)%N)*N+i]-H[((j+N-1)%N)*N+i])*force,l=1/Math.hypot(dx,dy,1),k=(j*N+i)*4;im.data[k]=(-dx*l*.5+.5)*255;im.data[k+1]=(dy*l*.5+.5)*255;im.data[k+2]=(l*.5+.5)*255;im.data[k+3]=255}
 x.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=aniso;return t}
function graine(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function cellules(n,s){const r=graine(s),P=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++)P.push([(i+r())/n,(j+r())/n]);return(u,v)=>{let a=9,b=9;const ci=Math.floor(u*n),cj=Math.floor(v*n);for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){const i=(ci+x+n)%n,j=(cj+y+n)%n,p=P[j*n+i];let dx=Math.abs(u-p[0]),dy=Math.abs(v-p[1]);dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);const d=dx*dx+dy*dy;if(d<a){b=a;a=d}else if(d<b)b=d}return Math.min(1,(Math.sqrt(b)-Math.sqrt(a))*n*2)}}
function bruit(n,s){const r=graine(s),G=Array.from({length:n*n},r),f=t=>t*t*(3-2*t);return(u,v)=>{u*=n;v*=n;const i=Math.floor(u),j=Math.floor(v),a=f(u-i),b=f(v-j),g=(x,y)=>G[((y+n)%n)*n+(x+n)%n];return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b}}
export const PEINTURES={'Blanc Glacier':0xc6c9cc,'Rouge Absolu':0xa3060f,'Vert Absolu':0x123a2c,'Gris Schiste':0x4a4e54,'Bleu Iron':0x12305e,'Noir Étoilé':0x0a0b0d};
export function matieres(ren,atlasTex,qualite){
 const an=Math.min(8,ren.capabilities.getMaxAnisotropy());
 const c1=cellules(26,3),c2=cellules(44,9),b1=bruit(64,4),b2=bruit(16,7),b3=bruit(128,2);
 const cuirN=normale((u,v)=>c1(u,v)*.7+b2(u,v)*.3,3,1/.055,an), grainN=normale((u,v)=>c2(u,v)*.6+b1(u,v)*.4,2.2,1/.05,an);
 const tissuN=normale((u,v,i,j)=>.5+.5*Math.sin(i/N*Math.PI*64)*Math.sin(j/N*Math.PI*64)+b3(u,v)*.5,1.6,1/.05,an), moqN=normale((u,v)=>b3(u,v)+b1(u,v)*.6,4,1/.10,an), alcN=normale((u,v)=>b3(u,v)*.7+b2(u,v)*.8,1.2,1/.08,an);
 const maille=normale((u,v,i,j)=>{const a=(i%32)/32-.5,b=((j+(Math.floor(i/32)%2)*16)%32)/32-.5;return Math.min(1,Math.hypot(a,b)*2.2)},3,1/.045,an);
 // tissu des assises : bande tissée à tirets clairs
 const sc=document.createElement('canvas');sc.width=sc.height=512;let x=sc.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,512,512);x.fillStyle='#e9e9ea';for(let i=0;i<512;i+=4)x.fillRect(0,i,512,1);
 for(const X of [196,300])for(let i=0;i<64;i++){const a=Math.min(1,Math.abs(i-26)/40);x.fillStyle=`rgba(255,255,255,1)`;x.globalAlpha=1;x.fillStyle=`hsl(220,4%,${100}%)`;x.fillRect(X,i*8,18,4)}
 const sm=document.createElement('canvas');sm.width=sm.height=512;x=sm.getContext('2d',{willReadFrequently:true});x.fillStyle='#48494b';x.fillRect(0,0,512,512);for(let k=0;k<9000;k++){x.fillStyle=`rgba(${k%2?70:10},${k%2?72:10},${k%2?78:12},.25)`;x.fillRect(Math.random()*512,Math.random()*512,2,1)}
 for(const X of [186,308])for(let i=0;i<64;i++){const a=.15+.65*Math.max(0,1-Math.abs(i-34)/34);x.fillStyle=`rgba(165,170,178,${a})`;x.fillRect(X,i*8,18,4)} x.strokeStyle='rgba(0,0,0,.55)';x.lineWidth=3;x.beginPath();x.moveTo(0,330);x.lineTo(512,330);x.stroke();
 const siegeT=new T.CanvasTexture(sm);siegeT.colorSpace=T.SRGBColorSpace;siegeT.anisotropy=an;
 // cuir matelassé des flancs
 const flancN=normale((u,v,i)=>{const a=(i%64)/64;return Math.pow(Math.abs(Math.sin(a*Math.PI)),.35)+c1(u,v)*.08},5,1/.085,an);
 const lisseN=normale((u,v)=>c2(u,v)*.35+b3(u,v)*.65,.9,1/.035,an);
 // bandeau de planche : fines entailles obliques ; tissu chiné : fils clairs et foncés croisés
 const rainN=normale((u,v,i,j)=>{const a=((i+j*.55)%128)/128;return a<.10?Math.abs(a-.05)/.05*.9:.9+b3(u,v)*.05},4,1/.058,an);
 const ch=document.createElement('canvas');ch.width=ch.height=256;x=ch.getContext('2d',{willReadFrequently:true});x.fillStyle='#4d4e51';x.fillRect(0,0,256,256);{const r=graine(5);for(let k=0;k<15000;k++){const v=(r()<.5?38+r()*24:92+r()*48)|0,w=r()<.5;x.fillStyle=`rgba(${v},${v},${v+2},.42)`;x.fillRect(r()*256,r()*256,w?1+r()*4:1,w?1:1+r()*4)}}
 const chineT=new T.CanvasTexture(ch);chineT.wrapS=chineT.wrapT=T.RepeatWrapping;chineT.repeat.set(1/.085,1/.085);chineT.colorSpace=T.SRGBColorSpace;chineT.anisotropy=an;
 const S=o=>new T.MeshStandardMaterial({vertexColors:true,...o}), P=o=>new T.MeshPhysicalMaterial({vertexColors:true,...o}), nv=(a)=>new T.Vector2(a,a);
 const G=(o)=>new T.MeshPhysicalMaterial({transparent:true,depthWrite:false,roughness:.02,metalness:0,...o});
 const lum=(c,off,k=1)=>{const m=new T.MeshStandardMaterial({color:off,emissive:c,emissiveIntensity:0,roughness:.35});m.userData.force=k;return m};
 const M={
  peinture:P({color:PEINTURES['Blanc Glacier'],metalness:.45,roughness:.38,clearcoat:1,clearcoatRoughness:.04}), peinture_mate:S({color:0xb9bcbf,roughness:.6,metalness:.2}),
  vitre_claire:G({color:0x7f9a96,opacity:.10,side:T.DoubleSide,envMapIntensity:.8}), vitre_teintee:G({color:0x050607,opacity:.62,side:T.DoubleSide}), glace_optique:G({color:0xcfdbe4,opacity:.13,envMapIntensity:1.3}), glace_rouge:G({color:0x4a0207,opacity:.50}),
  joint:S({color:0x030303,roughness:.9,side:T.DoubleSide}), noir_laque:S({color:0x050506,roughness:.13}), noir_verre:S({color:0x020203,roughness:.08,side:T.DoubleSide}), noir_mat:S({color:0x050506,roughness:.95,side:T.DoubleSide}), noir_optique:S({color:0x0a0a0c,roughness:.35,metalness:.4,side:T.DoubleSide}), noir_batterie:S({color:0x0d0e10,roughness:.6}),
  plastique:S({color:0x29292a,roughness:.62,normalMap:grainN,normalScale:nv(.35),side:T.DoubleSide}), plastique_grain:S({color:0x2c2c2d,roughness:.72,normalMap:grainN,normalScale:nv(.7),side:T.DoubleSide}), plastique_brillant:S({color:0x0b0b0d,roughness:.28,side:T.DoubleSide}), plastique_metal:S({color:0x34363b,roughness:.45,metalness:.55}), plastique_moteur:S({color:0x121316,roughness:.7,normalMap:grainN,normalScale:nv(.5),side:T.DoubleSide}), plastique_bleu:S({color:0x1657c4,roughness:.4}),
  planche:S({color:0x474748,roughness:.78,normalMap:maille,normalScale:nv(.45),side:T.DoubleSide}), bande_metal:S({color:0x50535a,roughness:.34,metalness:.95,side:T.DoubleSide}), alcantara:S({color:0x35363d,roughness:1,normalMap:alcN,normalScale:nv(.6),side:T.DoubleSide}),
  chine:S({map:chineT,color:0xc4c4c4,roughness:1,normalMap:alcN,normalScale:nv(.45),side:T.DoubleSide}), rainure:S({color:0x3b3c3e,roughness:.55,normalMap:rainN,normalScale:nv(.9),side:T.DoubleSide}), gris_satin:S({color:0x39393b,roughness:.46,metalness:.55,side:T.DoubleSide}), cuir_volant:S({color:0x29292a,roughness:.56,normalMap:lisseN,normalScale:nv(.30),side:T.DoubleSide}),
  cuir:S({color:0x29292a,roughness:.52,normalMap:cuirN,normalScale:nv(.55),side:T.DoubleSide}), airbag:S({color:0x3c3c3d,roughness:.6,normalMap:maille,normalScale:nv(.35),side:T.DoubleSide}), couture:S({color:0x77797d,roughness:.7}), sellerie_centre:S({map:siegeT,normalMap:tissuN,normalScale:nv(.0),roughness:.95,side:T.DoubleSide}), sellerie_cote:S({color:0x28282a,roughness:.56,normalMap:flancN,normalScale:nv(.55),side:T.DoubleSide}), sangle:new T.MeshStandardMaterial({color:0x1a1b1e,roughness:.8,side:T.DoubleSide}),
  ciel:S({color:0x6a6a6b,roughness:1,normalMap:alcN,normalScale:nv(.5),side:T.DoubleSide}), ciel_visiere:S({color:0x5c5c5e,roughness:.95,normalMap:alcN,normalScale:nv(.4)}), moquette:S({color:0x0f0f10,roughness:1,normalMap:moqN,normalScale:nv(1),side:T.DoubleSide}), tapis:S({color:0x121213,roughness:1,normalMap:moqN,normalScale:nv(1.2)}), insonorisant:S({color:0x141519,roughness:1,normalMap:moqN,normalScale:nv(.8),side:T.DoubleSide}),
  chrome:S({color:0xe8eaee,roughness:.12,metalness:1}), chrome_brosse:S({color:0xb8bbc1,roughness:.32,metalness:1}), chrome_sombre:S({color:0x6b6f78,roughness:.18,metalness:1}), alu:S({color:0xaeb2b9,roughness:.32,metalness:1}), alu_brut:S({color:0x777b82,roughness:.55,metalness:.85}), jante:S({color:0x35383e,roughness:.35,metalness:.85,side:T.DoubleSide}), jante_noire:S({color:0x101114,roughness:.42,metalness:.5,side:T.DoubleSide}), disque:S({color:0x85888e,roughness:.35,metalness:1}),
  pneu:S({color:0x0c0c0e,roughness:.9}), twi:S({color:0x4a4b50,roughness:.9}), caoutchouc:S({color:0x0a0a0b,roughness:.85}), caoutchouc2:S({color:0x222327,roughness:.8}),
  ecran_noir:S({color:0x020204,roughness:.09}), icones:new T.MeshStandardMaterial({map:atlasTex,transparent:true,roughness:.6,emissive:0xffffff,emissiveMap:atlasTex,emissiveIntensity:.12,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  plaque_blanche:S({color:0xf0f0ec,roughness:.4}), papier:S({color:0xe6e4da,roughness:.9}), rouge_plastique:S({color:0x9c0f18,roughness:.45}), rouge_boucle:S({color:0xc7230f,roughness:.35}), orange:S({color:0xe8780c,roughness:.5}), jaune:S({color:0xf3c300,roughness:.45}), gilet:S({color:0xd9f000,roughness:.75,emissive:0x2c3000}), gilet_bande:S({color:0xc9ccd0,roughness:.3,metalness:.5}), marque_blanche:S({color:0xe8eaed,roughness:.6}),
  bocal:new T.MeshPhysicalMaterial({color:0xf1efe4,roughness:.45,transparent:true,opacity:.55}), liquide_refroid:S({color:0xe6529a,roughness:.3}), liquide_frein_niv:S({color:0xd8a43a,roughness:.3}), fil_degivrage:new T.MeshStandardMaterial({color:0x5a3a20,emissive:0xff5a10,emissiveIntensity:0}), catadioptre:S({color:0xb00d14,roughness:.2,emissive:0x240002}),
  ambiance:lum(0x2f62ff,0x101830,1.6), temoin_eteint:new T.MeshStandardMaterial({color:0x1c1d20,roughness:.5}), temoin_vert:new T.MeshStandardMaterial({color:0x0a2a10,emissive:0x30ff60,emissiveIntensity:1}), liseuse:lum(0xfff0d0,0x8d8f92,1.6), feu_stop3:lum(0xff0a0a,0x2c0305,4), feu_plaque:lum(0xffffff,0x9a9a9a,2)
 };
 for(const s of 'dg'){M['feu_croisement_'+s]=lum(0xeaf3ff,0xb9c4cf,6);M['feu_route_'+s]=lum(0xeaf3ff,0xa8b3be,7);M['feu_diurne_'+s]=lum(0xf4f8ff,0xb7bec6,3.2);M['feu_cligno_av_'+s]=lum(0xff8a00,0x6a6560,5);M['feu_cligno_ar_'+s]=lum(0xff8a00,0x4a2408,4);M['feu_repetiteur_'+s]=lum(0xff8a00,0x6a6560,5);M['feu_position_ar_'+s]=lum(0xff1208,0x3a0406,1.6);M['feu_stop_'+s]=lum(0xff0a06,0x3a0406,5);M['feu_recul_'+s]=lum(0xffffff,0x77706e,3);M['feu_brouillard_ar_'+s]=lum(0xff0800,0x360305,6)}
 // l'occlusion cuite atténue aussi les reflets de l'environnement
 for(const k in M){const m=M[k];m.name=k;if(m.vertexColors)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <aomap_fragment>','#include <aomap_fragment>\n#ifdef USE_COLOR\nfloat occ=vColor.r;reflectedLight.indirectSpecular*=occ;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=smoothstep(0.,.6,occ);\n#endif\n#endif')}}
 return M;
}
