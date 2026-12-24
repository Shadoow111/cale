// Symboles normalisés, dessinés dans une case 100 x 100. s : tracés, f : aplats, t : textes [texte,x,y,taille]
const phare='M56 24C80 24 88 38 88 50S80 76 56 76C46 66 46 34 56 24Z';
const phareG='M44 24C20 24 12 38 12 50S20 76 44 76C54 66 54 34 44 24Z';
const rai=(n,x0,x1,d)=>Array.from({length:n},(_,i)=>{const y=30+i*40/(n-1);return `M${x0} ${y}L${x1} ${y+d}`}).join('');
const pb='M10 34C32 20 68 20 90 34L80 72C62 62 38 62 20 72Z', lun='M14 26H86L80 72H20Z';
const onde=(x,y)=>`M${x} ${y}c-7-7 7-11 0-18s7-11 0-18`;
const voiture='M14 58L24 40H44L52 30H72L84 42L92 46V58H84M70 58H38M24 58H14M24 58a7 7 0 1 0 14 0a7 7 0 1 0-14 0M70 58a7 7 0 1 0 14 0a7 7 0 1 0-14 0';
const siege='M58 16a7 7 0 1 0 .1 0M54 30L48 58H26V66H54L62 34';
const ven=(cx,cy,r)=>[0,1,2].map(i=>{const a=i*2.094-1.57,p=(t,q)=>`${(cx+Math.cos(a+t)*q*r).toFixed(1)} ${(cy+Math.sin(a+t)*q*r).toFixed(1)}`;return `M${p(0,.18)}C${p(-.5,.7)} ${p(-.3,1.1)} ${p(.15,1)}S${p(.9,.6)} ${p(.5,.2)}Z`}).join('');
export const SYM={
 // --- témoins
 croisement:{s:phare+rai(5,40,12,10),}, route:{s:phare+rai(5,40,10,0)}, position:{s:'M44 34C30 34 24 42 24 50S30 66 44 66C49 59 49 41 44 34ZM56 34C70 34 76 42 76 50S70 66 56 66C51 59 51 41 56 34ZM18 36L6 30M16 50H4M18 64L6 70M82 36L94 30M84 50H96M82 64L94 70'},
 brouillard_ar:{s:phareG.replace(/^/,'')+'M60 32H92M60 44H92M60 56H92M60 68H92M76 22c-7 9 7 14 0 24s7 14 0 32'}, brouillard_av:{s:phare+rai(4,40,10,12)+'M25 26c-7 9 7 14 0 24s7 14 0 34'},
 cligno_g:{f:'M8 50L48 16V36H92V64H48V84Z'}, cligno_d:{f:'M92 50L52 16V36H8V64H52V84Z'},
 detresse:{s:'M50 14L90 82H10ZM50 38L70 71H30Z'}, 
 huile:{s:'M8 40L20 34L32 46H62L90 34L70 66H28V46M42 46V36M34 36H50',f:'M92 48c6 8 6 13 0 14s-6-6 0-14Z'}, batterie:{s:'M12 32H88V78H12ZM22 32V22H36V32M64 32V22H78V32M24 54H40M60 54H76M68 46V62'},
 temp_eau:{s:'M50 12V56M50 16H64M50 28H64M50 40H64M10 78c8-8 14-8 22 0s14 8 20 0 14-8 20 0 12 8 18 0M12 60c6-6 12-6 18 0M70 60c6 6 12 6 18 0',f:'M50 54a9 9 0 1 0 .1 0Z'},
 frein:{s:'M50 22a28 28 0 1 0 .1 0M20 22a40 40 0 0 0 0 56M80 22a40 40 0 0 1 0 56',t:[['!',50,66,46]]}, frein_p:{s:'M50 22a28 28 0 1 0 .1 0M20 22a40 40 0 0 0 0 56M80 22a40 40 0 0 1 0 56',t:[['P',50,64,40]]}, abs:{s:'M50 22a28 28 0 1 0 .1 0M20 22a40 40 0 0 0 0 56M80 22a40 40 0 0 1 0 56',t:[['ABS',50,59,24]]},
 autohold:{s:'M50 22a28 28 0 1 0 .1 0M20 22a40 40 0 0 0 0 56M80 22a40 40 0 0 1 0 56',t:[['A',50,64,40]]},
 ceinture:{s:'M50 12a9 9 0 1 0 .1 0M30 84C28 52 34 38 50 38S72 52 70 84M34 46L70 80M68 44L30 82'}, porte:{s:'M36 14H64L70 34V66L64 88H36L30 66V34ZM34 40H66M34 64H66M30 38L10 26M30 62L12 72M70 38L90 26M70 62L88 72'},
 pneu:{s:'M30 20C12 40 14 62 26 78H74C86 62 88 40 70 20M26 78V88M38 78V88M50 78V88M62 78V88M74 78V88',t:[['!',50,64,44]]}, moteur:{s:'M26 38H36V28H60V38H70L78 46H88V72H78L70 80H36L26 70ZM26 54H12M12 42V66M40 20H56M48 20V28'},
 airbag:{s:'M34 14a8 8 0 1 0 .1 0M30 34L26 66H56L64 88M26 66V84M66 34a15 15 0 1 0 .1 0'}, stop:{t:[['STOP',50,61,32]],s:'M8 30H92V70H8Z'}, service:{s:'M60 16a20 20 0 0 0-22 27L14 68L30 84L55 60a20 20 0 0 0 27-22L68 50L52 46L48 30Z'},
 carburant:{s:'M18 88V16H54V88M12 88H60M26 26H46V46H26ZM54 52H64V74a6 6 0 0 0 12 0V38L64 26'}, esp:{s:'M22 58L28 34H72L78 58V68H22ZM30 68V76M70 68V76M34 82c-8 4 4 8-4 12M66 82c-8 4 4 8-4 12M34 58H42M58 58H66'},
 direction:{s:'M40 18a28 28 0 1 0 .1 0M40 46L14 40M40 46L66 40M40 46V74',t:[['!',86,70,50]]}, porte_ar:{s:voiture}, limiteur:{s:'M22 74a34 34 0 1 1 56 0M50 54L68 34',t:[['LIM',50,88,20]]}, regulateur:{s:'M18 74a38 38 0 1 1 64 0M50 56L34 34M8 34L22 40'},
 // --- commandes
 temp:{f:'M14 38H44L29 60Z',f2:'M56 60H86L71 38Z',c:'#4aa3ff',c2:'#ff4a3d'}, ventil:{f:ven(38,50,30)+'M84 24H92V76H84Z'}, voir_clair:{s:pb+onde(36,60)+onde(50,58)+onde(64,60),t:[['MAX',50,94,22]]}, degivrage_ar:{s:lun+onde(36,66)+onde(50,66)+onde(64,66)},
 auto_clim:{t:[['AUTO',50,60,34]]}, recyclage:{s:voiture+'M70 38H56a8 8 0 0 0 0 14M62 32L54 38L62 44'}, ac_max:{t:[['A/C',50,48,36],['MAX',50,78,24]]}, repartition:{s:siege+'M12 26H34M28 20L36 26L28 32M8 84H34M28 78L36 84L28 90',}, off_clim:{t:[['OFF',50,62,38]]},
 verrou:{s:'M34 46V32a16 16 0 0 1 32 0V46',f:'M26 46H74V84H26Z'}, start:{t:[['START',50,46,25],['STOP',50,72,25]],s:'M34 20H66'}, mysafety:{s:'M20 56L28 34H72L80 56V70H20ZM30 70V78M70 70V78M34 58H42M58 58H66M50 8a14 14 0 0 1 24 8'}, rheostat:{s:'M50 34a16 16 0 1 0 .1 0M50 24V14M50 86V76M24 50H14M86 50H76M32 32L24 24M68 32L76 24M32 68L24 76M68 68L76 76'},
 hauteur_feux:{s:'M58 24C82 24 90 38 90 50S82 76 58 76C48 66 48 34 58 24ZM42 34L22 40M42 50L22 56M42 66L22 72M4 40L10 32L16 40M4 60L10 68L16 60'}, capot:{s:'M8 66V54L30 48L52 46L62 34H82L92 48V66H82M70 66H34M22 66H8M22 66a6 6 0 1 0 12 0a6 6 0 1 0-12 0M70 66a6 6 0 1 0 12 0a6 6 0 1 0-12 0M50 42L22 18'},
 usb:{s:'M12 34H28Q34 34 34 50T28 66H12Q6 66 6 50T12 34M72 34H88Q94 34 94 50T88 66H72Q66 66 66 50T72 34M42 50H58M54 44L60 50L54 56'}, induction:{s:'M34 18H66V82H34ZM46 74H54M24 34a24 24 0 0 0 0 32M76 34a24 24 0 0 1 0 32M52 34L44 50H56L48 64'},
 grille6:{s:'M22 34V66M42 34V66M62 34V66M22 50H82M82 34V66M22 50H8V34',t:[['R',8,28,17],['1',22,28,17],['3',42,28,17],['5',62,28,17],['2',22,84,17],['4',42,84,17],['6',62,84,17]],fix:1},
 bague_feux:{sub:[['croisement',50,17,30],['position',50,84,30]],t:[['AUTO',50,58,22]]}, brouillard_ar_cmd:{ref:'brouillard_ar'}, mauvais_temps:{ref:'brouillard_av'}, fleches:{f:'M4 50L26 30V42H44V58H26V70ZM96 50L74 30V42H56V58H74V70Z'},
 essuie:{s:pb+'M50 66L30 30M50 66a5 5 0 1 0 .1 0'}, essuie_ar:{s:lun+'M50 72L32 36M50 72a5 5 0 1 0 .1 0'}, lave:{s:pb+'M50 60V46M50 40c-10-14-20-14-24-6M50 40c10-14 20-14 24-6'}, bague_essuie_ar:{sub:[['essuie_ar',50,16,28]],s:'M36 68H42M47 68H53M58 68H64M36 86H64',t:[['0',50,52,22]]},
 essuie_pos:{s:'M38 69H62M38 83H62M38 91H62',t:[['x1',50,18,18],['0',50,36,18],['AUTO',50,54,17]]}, satellite:{sub:[['haut',26,24,26],['bas',26,72,26]],t:[['SRC',70,36,20],['VOL',70,66,20]]}, prnd:{t:[['P ‹',62,20,22],['R',38,42,22],['N',38,64,22],['D/M',44,88,22]]}, airbag_txt:{t:[['AIRBAG',50,58,24]]},
 set_plus:{t:[['SET / +',50,60,26]]}, set_moins:{t:[['SET / −',50,60,26]]}, panneau_v:{s:'M30 18H70M30 82H70M18 30V70M82 30V70M34 34H66V66H34Z'}, adas:{s:'M20 84L40 30M80 84L60 30M38 60H62V74H38ZM42 60L46 48H54L58 60'}, res:{t:[['RES',50,60,30]]}, zero:{t:[['0',50,64,44]]},
 tel:{f:'M22 14C10 22 12 46 32 66S78 90 86 78L70 62L58 68C48 64 38 54 34 44L40 32L30 14Z'}, micro:{s:'M40 14H60V52H40ZM28 44a22 22 0 0 0 44 0M50 66V84M36 84H64'}, ok:{t:[['OK',50,62,40]]}, etoile:{s:'M50 14L61 39L88 41L67 58L74 85L50 70L26 85L33 58L12 41L39 39Z'}, source:{s:'M14 34H66V80H14ZM30 34V20H84V62H66'}, haut:{s:'M24 62L50 34L76 62'}, bas:{s:'M24 38L50 66L76 38'},
 multisense:{t:[['MULTI',50,47,25],['SENSE',50,73,25]]}, isofix:{s:'M54 16a8 8 0 1 0 .1 0M50 32L44 58H72M44 58L38 70H76V84M14 30V84H38M14 58H30'}, vitre:{s:'M12 70V84H88V44H78M12 70L40 20H78V70ZM52 34V56M44 48L52 58L60 48'}, vitre_ar:{s:'M22 20H64L88 70V84H12V44H22ZM22 70H88M44 34V56M36 48L44 58L52 48'}, vitre_verrou:{sub:[['vitre',30,50,54],['verrou',76,52,42]]},
 fleches4:{f:'M50 10L60 24H40ZM50 90L60 76H40ZM10 50L24 40V60ZM90 50L76 40V60Z'}, retro_g:{s:'M20 30H70Q82 30 82 44V56Q82 66 70 66H36Q20 66 20 48ZM60 66V80H76'}, retro_d:{s:'M80 30H30Q18 30 18 44V56Q18 66 30 66H64Q80 66 80 48ZM40 66V80H24'}, retro_pli:{s:'M24 22H56Q66 22 66 34V46Q66 54 56 54H34Q24 54 24 40ZM76 40C86 60 72 78 48 78M56 68L46 78L58 86'},
 croix:{f:'M38 14H62V38H86V62H62V86H38V62H14V38H38Z',c:'#fff'}, sos:{t:[['SOS',50,62,42]]}, frein_liq:{ref:'frein'}, temp_eau_bouchon:{ref:'temp_eau'}, lave_glace:{ref:'lave'}, danger_elec:{s:'M50 14L90 82H10Z',f:'M54 32L40 56H50L46 74L62 48H51Z'}, reglage_volant:{s:'M50 12a38 38 0 1 0 .1 0M50 50L16 42M50 50L84 42M50 50V88'},
 alerte:{f:'M50 8Q54 8 57 13L94 80Q98 90 88 90H12Q2 90 6 80L43 13Q46 8 50 8ZM45 34L47 62H53L55 34ZM50 68a5 5 0 1 0 .1 0Z'},
 esp_off:{s:'M30 38L34 18H66L70 38V48H30ZM36 56c-12 8 12 10-4 20M64 56c-12 8 12 10-4 20',t:[['OFF',50,98,26]]},
 collision:{s:'M6 32Q20 22 40 24Q54 30 54 46T44 74H6M6 44H34L40 34',f:'M58 50L74 38L72 48L94 40L80 52L96 60L76 60L80 72Z'},
 freinage_off:{s:'M12 12V70M88 12V70M32 40L38 20H62L70 40V54H32ZM36 62V70M66 62V70',t:[['OFF',50,98,26]]},
 veille_off:{s:'M50 14a38 38 0 1 0 28 13M50 4L62 14L50 24',t:[['A',50,54,34],['OFF',50,76,24]]},
 attention:{s:'M4 50Q36 18 70 50Q36 82 4 50ZM37 40a10 10 0 1 0 .1 0',t:[['!',88,72,64]]},
 voie_off:{s:'M22 12L8 70M78 12L92 70M34 42L40 22H60L66 42V54H34Z',t:[['OFF',50,96,28]]},
 recul:{t:[['R',50,72,64]]}, eco:{t:[['ECO',50,62,38]]}
};
export function dessine(c,k,x,y,t,col='#fff',w=6){
 const d=SYM[k]; if(!d)return; if(d.ref)return dessine(c,d.ref,x,y,t,col,w);
 c.save(); c.translate(x-t/2,y-t/2); c.scale(t/100,t/100); c.lineWidth=w; c.lineJoin=c.lineCap='round'; c.strokeStyle=c.fillStyle=col;
 if(d.s)c.stroke(new Path2D(d.s)); if(d.f){c.fillStyle=d.c||col;c.fill(new Path2D(d.f))} if(d.f2){c.fillStyle=d.c2;c.fill(new Path2D(d.f2))} c.fillStyle=col;
 c.textAlign='center'; for(const [s,a,b,z] of d.t||[]){c.font=`700 ${z}px "Overpass Variable",sans-serif`;c.fillText(s,a,b)}
 c.restore(); for(const [q,a,b,z] of d.sub||[]) dessine(c,q,x+(a-50)*t/100,y+(b-50)*t/100,z*t/100,col,w*1.3);
}
export function svg(k,col='currentColor',w=6){ const d=SYM[k]; if(!d)return''; if(d.ref)return svg(d.ref,col,w);
 return `<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d.s?`<path d="${d.s}"/>`:''}${d.f?`<path d="${d.f}" fill="${d.c||col}" stroke="none"/>`:''}${d.f2?`<path d="${d.f2}" fill="${d.c2}" stroke="none"/>`:''}${(d.t||[]).map(([s,a,b,z])=>`<text x="${a}" y="${b}" font-size="${z}" font-weight="700" text-anchor="middle" fill="${col}" stroke="none">${s}</text>`).join('')}</svg>`}
// Étiquettes et documents, dessinés pleine case
const plein={
 plaque(c,s){c.fillStyle='#f4f5f2';c.fillRect(0,0,s,s);c.fillStyle='#1846a3';c.fillRect(0,0,s*.085,s);c.fillRect(s*.915,0,s*.085,s);c.save();c.scale(1,4.7);c.fillStyle='#fff';c.textAlign='center';c.font=`700 ${s*.07}px Overpass Variable`;c.fillText('F',s*.043,s*.18);c.font=`700 ${s*.05}px Overpass Variable`;c.fillText('44',s*.957,s*.18);c.fillStyle='#111';c.font=`800 ${s*.15}px Overpass Variable`;c.fillText('CL-006-IO',s*.5,s*.162);c.restore()},
 pression(c,s){c.fillStyle='#f6f6f2';c.fillRect(0,0,s,s);c.fillStyle='#111';c.fillRect(0,0,s,s*.17);c.fillStyle='#fff';c.font=`700 ${s*.10}px Overpass Variable`;c.textAlign='center';c.fillText('PNEUS · bar',s/2,s*.12);c.fillStyle='#111';c.font=`600 ${s*.085}px Overpass Variable`;[['205/45 R18',.28],['','.'],['AV','2.4'],['AR','2.2'],['AR chargé','2.6'],['Secours','4.2']].forEach(([a,b],i)=>{if(i==0){c.fillText(a,s/2,s*.28);return}if(i==1)return;const y=s*(.30+i*.125);c.textAlign='left';c.fillText(a,s*.08,y);c.textAlign='right';c.fillText(b,s*.92,y);c.fillRect(s*.06,y+s*.025,s*.88,1)})},
 carte_grise(c,s){c.fillStyle='#dfe6dc';c.fillRect(0,0,s,s);c.fillStyle='#8fa7b8';c.fillRect(0,0,s,s*.2);titre(c,s,'CERTIFICAT','D’IMMATRICULATION','#1d2c38');lignes(c,s,['A   CL-006-IO','D.1 RENAULT','D.3 CLIO','E   VF1RJL00000000000','B   12/01/2026'])},
 assurance(c,s){c.fillStyle='#eef4ea';c.fillRect(0,0,s,s);c.fillStyle='#2f8f55';c.fillRect(0,0,s,s*.2);titre(c,s,'ATTESTATION','D’ASSURANCE','#fff');lignes(c,s,['Véhicule : CL-006-IO','Contrat n° 0000000','Valable jusqu’au','31/12/2026'])},
 constat(c,s){c.fillStyle='#f3efe2';c.fillRect(0,0,s,s);c.fillStyle='#3b6fb6';c.fillRect(0,s*.2,s*.5,s*.8);c.fillStyle='#e8c23a';c.fillRect(s*.5,s*.2,s*.5,s*.8);titre(c,s,'CONSTAT','AMIABLE','#222');c.fillStyle='#fff';c.font=`800 ${s*.3}px Overpass Variable`;c.textAlign='center';c.fillText('A',s*.25,s*.7);c.fillText('B',s*.75,s*.7)},
 airbag_cle(c,s){c.fillStyle='#0c0d0f';c.fillRect(0,0,s,s);c.fillStyle='#fff';c.textAlign='center';c.font=`700 ${s*.14}px Overpass Variable`;c.fillText('OFF',s*.2,s*.42);c.fillText('ON',s*.8,s*.42);c.font=`600 ${s*.10}px Overpass Variable`;c.fillText('PASSENGER',s*.5,s*.82);c.fillText('AIRBAG',s*.5,s*.93);dessine(c,'airbag',s*.24,s*.17,s*.22,'#ffb000',8);dessine(c,'airbag',s*.76,s*.17,s*.22,'#fff',8)},
 afficheur_airbag(c,s){c.fillStyle='#050506';c.fillRect(0,0,s,s);c.save();c.scale(1,4.8);const h=s/4.8;dessine(c,'ceinture',s*.12,h/2,h*.8,'#6b2622',9);c.fillStyle='#8a8f96';c.font=`700 ${h*.26}px Overpass Variable`;c.textAlign='center';c.fillText('PASSENGER',s*.42,h*.45);c.fillText('AIR BAG',s*.42,h*.75);dessine(c,'airbag',s*.74,h/2,h*.8,'#5b4a1c',9);dessine(c,'airbag',s*.9,h/2,h*.8,'#4a4d52',9);c.restore()},
 etiquette_airbag(c,s){c.fillStyle='#ffd800';c.fillRect(0,0,s*.3,s);c.fillStyle='#fff';c.fillRect(s*.3,0,s*.7,s);c.save();c.scale(1,2.3);const h=s/2.3;dessine(c,'detresse',s*.15,h/2,h*.6,'#111',8);dessine(c,'airbag',s*.5,h/2,h*.7,'#d11',7);dessine(c,'isofix',s*.8,h/2,h*.7,'#111',7);c.restore()},
 sp95(c,s){c.fillStyle='#1b1c1e';c.fillRect(0,0,s,s);c.strokeStyle='#fff';c.lineWidth=s*.04;c.beginPath();c.arc(s/2,s/2,s*.4,0,7);c.stroke();c.fillStyle='#fff';c.font=`800 ${s*.3}px Overpass Variable`;c.textAlign='center';c.fillText('E10',s/2,s*.6)},
 triangle_txt(c,s){c.fillStyle='#b3121d';c.fillRect(0,0,s,s);c.save();c.scale(1,3.5);dessine(c,'detresse',s*.15,s/7,s*.2,'#fff',7);c.fillStyle='#fff';c.font=`700 ${s*.12}px Overpass Variable`;c.textAlign='left';c.fillText('TRIANGLE',s*.32,s*.185);c.restore()},
 batterie_txt(c,s){c.fillStyle='#e9eaec';c.fillRect(0,0,s,s);c.save();c.scale(1,2);c.fillStyle='#111';c.font=`800 ${s*.13}px Overpass Variable`;c.textAlign='center';c.fillText('12 V  60 Ah',s/2,s*.2);dessine(c,'danger_elec',s*.25,s*.36,s*.18,'#c60',8);dessine(c,'batterie',s*.65,s*.36,s*.2,'#111',7);c.restore()},
 minmax(c,s){c.clearRect(0,0,s,s);c.fillStyle='#111';c.fillRect(s*.05,s*.2,s*.9,s*.03);c.fillRect(s*.05,s*.74,s*.9,s*.03);c.save();c.scale(1,.5);c.font=`800 ${s*.34}px Overpass Variable`;c.textAlign='center';c.fillText('MAXI',s*.5,s*.32);c.fillText('MINI',s*.5,s*1.82);c.restore()}
};
const titre=(c,s,a,b,col)=>{c.fillStyle=col;c.textAlign='center';c.font=`800 ${s*.085}px Overpass Variable`;c.fillText(a,s/2,s*.09);c.fillText(b,s/2,s*.175)};
const lignes=(c,s,L)=>{c.fillStyle='#223';c.textAlign='left';c.font=`600 ${s*.075}px Overpass Variable`;L.forEach((t,i)=>c.fillText(t,s*.07,s*(.32+i*.13)))};
const ROUGE={detresse:'#ff4030'};
export function atlas(icones,cases,taille=2048){
 const c=document.createElement('canvas');c.width=c.height=taille;const x=c.getContext('2d',{willReadFrequently:true}),s=taille/cases;
 icones.forEach((k,i)=>{x.save();x.beginPath();x.translate(i%cases*s,Math.floor(i/cases)*s);x.rect(0,0,s,s);x.clip();
  if(plein[k])plein[k](x,s); else dessine(x,k,s/2,s/2,s*.94,ROUGE[k]||'#eef1f4',k=='grille6'?4:6.5); x.restore()});
 return c;
}
