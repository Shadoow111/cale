// Quelqu'un touche partout au hasard : la caméra ne doit jamais finir dans la matière. node outils/hasard.mjs graine [gestes]
import {execFileSync} from 'child_process';
const [,,g=1,n=110]=process.argv;
const code=`${process.env.SANS?"sc.degage=e=>e;sc.bloque=()=>false;":""}let s=${g}*7919;const r=()=>(s=(s*48271)%2147483647)/2147483647,cv=sc.cv,R=[],J=[];sc.calme=true;D.opt.anim=false;
const ev=(t,x,y,i=1)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:i,clientX:x,clientY:y,bubbles:true}));cv.setPointerCapture=()=>{};
const W=innerWidth,H0=innerHeight;for(let i=0;i<${n};i++){const u=r();let q;
 if(u<.12){const B=[...document.querySelectorAll('.lieux button')];const b=B[r()*B.length|0];if(b){b.click();q='vue '+b.dataset.l}}
 else if(u<.24){const B=[...document.querySelectorAll('.zones button')];const b=B[r()*B.length|0];if(b){b.click();q='zone '+b.dataset.k}}
 else if(u<.36){const B=[...document.querySelectorAll('.pt')];const b=B[r()*B.length|0];if(b){q='point '+b.getAttribute('aria-label');b.click()}}
 else if(u<.46){const B=[...document.querySelectorAll('.fiche .puces button:not([data-lire]),.fiche .x')];const b=B[r()*B.length|0];if(b){q='fiche '+b.textContent;b.click()}}
 else if(u<.58){const x=30+r()*(W-60),y=130+r()*400;ev('pointerdown',x,y);ev('pointerup',x,y);q='toucher'}
 else if(u<.72){sc.zoomer(.4+r()*1.2);sc.reveil();q='zoom'}
 else{let x=60+r()*(W-120),y=200+r()*250;const dx=(r()-.5)*70,dy=(r()-.5)*40;ev('pointerdown',x,y);for(let k=0;k<6;k++){ev('pointermove',x+=dx,y+=dy);await att(16)}ev('pointerup',x,y);q='glisser '+(dx|0)+' '+(dy|0)}
 J.push(q);sc.reveil(1000);await att(r()<.3?60:480);if(i%2)continue;for(let k=0;k<16;k++){sc.reveil(400);await att(50)}
 const m=sc.marge(sc.cam.position);if(m.d<.03||m.dos>2)R.push([i,J.slice(-4).join(' > '),sc.vue,sc.zone,permis.piece,+m.d.toFixed(3),m.dos])}
return R`;
const o=execFileSync('node',['outils/essai.mjs','essais/has'+g+'_',code],{env:{...process.env,V:'1',D:'.5',A:'50'}}).toString(),i=o.indexOf('0 ['),R=i<0?null:JSON.parse(o.slice(i+2).split('\n')[0]);
if(/ERR|error/.test(o))console.log(o.slice(0,600));console.log('graine',g,R?R.length+' position(s) dans la matière':'essai interrompu');(R||[]).slice(0,8).forEach(r=>console.log('  ',r.join(' | ')));process.exit(R&&!R.length?0:1);
