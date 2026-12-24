// Vérifie que chaque cible des séries est visible et atteignable au doigt. node outils/touche.mjs part total
import {execFileSync} from 'child_process';
const [,,k,n]=process.argv;
const code=`const m=new Map();for(const s of permis.SERIES){const c=s.c[0];if(!m.has(c))m.set(c,s)}const L=[...m].filter((_,i)=>i%${n}==${k}),R=[];
for(const[c,s]of L){V.reset();if(c.startsWith('v:')){V.e.contact=1;V.e.test=true}sc.focus(c.startsWith('v:')?'bloc_combine':c);for(let i=0;i<26;i++){sc.reveil(500);await att(70)}
 const p=sc.pointDe(c);if(!p){R.push([c,'sans point']);continue}const e=sc.ecran(p),b=sc.cv.getBoundingClientRect();if(!e.d||e.x<0||e.y<0||e.x>b.width||e.y>b.height){R.push([c,'hors écran',e.x|0,e.y|0]);continue}
 const q=sc.candidats(e.x+b.left,e.y+b.top),N=q.map(x=>x.n);let ok;if(c.startsWith('v:')){let vu=null;const o=sc.surTouche;sc.surTouche=(a,l,z)=>vu=z&&z.voyant;sc.touche({clientX:e.x+b.left,clientY:e.y+b.top});sc.surTouche=o;ok='v:'+vu==c||(c=='v:frein'&&vu=='frein_p');if(!ok)N.push('vu:'+vu)}else ok=s.c.some(x=>N.includes(x)||(/isofix/.test(x)&&N.includes('isofix_0'))||(/gicleur/.test(x)&&N.includes('gicleur_g'))||(/acces/.test(x)&&N.includes('acces_ampoule_av_d')));if(!ok)R.push([c,[...new Set(N)].join(),(sc.tir(e.x/b.width*2-1,1-e.y/b.height*2)||{object:{material:{}}}).object.material.name])}
return {testees:L.length,echecs:R}`;
process.stdout.write(execFileSync('node',['outils/essai.mjs','essais/t'+k+'_',code],{env:{...process.env,V:'1',D:'.6',A:'50'}}));
