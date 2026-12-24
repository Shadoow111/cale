// Essais de l'appli : node outils/essai.mjs sortie.jpg "etape;etape" ...  chaque argument = une page (code JS évalué, puis capture)
import {chromium} from 'playwright';import http from 'http';import fs from 'fs';import path from 'path';
const [,,pre,...E]=process.argv,[W,H]=(process.env.T||'412x860').split('x').map(Number);
const ty={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join('dist',decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,d)=>{r.statusCode=e?404:200;r.setHeader('content-type',ty[f.split('.').pop()]||'application/octet-stream');r.end(d)})}).listen(0);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:+(process.env.D||1.5),hasTouch:true});p.on('console',m=>{if(['error','log','warning'].includes(m.type())&&!/GPU stall|Failed to load/.test(m.text()))console.log(m.type(),m.text().slice(0,400))});p.on('response',r=>r.status()>=400&&!/favicon/.test(r.url())&&console.log(r.status(),r.url()));p.on('pageerror',e=>console.log('ERR',e.message,e.stack?.split('\n')[1]));
const t0=Date.now();await p.goto(`http://localhost:${s.address().port}/`);await p.waitForFunction(()=>window.permis,null,{timeout:40000});console.log('chargé en',Date.now()-t0,'ms');await p.waitForTimeout(900);
if(process.env.V)await p.evaluate(()=>{permis.D.opt.anim=false;permis.sc.calme=true;document.querySelector('[data-o=voiture]').click()});
let i=0;for(const e of E){const r=await p.evaluate(`(async()=>{const {sc,V,D,PIECES}=permis,$=s=>document.querySelector(s),att=ms=>new Promise(r=>setTimeout(r,ms));${e}})()`);if(r!==undefined)console.log(i,JSON.stringify(r));await p.waitForTimeout(+(process.env.A||1100));await p.screenshot({path:`${pre}${i++}.jpg`,type:'jpeg',quality:85})}
await b.close();s.close();
