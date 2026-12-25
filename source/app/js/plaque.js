// Plaque d'immatriculation française, une ligne, aux cotes de l'arrêté du 9 février 2009 (annexes 1, 2 et 6), en millimètres.
import * as T from 'three';
const L=520,H=110,E=4,NUM=['CL','006','IO'];
// caractères bâtons : 75 mm de haut, 39 de large, trait de 11 ; tracés sur l'axe du trait
function signe(x,k,cx,cy,h=75,w=39,e=11){const a=w/2-e/2,b=h/2-e/2,r=Math.min(a,14*h/75);x.lineWidth=e;x.beginPath();
 if(k=='I'){x.moveTo(cx,cy-h/2);x.lineTo(cx,cy+h/2)}
 else if(k=='L'){x.moveTo(cx-a,cy-h/2);x.lineTo(cx-a,cy+b);x.lineTo(cx+w/2,cy+b)}
 else if(k=='O'||k=='0')x.roundRect(cx-a,cy-b,2*a,2*b,r);
 else if(k=='C'){x.moveTo(cx+a,cy-h*.17);x.lineTo(cx+a,cy-b+r);x.arcTo(cx+a,cy-b,cx,cy-b,r);x.arcTo(cx-a,cy-b,cx-a,cy,r);x.arcTo(cx-a,cy+b,cx,cy+b,r);x.arcTo(cx+a,cy+b,cx+a,cy,r);x.lineTo(cx+a,cy+h*.17)}
 else if(k=='6'){const m=cy-h*.075;x.roundRect(cx-a,m,2*a,cy+b-m,r);x.moveTo(cx-a,cy+b-r);x.lineTo(cx-a,cy-b+r);x.arcTo(cx-a,cy-b,cx,cy-b,r);x.arcTo(cx+a,cy-b,cx+a,cy,r);x.lineTo(cx+a,cy-h*.22)}
 else if(k=='4'){x.moveTo(cx+a*.45,cy+h/2);x.lineTo(cx+a*.45,cy-h/2);x.moveTo(cx+a*.45,cy-h/2+e*.3);x.lineTo(cx-a,cy+h*.18);x.lineTo(cx+w/2,cy+h*.18)}
 x.stroke()}
function etoile(x,cx,cy,r){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.40:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.fill()}
function numero(x){const s=(k,c)=>signe(x,k,c,H/2);s('C',85.5);s('L',130.5);NUM[1].split('').forEach((k,i)=>s(k,215+i*45));s('I',392);s('O',434);for(const c of[171.5,348.5])x.fillRect(c-7.5,H/2-5,15,10)}
export function plaque(){const toile=()=>{const c=document.createElement('canvas');c.width=L*E;c.height=H*E;const x=c.getContext('2d');x.scale(E,E);x.lineJoin='miter';x.lineCap='butt';return[c,x]};
 const[c,x]=toile();x.beginPath();x.roundRect(0,0,L,H,9);x.clip();x.fillStyle='#f3f4f0';x.fillRect(0,0,L,H);
 // film rétroréfléchissant : trame très fine en nid d'abeille
 x.strokeStyle='rgba(150,156,160,.16)';x.lineWidth=.22;for(let j=0;j<44;j++)for(let i=0;i<180;i++){const a=i*2.9+(j%2)*1.45,b=j*2.52;x.beginPath();for(let k=0;k<4;k++){const t=k*Math.PI/3+Math.PI/6;x.lineTo(a+Math.cos(t)*1.67,b+Math.sin(t)*1.67)}x.stroke()}
 x.fillStyle='#0d3b9a';for(const g of[6,L-50]){x.beginPath();x.roundRect(g,6,44,98,g<9?[4,0,0,4]:[0,4,4,0]);x.fill()}
 x.fillStyle='#ffd500';for(let i=0;i<12;i++){const a=i*Math.PI/6;etoile(x,28+Math.sin(a)*15,H/2-20-Math.cos(a)*15,2.9)}
 // F : 20 mm de haut, 12 de large
 x.fillStyle='#fff';{const a=22,b=H/2+12;x.fillRect(a,b,4.2,20);x.fillRect(a,b,12,4.2);x.fillRect(a,b+8,9.6,4.2)}
 // identifiant territorial : emblème neutre (les logos officiels sont réservés aux fabricants), puis le département
 {const g=L-47.5;x.beginPath();x.roundRect(g,9,39,42,2);x.fill();x.fillStyle='#0d3b9a';x.beginPath();x.moveTo(g+5,40);x.quadraticCurveTo(g+13,27,g+20,34);x.quadraticCurveTo(g+27,41,g+34,30);x.lineTo(g+34,45);x.lineTo(g+5,45);x.fill();x.fillStyle='#e8a013';x.beginPath();x.arc(g+25,21,6,0,7);x.fill();x.strokeStyle='#fff';for(const i of[0,1])signe(x,'4',L-37+i*19,79,32,15,5)}
 x.fillStyle=x.strokeStyle='#101113';numero(x);x.font='600 5px "Overpass Variable"';x.textAlign='right';x.fillText('TPPR 0000',L-53,H-8);
 x.lineWidth=.8;x.strokeStyle='rgba(60,66,72,.55)';x.beginPath();x.roundRect(.4,.4,L-.8,H-.8,8.6);x.stroke();
 for(const g of[58,L-58]){const q=x.createRadialGradient(g-.8,H/2-.8,.4,g,H/2,3.4);q.addColorStop(0,'#fff');q.addColorStop(.75,'#d9dbd8');q.addColorStop(1,'#8d9194');x.fillStyle=q;x.beginPath();x.arc(g,H/2,3.3,0,7);x.fill()}
 // relief : bord roulé et caractères emboutis
 const[d,y]=toile();y.fillStyle='#fff';y.fillRect(0,0,L,H);y.filter='blur(3px)';y.fillStyle='#777';y.beginPath();y.roundRect(4,4,L-8,H-8,6);y.fill();y.fillStyle=y.strokeStyle='#e4e4e4';numero(y);
 const t=[c,d].map(c=>{const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=8;return t});t[0].colorSpace=T.SRGBColorSpace;
 return new T.MeshStandardMaterial({name:'plaque',map:t[0],bumpMap:t[1],bumpScale:1.4,roughness:.36,metalness:0,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
// l'atlas des symboles range la plaque dans une case carrée : on ramène ses coordonnées à une texture entière
export function cadrer(g){const u=g.attributes.uv,n=u.count,X=[],Y=[];for(let i=0;i<n;i++){X.push(u.getX(i));Y.push(u.getY(i))}const a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),d=Math.max(...Y),t=new Float32Array(n*2);for(let i=0;i<n;i++){t[i*2]=(X[i]-a)/(b-a);t[i*2+1]=(Y[i]-c)/(d-c)}g.setAttribute('uv',new T.BufferAttribute(t,2))}
