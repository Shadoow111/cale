// Chaque appui sur une pédale doit agir ou dire pourquoi il n'agit pas. node outils/clarte.mjs [manuelle|auto]
process.argv[3]='rien';import {chromium} from 'playwright'; import http from 'http'; import fs from 'fs';
const T={html:'text/html',js:'text/javascript',css:'text/css',svg:'image/svg+xml',glb:'model/gltf-binary',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{const f='dist'+decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html');fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(d)})}).listen(0);
const nav=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist']}),auto=process.argv[2]=='auto';
const ctx=await nav.newContext({viewport:{width:360,height:740},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await ctx.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.permis?.sc?.v,null,{timeout:60000});const c=await ctx.newCDPSession(p),att=n=>p.waitForTimeout(n);
await p.evaluate(a=>{permis.D.opt.auto=a;permis.rouler()},auto);await att(2000);let rate=0,n=0;
const lit=()=>p.evaluate(()=>{const e=permis.V.e,t=s=>document.querySelector(s).textContent;return{dit:t('.dit'),etat:t('.etat b'),acc:t('.ped.accel small'),v:e.vitesse,frein:+e.frein,vide:document.querySelector('.ped.accel').classList.contains('vide')}});
const appui=async(k,h,d,fin)=>{const r=await p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.x+r.width/2,r.y,r.height]},`[data-p=${k}]`),q={x:r[0],y:r[1]+r[2]*h,id:1};await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[q]});await att(d);await p.evaluate(()=>new Promise(f=>{let n=0;const g=()=>++n>12?f():requestAnimationFrame(g);g()}));const l=await lit();if(fin)await p.screenshot({path:`essais/clarte_${auto?'a':'m'}_${fin}.jpg`,type:'jpeg'});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[q]});await att(300);return l};
const voit=(nom,ok,l)=>{n++;if(!ok)rate++;console.log(ok?'ok  ':'RATÉ',nom.padEnd(44),l.etat,'|',l.dit)};
const met=o=>p.evaluate(o=>{const e=permis.V.e;Object.assign(e,o);if('v'in o)e.vitesse=Math.abs(o.v)*3.6},o),place=()=>p.evaluate(()=>{const P=permis.sc.piste,q=P.at(420,1.75),k=P.at(421,1.75);Object.assign(permis.V.e.pose,{x:q.x,z:q.z,h:Math.atan2(q.x-k.x,q.z-k.z)});permis.V.e.volantA=0});
let l=await appui('accel',.5,350,'eteint');voit('moteur éteint',/Moteur éteint/.test(l.dit)&&l.vide,l);
await met({contact:2,tContact:-9,regime:850});l=await appui('accel',.5,350);voit('ceinture ouverte ou point mort',l.vide&&/ceinture|Point mort|sur P/.test(l.dit),l);
await met({ceinture:true,freinPark:false});l=await appui('accel',.5,350,'mort');voit('point mort ou P',l.vide&&/Point mort|sur P/.test(l.dit),l);
await place();if(auto){await met({rapportAuto:'D'})}else{await appui('embrayage',.6,120);await met({rapport:1})}
l=await appui('accel',.06,3200,'part');voit('appui tout en haut : la voiture part',l.v>5&&!l.vide,l);
await place();await met(auto?{v:14}:{rapport:3,v:14,regime:2300,embrayage:0});l=await appui('accel',.3,500,'roule');voit('en roulant : accélère',/accélères/.test(l.etat),l);
await place();await met({v:14});l=await appui('frein',.06,500,'freine');voit('frein effleuré : ralentit',/freines/.test(l.etat)&&l.v<14*3.6-1.5,l);
await place();await met({v:14});l=await appui('frein',.75,3000);voit('frein tenu : arrêt',l.v<.5&&/arrêt|éteint/i.test(l.etat),l);
await met(auto?{v:15,aide:'limiteur',consigne:50,aideActive:true}:{contact:2,tContact:-9,rapport:3,embrayage:0,regime:2500,v:14.2,aide:'limiteur',consigne:50,aideActive:true});await place();l=await appui('accel',.5,500);voit('limiteur atteint',/Limiteur/.test(l.dit),l);
if(!auto){await place();await met({aide:'off',aideActive:false,rapport:5,v:7,regime:900,contact:2,tContact:-9});l=await appui('accel',.5,300);voit('rapport trop haut',/trop haute/.test(l.dit),l)}
const deb=await p.evaluate(()=>[...document.querySelectorAll('.etat>*,.ped b,.boite button,.cde button')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+2&&e.matches('.etat *')}).map(e=>e.textContent));voit('rien ne déborde '+deb.join(),!deb.length,l);
console.log(rate?rate+' raté(s) sur '+n:'tout est bon',err.join(' '));await nav.close();srv.close();process.exit(rate||err.length?1:0);
