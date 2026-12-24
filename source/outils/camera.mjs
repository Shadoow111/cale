// Aucune vue rapprochée ne doit finir dans la matière : node outils/camera.mjs [part total]
import {execFileSync} from 'child_process';
const [,,k=0,n=1]=process.argv;
const code=`const L=Object.keys(PIECES).filter((_,i)=>i%${n}==${k}),R=[];sc.calme=true;D.opt.anim=false;
for(const c of L){V.reset();sc.va(PIECES[c].z in {int:1,pas:1,arr:1}?PIECES[c].z:'ext',true);permis.montrerPiece(c);for(let i=0;i<20;i++){sc.reveil(500);await att(60)}
 const p=sc.cam.position,m=sc.marge(p),q=sc.pointDe(c),e=q&&sc.ecran(q),cv=sc.cv;R.push([c,PIECES[c].z,+m.d.toFixed(3),m.dos,e&&e.d&&e.x>0&&e.x<cv.clientWidth&&e.y>0&&e.y<cv.clientHeight?1:0,V.n[c]?sc.vu(p,c,V.centre(c)):9,(()=>{if(!e)return 1;const r=cv.getBoundingClientRect(),o=document.elementFromPoint(r.left+e.x,r.top+e.y);return !o||o===cv||!!o.closest('.pt,#pts,.point,#points')?1:0})(),e?[Math.round(e.x),Math.round(e.y)]:0])}
return R`;
const o=execFileSync('node',['outils/essai.mjs','essais/cam'+k+'_',code],{env:{...process.env,V:'1',D:'.6',A:'50'},maxBuffer:1e8}).toString(),R=JSON.parse(o.slice(o.indexOf('0 [')+2).split('\n')[0]);
const F=R.filter(r=>r[2]<.045||r[3]>0||!r[4]||!r[5]||!r[6]);console.log(R.length+' pièces, '+F.length+' vues à revoir');F.forEach(r=>console.log(' ',r[0],r[1],'marge',r[2],'faces vues de dos',r[3],r[4]?'':'pièce hors écran',r[5]?'':'pièce cachée',r[6]?'':'sous l’interface',r[7]));process.exit(F.length?1:0);
