// Regroupe toute la voiture en un dessin par matière. L'arbre d'origine reste la référence (noms, toucher, mouvements),
// il n'est simplement plus dessiné : ses matrices sont recopiées ici quand quelque chose bouge.
import * as T from 'three';
const REFLET=/^(peinture|noir_laque|noir_verre|pneu|jante|vitre|plastique_brillant|feu_|chrome|noir_optique|plaque)/;
const sph=new T.Sphere(),v=new T.Vector3();
export class Lots{
 constructor(scene,racine){this.L=[];this.g=new T.Group();this.g.matrixAutoUpdate=false;scene.add(this.g);racine.updateMatrixWorld(true);
  const M=new Map();racine.traverse(o=>{if(o.isMesh){const k=o.material.uuid+(o.castShadow?1:0)+(o.receiveShadow?1:0);if(!M.has(k))M.set(k,[]);M.get(k).push(o)}});
  for(const G of M.values()){const m=G[0].material,seul=G.length==1||m.isShaderMaterial||Array.isArray(m);
   const pret=(p,o)=>{p.castShadow=o.castShadow;p.receiveShadow=o.receiveShadow;p.renderOrder=o.renderOrder;p.matrixAutoUpdate=false;p.matrixWorldAutoUpdate=false;p.raycast=()=>{};if(REFLET.test(m.name))p.layers.enable(2);if(m.name=='fil_degivrage')p.layers.set(3);this.g.add(p)};
   if(seul){for(const o of G){const p=new T.Mesh(o.geometry,m);pret(p,o);o.userData.px=p;this.pose(o,(M4,vis)=>{p.matrixWorld.copy(M4);p.visible=vis})}continue}
   let nv=0,ni=0;const F=new Set();for(const o of G)if(!F.has(o.geometry)){F.add(o.geometry);nv+=o.geometry.attributes.position.count;ni+=o.geometry.index.count}
   const b=new T.BatchedMesh(G.length,nv,ni,m),ids=new Map();b.sortObjects=false;b.frustumCulled=false;pret(b,G[0]);
   for(const o of G){let g=ids.get(o.geometry);if(g===undefined)ids.set(o.geometry,g=b.addGeometry(uni(o.geometry)));const i=b.addInstance(g);this.pose(o,(M4,vis,chg)=>{if(chg)b.setMatrixAt(i,M4);b.setVisibleAt(i,vis)})}
  }
  racine.visible=false;this.racine=racine;this.sync(true)}
 pose(o,f){o.geometry.computeBoundingSphere();this.L.push({o,f,m:new T.Matrix4().set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0),v:null,r:o.geometry.boundingSphere,c:new T.Vector3(),R:0})}
 // renvoie vrai si une pièce a bougé, est apparue ou a disparu (les ombres sont alors à refaire)
 sync(tout,cam,px){let bouge=false;for(const e of this.L){let vis=true;for(let p=e.o;p&&p!==this.racine;p=p.parent)if(!p.visible){vis=false;break}
   const chg=tout||!e.m.equals(e.o.matrixWorld);if(chg){e.m.copy(e.o.matrixWorld);sph.copy(e.r).applyMatrix4(e.m);e.c.copy(sph.center);e.R=sph.radius}
   if(chg||vis!==e.vu)bouge=true;e.vu=vis;
   // les pièces plus petites que deux pixels ne sont pas dessinées
   if(vis&&cam&&e.R*px/Math.max(.05,e.c.distanceTo(v.setFromMatrixPosition(cam.matrixWorld)))<1)vis=false;
   if(chg||vis!==e.v){e.f(e.m,vis,chg);e.v=vis}}
  return bouge}
}
// un lot exige les mêmes attributs partout
function uni(g){const a=['position','normal','uv','color'],h=new T.BufferGeometry();h.setIndex(g.index);for(const k of a){const s=g.attributes[k],n=k=='uv'?2:k=='color'?4:3;const A=new Float32Array(g.attributes.position.count*n).fill(k=='color'?1:0);if(s)for(let i=0;i<s.count;i++)for(let j=0;j<Math.min(n,s.itemSize);j++)A[i*n+j]=s.getComponent(i,j);h.setAttribute(k,new T.BufferAttribute(A,n))}return h}
