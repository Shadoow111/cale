// Démarrage avec de vrais touchers à deux doigts, comme sur le téléphone. node outils/doigts.mjs manuelle|auto un|deux|suit
import {chromium} from 'playwright'; import http from 'http'; import fs from 'fs';
const T={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',glb:'model/gltf-binary',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const f=(process.env.DIST||'dist')+decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html');fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(d)})}).listen(0);
const nav=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist']});
const ctx=await nav.newContext({viewport:{width:412,height:800},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await ctx.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.permis&&window.permis.sc?.v,null,{timeout:60000}).catch(()=>{});
const auto=process.argv[2]=='auto',c=await ctx.newCDPSession(p),att=n=>p.waitForTimeout(n);
await p.evaluate(a=>{document.querySelector('.x,.fermer')?.click();permis.D&&(permis.D.opt.auto=a);permis.rouler()},auto);await att(2500);
if(process.env.LOG){p.on('console',m=>console.log('   ',m.text()));await p.evaluate(()=>{for(const t of['pointerdown','pointerup','pointercancel','click','touchend','touchstart'])document.addEventListener(t,e=>console.log(t,e.pointerId??e.changedTouches?.length,e.target.closest('[data-b],[data-p],[data-r]')?.outerHTML.slice(0,40)),true)})}
const ou=s=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height*.5,h:r.height,t:r.top}},s),pts=new Map();
const env=(type)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:[...pts].map(([id,q])=>({x:q.x,y:q.y,id}))});
const bas=async(id,q)=>{pts.set(id,q);await env('touchStart')},haut=async id=>{const q=pts.get(id);pts.delete(id);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[{x:q.x,y:q.y,id}]})},va=async(id,q)=>{pts.set(id,q);await env('touchMove')};
const tape=async(s,id=2,d=70)=>{await bas(id,await ou(s));await att(d);await haut(id);await att(250)};
const etat=async n=>console.log(n.padEnd(34),await p.evaluate(()=>{const e=permis.V.e;return JSON.stringify({contact:e.contact,emb:+(+e.embrayage).toFixed(2),frein:+(+e.frein).toFixed(2),rapport:e.auto?e.rapportAuto:e.rapport,km:+e.vitesse.toFixed(1),dit:document.querySelector('.dit').textContent})}));
export {tape,bas,haut,va,ou,att,etat,p,auto};
const fin=async ok=>{await p.screenshot({path:'essais/doigts.png'});console.log(ok?'ok   la voiture roule':'RATÉ la voiture ne roule pas',err.join(' '));await nav.close();srv.close();process.exit(ok?0:1)};
const PE=auto?'[data-p=frein]':'[data-p=embrayage]',R=auto?'[data-a=D]':'[data-r="1"]',m=process.argv[3]||'un',e=await ou(PE);
if(m=='suit'){let der='';for(let i=0;i<40;i++){const c=await p.evaluate(()=>{const b=document.querySelector('.ici');return permis.V.e.vitesse>4?'fin':b?(b.dataset.p?`[data-p=${b.dataset.p}]`:b.dataset.b?`[data-b=${b.dataset.b}]`:b.dataset.o?`[data-o=${b.dataset.o}]`:b.dataset.a?`[data-a=${b.dataset.a}]`:`[data-r="${b.dataset.r}"]`):''});if(c=='fin')break;if(c!=der)console.log('   touche',c||'rien');der=c;if(!c){await att(200);continue}await tape(c,1,/accel/.test(c)?900:/=cg|=g/.test(c)?420:110)}}
else{await tape('[data-b=cein]');await etat('ceinture');
if(m=='un')await tape(PE,1,150);else{await bas(1,{x:e.x,y:e.t+e.h*.8});await att(300)}
await tape('[data-b=start]');await att(700);await etat('START');await tape(R);await etat('rapport');
if(m=='deux'){await bas(3,await ou('[data-p=accel]'));if(auto)await haut(1);else{for(let i=1;i<=14;i++){await va(1,{x:e.x,y:e.t+e.h*.8-i*e.h*.06});await att(130)}await haut(1)}}
else{if(!auto)await tape(PE,1,110);await bas(3,await ou('[data-p=accel]'))}
await att(4500)}
await etat('à la fin');await fin(await p.evaluate(()=>permis.V.e.vitesse>4));
