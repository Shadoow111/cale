// Schémas de carrefours vus du dessus. Description : x:toi=S>N,rouge=E>O,p=stop   ou  g:... pour un giratoire
const BRAS={S:[0,1],N:[0,-1],E:[1,0],O:[-1,0]};
export function schema(d){
 const[f,r]=d.split(':'),o=Object.fromEntries(r.split(',').map(x=>x.split('=')));let s='<rect width="300" height="300" fill="#4f7a43"/><path d="M110 0h80v300h-80zM0 110h300v80H0z" fill="#4a4d53"/>';
 const g=f=='g';
 if(g)s+='<circle cx="150" cy="150" r="88" fill="#4a4d53"/><circle cx="150" cy="150" r="34" fill="#4f7a43" stroke="#e9e9e4" stroke-width="3"/>';
 const L=g?46:104;s+=`<path d="M150 0V${L}M150 ${300-L}V300M0 150H${L}M${300-L} 150H300" stroke="#e9e9e4" stroke-width="3" stroke-dasharray="14 12"/>`;
 if(g||o.p=='cedez')s+=`<path d="M152 ${g?246:200}h36" stroke="#fff" stroke-width="6" stroke-dasharray="7 5"/>`;if(o.p=='stop')s+='<path d="M152 200h36" stroke="#fff" stroke-width="7"/>';
 if(o.p){const P={stop:'AB4',cedez:'AB3a',prio:'AB6'}[o.p];s+=`<image href="img/pan/${P}.svg" x="196" y="206" width="46" height="46"/>`}else if(g)s+='<image href="img/pan/AB3a.svg" x="198" y="244" width="42" height="46"/>';
 const place=(b,g_)=>{const[x,y]=BRAS[b];const k=112;return[150+x*k-y*-20*1*(1),150+y*k+x*-20]};
 const auto=(b,c,dest,toi)=>{const[x,y]=BRAS[b];let px=150+x*112+y*20,py=150+y*112-x*20,rot={S:0,N:180,E:-90,O:90}[b];
  if(g&&!toi){const A={O:[91,164,170],N:[136,91,80+90],E:[209,136,0],S:[164,209,0]}[b];px=A[0];py=A[1];rot={O:180,N:90+180-0,E:0,S:90}[b];if(b=='O')rot=170;if(b=='N')rot=-100}
  let fl='';if(dest){const[u,v]=BRAS[dest],ex=150+u*118-v*20,ey=150+v*118+u*20;const sx=px-x*26,sy=py-y*26;if(g&&toi){const R=62;const W={E:`A${R} ${R} 0 0 0 ${150+58} ${150+22}`,O:`A${R} ${R} 0 1 0 ${150-58} ${150-22}`,N:`A${R} ${R} 0 0 0 ${150+22} ${150-58}`}[dest];fl=`M${sx} ${sy}L172 208${W}L${ex} ${ey}`}else if(!g)fl=u*x+v*y==-1?`M${sx} ${sy}L${ex} ${ey}`:`M${sx} ${sy}L${150+y*20+0} ${150-x*20}Q${ex-u*118} ${ey-v*118} ${ex} ${ey}`;if(!g&&dest=='O'&&b=='S')fl=`M${sx} ${sy}V165Q170 130 135 130H${ex}`;if(fl)fl=`<path d="${fl}" fill="none" stroke="${c}" stroke-width="5" stroke-dasharray="9 7" marker-end="url(#f${c.slice(1)})"/><defs><marker id="f${c.slice(1)}" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4.2" markerHeight="4.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker></defs>`}
  return fl+`<g transform="translate(${px} ${py}) rotate(${rot})"><rect x="-12" y="-23" width="24" height="46" rx="7" fill="${c}" stroke="#0008"/><path d="M-9 -9h18l-2 9h-14zM-7 12h14l1.500 6h-17z" fill="#1a2430"/></g>`+(toi?`<text x="${px+(b=='S'?-84:0)}" y="${py+6}" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">MOI</text>`:'')};
 const C={toi:'#ffd400',rouge:'#e5323c',bleu:'#3f8cff'};for(const k in o){if(!C[k])continue;const[a,b]=o[k].split('>');s+=auto(a,C[k],b,k=='toi')}
 return`<svg viewBox="0 0 300 300" role="img" aria-label="Schéma de carrefour">${s}</svg>`}
