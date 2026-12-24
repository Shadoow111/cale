// Rétroviseurs : vraie réflexion, un miroir recalculé par image
import * as T from 'three';
export class Miroirs{
 constructor(ren,scene,mailles){this.r=ren;this.s=scene;this.i=0;this.actif=true;
  this.L=mailles.map(m=>{m.geometry.computeBoundingBox();const w=/int/.test(m.name+m.parent.name)?[768,240]:[384,256],rt=new T.WebGLRenderTarget(w[0],w[1],{samples:4,type:T.HalfFloatType}),mat=new T.Matrix4();
   m.material=new T.ShaderMaterial({uniforms:{t:{value:rt.texture},M:{value:mat},k:{value:.92}},vertexShader:'uniform mat4 M;varying vec4 u;void main(){u=M*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform sampler2D t;uniform float k;varying vec4 u;void main(){vec4 c=texture2DProj(t,u);gl_FragColor=vec4(c.rgb*k+vec3(.004),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
   // normale moyenne de la face avant (tournée vers l'arrière de la voiture)
   const p=m.geometry.attributes.position,n=m.geometry.attributes.normal,N=new T.Vector3(),C=new T.Vector3();let k=0;for(let i=0;i<p.count;i++){if(n.getZ(i)>.5){N.add(new T.Vector3().fromBufferAttribute(n,i));C.add(new T.Vector3().fromBufferAttribute(p,i));k++}}
   // rétroviseurs extérieurs : réglés pour les yeux du conducteur, un peu de flanc puis la route
   if(/_g$/.test(m.name))N.set(.56,.055,1.77);if(/_d$/.test(m.name))N.set(-.81,-.005,1.48);
   return{m,rt,mat,n:N.normalize(),c:C.divideScalar(k||1),cam:new T.PerspectiveCamera()}})}
 update(cam,interieur,tous){if(!this.actif||!interieur)return;if(tous){for(const o of this.L)this.rend(o,cam);return}for(let e=0;e<this.L.length;e++){const o=this.L[this.i=(this.i+1)%this.L.length];if(this.rend(o,cam))return}}
 rend(o,cam){const{m,cam:v}=o;m.updateWorldMatrix(true,false);const N=o.n.clone().transformDirection(m.matrixWorld),C=o.c.clone().applyMatrix4(m.matrixWorld),E=new T.Vector3().setFromMatrixPosition(cam.matrixWorld),W=C.clone().sub(E);if(W.dot(N)>0)return false;
  const F=new T.Vector3(0,0,-1).transformDirection(cam.matrixWorld);if(F.dot(W.clone().normalize())<.2)return false;
  const P=W.reflect(N).negate().add(C),R=new T.Matrix4().extractRotation(cam.matrixWorld),L=new T.Vector3(0,0,-1).applyMatrix4(R).add(E),G=C.clone().sub(L).reflect(N).negate().add(C);
  v.position.copy(P);v.up.set(0,1,0).applyMatrix4(R).reflect(N);v.lookAt(G);
  // champ resserré sur le miroir : la définition sert entièrement au reflet utile
  v.near=.02;v.far=cam.far;v.lookAt(C);v.updateMatrixWorld();v.matrixWorldInverse.copy(v.matrixWorld).invert();const b=m.geometry.boundingBox;let x0=9,x1=-9,y0=9,y1=-9;const q=new T.Vector3();for(let i=0;i<8;i++){q.set(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(m.matrixWorld).applyMatrix4(v.matrixWorldInverse);const X=q.x/-q.z,Y=q.y/-q.z;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}
  const n=v.near;v.projectionMatrix.makePerspective(x0*n,x1*n,y1*n,y0*n,n,v.far);
  o.mat.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse).multiply(m.matrixWorld);
  // plan de coupe oblique
  const pl=new T.Plane().setFromNormalAndCoplanarPoint(N,C.clone().addScaledVector(N,.012)).applyMatrix4(v.matrixWorldInverse),c=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),p=v.projectionMatrix,z=new T.Vector4((Math.sign(c.x)+p.elements[8])/p.elements[0],(Math.sign(c.y)+p.elements[9])/p.elements[5],-1,(1+p.elements[10])/p.elements[14]);c.multiplyScalar(2/c.dot(z));p.elements[2]=c.x;p.elements[6]=c.y;p.elements[10]=c.z+1;p.elements[14]=c.w;v.projectionMatrixInverse.copy(p).invert();
  const r=this.r,t0=r.getRenderTarget(),s0=r.shadowMap.autoUpdate,tm=r.toneMapping;r.shadowMap.autoUpdate=false;const px=m.userData.px||m;px.visible=false;r.setRenderTarget(o.rt);r.clear();r.render(this.s,v);r.setRenderTarget(t0);px.visible=true;r.shadowMap.autoUpdate=s0;return true}
}
