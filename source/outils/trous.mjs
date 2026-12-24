// Cherche les trous et les faces à l'envers : depuis la cabine et le coffre, chaque rayon doit finir sur une garniture ou une vitre.
// node outils/trous.mjs [rayons par point]
import {execFileSync} from 'child_process';
const n=+process.argv[2]||5000;
const code=`const T3=sc.cam.position.constructor,R=V.racine;const M=[];R.traverse(o=>{if(o.isMesh){let v=true;for(let p=o;p;p=p.parent)if(p!==R&&!p.visible){v=false;break}if(v)M.push(o)}});
const RC=new sc.ray.constructor();RC.firstHitOnly=true;for(const o of M){o.userData.s0=o.material.side;o.material.side=2}
const nm=new sc.cam.normalMatrix.constructor(),out=new Map(),tot={};
const scan=(nom,p,filtre)=>{const P=new T3(...p);for(let i=0;i<${n};i++){const z=1-(i+.5)*2/${n},r=Math.sqrt(1-z*z),a=i*2.39996,d=new T3(r*Math.cos(a),z,r*Math.sin(a));if(filtre&&!filtre(d))continue;RC.set(P,d);RC.far=6;const h=RC.intersectObjects(M,false)[0];let pb='',q;if(!h){pb='vide';q=P.clone().addScaledVector(d,1)}else{q=h.point;const m=h.object.material.name;nm.getNormalMatrix(h.object.matrixWorld);const s=h.face.normal.clone().applyMatrix3(nm).normalize().dot(d);if(/^(peinture|joint|noir_optique|pneu|jante|feu_)/.test(m)&&!/coffre/.test(nom))pb='extérieur vu : '+h.object.name;else if(s>.05&&!/vitre|glace|ciel|icones|sangle/.test(m)&&h.object.userData.s0!==2)pb='envers : '+h.object.name}
 if(pb){tot[nom]=(tot[nom]||0)+1;const k=nom+' | '+pb+' | x '+(Math.round(q.x*8)/8).toFixed(2)+' y '+(Math.round(-q.z*8)/8).toFixed(2)+' z '+(Math.round(q.y*8)/8).toFixed(2);out.set(k,(out.get(k)||0)+1)}}};
R.updateMatrixWorld(true);
scan('conducteur',[-.36,1.12,.12]);scan('passager',[.36,1.12,.12]);scan('pieds g',[-.45,.62,-.35]);scan('pieds d',[.45,.62,-.35]);scan('arrière',[0,1.05,.62]);
V.ouverts.hayon=true;for(let i=0;i<30;i++){sc.reveil(500);await att(60)}R.updateMatrixWorld(true);scan('coffre',[0,.85,1.45],d=>d.z<.3&&d.y<.3);
return{tot,L:[...out].sort((a,b)=>b[1]-a[1]).slice(0,60).map(([k,v])=>v+' × '+k)}`;
const o=execFileSync('node',['outils/essai.mjs','essais/tr',code],{env:{...process.env,V:'1',D:'.5',A:'50'}}).toString(),l=o.split('\n').find(l=>l.startsWith('0 {'));
if(!l){console.log(o.slice(0,900));process.exit(1)}const r=JSON.parse(l.slice(2));console.log('rayons à problème sur '+n+' par point :',JSON.stringify(r.tot));r.L.slice(0,+process.env.N||30).forEach(x=>console.log('  ',x));
