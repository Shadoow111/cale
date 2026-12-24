// Rendu de contrôle : node outils/voir.mjs fichier.glb sortie.png "x,y,z>x,y,z,fov" ...   (repère Blender)
import {chromium} from 'playwright';
import fs from 'fs'; import path from 'path'; import http from 'http'; import {buildSync} from 'esbuild';
const [,,glb,out,...vues]=process.argv; const R=process.cwd();
if(!fs.existsSync('essais/voir.js')||fs.statSync('outils/voir_page.js').mtimeMs>fs.statSync('essais/voir.js').mtimeMs) buildSync({entryPoints:['outils/voir_page.js'],bundle:true,outfile:'essais/voir.js',format:'iife'});
const srv=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0])); if(q.url=='/'){r.setHeader('content-type','text/html');return r.end('<body style="margin:0"><script src="/essais/voir.js"></script>')} fs.readFile(f,(e,d)=>{r.statusCode=e?404:200;r.end(d)})}).listen(0);
const port=srv.address().port;
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist']});
const n=vues.length,c=n>1?2:1,l=Math.ceil(n/c),W=n>1?1900:1500,H=Math.round(W/c*.62)*l;
const p=await b.newPage({viewport:{width:W,height:H}}); p.on('console',m=>{if(m.type()=='error'||m.type()=='log')console.log(m.text())}); p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(`http://localhost:${port}/`); await p.evaluate(([g,v,c,l])=>window.voir(g,v,c,l),['/'+glb,vues,c,l]);
await p.screenshot({path:out,type:out.endsWith('jpg')?'jpeg':'png'}); await b.close(); srv.close();
