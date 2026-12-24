// Durée des blocages à l'entrée et à la sortie de la conduite, processeur ralenti 6x : node outils/transitions.mjs
import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import path from 'path';
const ty={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join('dist',q.url.split('?')[0].replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{r.statusCode=e?404:200;r.setHeader('content-type',ty[f.split('.').pop()]||'application/octet-stream');r.end(d)})}).listen(0);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:412,height:860},deviceScaleFactor:2});await p.goto(`http://localhost:${s.address().port}/`);await p.waitForFunction(()=>window.permis,null,{timeout:40000});await p.waitForTimeout(1500);
const c=await p.context().newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:6});
console.log(await p.evaluate(async()=>{const L=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>L.push(Math.round(e.duration)))).observe({entryTypes:['longtask']});const att=ms=>new Promise(r=>setTimeout(r,ms)),R={};document.querySelector('[data-o=voiture]').click();await att(4000);
 for(const[n,f]of[['entrée 1',()=>permis.rouler()],['clignotant',()=>permis.V.cmd('cligno_g')],['sortie',()=>window.retour()],['entrée 2',()=>permis.rouler()],['sortie 2',()=>window.retour()]]){L.length=0;const t=performance.now();f();const d=Math.round(performance.now()-t);await att(4000);R[n]={appel:d,pireBlocage:Math.max(0,...L)}}return R}));
await b.close();s.close();
