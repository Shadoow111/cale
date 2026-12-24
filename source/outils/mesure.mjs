// Coût d'une image par vue : appels de dessin, triangles, temps processeur (ralenti 6x) et temps graphique. node outils/mesure.mjs
import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import path from 'path';
const ty={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join('dist',q.url.split('?')[0].replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{r.statusCode=e?404:200;r.setHeader('content-type',ty[f.split('.').pop()]||'application/octet-stream');r.end(d)})}).listen(0);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:412,height:860},deviceScaleFactor:2});await p.goto(`http://localhost:${s.address().port}/`);await p.waitForFunction(()=>window.permis,null,{timeout:40000});await p.waitForTimeout(1500);
const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:6});
const R=await p.evaluate(async()=>{const {sc,V,D}=permis,att=ms=>new Promise(r=>setTimeout(r,ms)),out=[];sc.calme=true;const gl=sc.r.getContext(),px=new Uint8Array(4);
 for(const v of ['accueil','int','ext','mot','cof','arr','conduite']){if(v=='conduite'){permis.rouler();Object.assign(V.e,{ceinture:true,contact:2,tContact:V.t-5,regime:1800,rapport:3,freinPark:false,v:9,feux:'croisement'})}else if(v!='accueil'){document.querySelector('[data-o=voiture]').click();document.querySelector(`[data-l=${v}]`).click()}await att(1500);
  sc.r.info.autoReset=false;const T=[],G=[];let n=0,tr=0;const vis=sc.visible;sc.visible=false;
  for(let i=0;i<14;i++){sc.reveil(500);sc.fige&&(sc.ratio=2);sc.r.info.reset();if(v=='conduite'){V.e.v=9;V.e.contact=2;V.e.regime=1500;V.e.volantA=.2;sc.piste.repere(V.e.pose)}else if(sc.int)sc.yaw+=.01;else sc.orb.y+=.01;gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const a=performance.now();sc.t0=a-40;sc.image(a);const b=performance.now();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const d=performance.now();if(i>3){T.push(b-a);G.push(d-b);n+=sc.r.info.render.calls/10;tr+=sc.r.info.render.triangles/10}await att(5)}
  sc.visible=vis;const m=L=>+L.sort((a,b)=>a-b)[L.length>>1].toFixed(1);out.push([v,'appels',Math.round(n),'ktri',Math.round(tr/1000),'proc ms',m(T),'graph ms',m(G),'ratio',sc.ratio,sc.r.getPixelRatio()])}return out});
for(const r of R)console.log(r.join(' '));await b.close();s.close();
