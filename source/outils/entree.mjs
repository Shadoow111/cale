// Avec les animations, en venant du dehors : la pièce visée doit être visible une fois la caméra posée et la porte refermée.
// node outils/entree.mjs [part total]
import {execFileSync} from 'child_process';
const [,,k=0,n=1]=process.argv;
const code=`const L=Object.keys(PIECES).filter(c=>PIECES[c].z in {int:1,pas:1,arr:1}&&/vitre|porte|retro_|joystick|verrou|gilet|securite|tirette|gants|airbag|siege|ceinture/.test(c)).filter((_,i)=>i%${n}==${k}),R=[];sc.calme=false;D.opt.anim=true;sc.eco=false;
for(const c of L){V.reset();sc.calme=true;sc.va('ext');sc.reveil(500);await att(350);sc.calme=false;permis.montrerPiece(c);const t=Date.now();while(Date.now()-t<3300){sc.reveil(500);await att(60)}
 const p=sc.cam.position,q=sc.pointDe(c),e=q&&sc.ecran(q),r=sc.cv.getBoundingClientRect(),o=e&&document.elementFromPoint(r.left+e.x,r.top+e.y);R.push([c,sc.traj?'encore en route':'',V.n[c]?sc.vu(p,c,V.centre(c)):9,e&&e.d&&(o===sc.cv||o&&o.closest('.pt'))?1:0,V.ouverts.porte_av_d||V.ouverts.porte_av_g?1:0])}return R`;
const o=execFileSync('node',['outils/essai.mjs','essais/en'+k+'_',code],{env:{...process.env,V:'1',D:'.5',A:'50'},maxBuffer:1e8}).toString(),R=JSON.parse(o.slice(o.indexOf('0 [')+2).split('\n')[0]),F=R.filter(r=>r[1]||!r[2]||!r[3]);
console.log(R.length+' entrées, '+F.length+' ratées');F.forEach(r=>console.log(' ',r.join(' | ')));process.exit(F.length?1:0);
