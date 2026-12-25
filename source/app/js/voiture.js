// La voiture : chargement, état, commandes, animations
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {matieres,PEINTURES} from './matieres.js';
import {atlas} from './symboles.js'; import {plaque,cadrer} from './plaque.js';
import {combine,central,ZONES} from './ecrans.js';
import {Miroirs} from './miroirs.js';
import {Lots} from './lots.js'; import {computeBoundsTree,acceleratedRaycast} from 'three-mesh-bvh';
import {son} from './sons.js'; import {simule,cligno,allume} from './simu.js';

const X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1),q=new T.Quaternion();
export const ETAT0=()=>({contact:0,tContact:-9,mode:'eco',vitesse:0,regime:0,rapport:0,rapportAuto:'P',auto:false,feux:'auto',feuxOn:false,position:false,route:false,appel:-9,brouillardAr:false,mauvais:false,
 cligno:0,detresse:false,essuie:0,essuieAr:0,lave:-9,laveAr:-9,essuieArAuto:true,porteOuverte:false,reveil:true,ceinture:false,ceinturePass:false,freinPark:true,hold:false,verrou:false,aide:'off',aideActive:false,consigne:0,carburant:.62,km:4837,tExt:12,
 volume:8,page:'accueil',temp:21,vent:2,ac:true,autoClim:true,recyclage:false,acMax:false,degivreAr:false,voirClair:false,repartition:0,hauteur:0,rheostat:3,nuit:false,embrayage:false,frein:false,accel:false,airbagPass:true,avaries:{},message:null,liseuseG:false,liseuseD:false,volantA:0,v:0,tCligno:0,finCligno:0,levG:0,levD:0,tireG:0,tireD:0,essuieUn:-9,piste:false,plan:null,pose:{x:0,z:0,h:0},limite:0,trajet:0,conso:0,eau:.18,conseil:0,tenu:false,tientVolant:false});

// ce qui change sans modifier l'affichage, et le pas en dessous duquel l'écran ne bouge pas
const MUET={plan:1,v:1,volantA:1,tientVolant:1,levG:1,levD:1,tireG:1,tireD:1,accel:1,embrayage:1,essuieUn:1},PAS_S={regime:50,vitesse:.5,km:.1,trajet:.1,carburant:.002,conso:.1,eau:.06,accL:.4};
export class Voiture{
 constructor(ren,scene){this.ren=ren;this.scene=scene;this.e=ETAT0();this.e.cmd=n=>this.cmd(n);this.n={};this.anim={};this.t=0;this.ouverts={}}
 async charge(url,icones,qualite,prog){
  const g=await new GLTFLoader().loadAsync(url,prog); const R=this.racine=g.scene;
  const at=new T.CanvasTexture(atlas(icones.icones,icones.cases,qualite>1?3072:2048));at.colorSpace=T.SRGBColorSpace;at.flipY=false;at.anisotropy=8;
  const M=this.M=matieres(this.ren,at,qualite); const manque=new Set();
  this.cv=[1024,1024].map((w,i)=>{const c=document.createElement('canvas');c.width=w;c.height=i?611:490;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.flipY=false;t.anisotropy=8;return{c,x:c.getContext('2d'),t}});
  M.ecran_combine=new T.MeshBasicMaterial({map:this.cv[0].t,toneMapped:false});M.ecran_central=new T.MeshBasicMaterial({map:this.cv[1].t,toneMapped:false});
  const mir=[];
  R.traverse(o=>{ if(o.name)this.n[o.name]=o;
   if(o.isMesh){const k=o.material.name;if(k=='miroir')mir.push(o);else if(M[k])o.material=M[k];else manque.add(k);
    const v=/vitre|glace_|icones|bocal/.test(k);o.castShadow=!v;o.receiveShadow=!v&&!/^(ecran|peinture)/.test(k);if(/glace_/.test(k))o.renderOrder=2;if(/vitre/.test(k))o.renderOrder=3;
    if(k=='icones'){if(/^plaque_/.test(o.parent.name)){cadrer(o.geometry);o.material=this.plq||(this.plq=plaque());return}const p=/trappe/.test(o.parent.name);if(p)o.material=this.icExt||(this.icExt=Object.assign(M.icones.clone(),{emissiveIntensity:0}))}}
  }); if(manque.size)console.log('matières manquantes',[...manque].join());
  // géométries indexées en flottants 16 bits : inutile ici, on borne seulement le recalcul des matrices
  for(const k in this.n){const o=this.n[k];o.userData.p0=o.position.clone();o.userData.q0=o.quaternion.clone()}
  this.miroirs=new Miroirs(this.ren,this.scene,mir);
  // phares réels (nuit)
  this.spots=[-1,1].map(s=>{const l=new T.SpotLight(0xf2f6ff,0,60,.42,.55,1.2);l.position.set(.62*s,.70,-1.95);l.target.position.set(.55*s,-.1,-14);l.layers.enable(2);this.scene.add(l,l.target);return l});
  this.plaf=new T.PointLight(0xfff0d0,0,2.2,1.6);this.plaf.position.set(0,1.25,-.12);this.plaf.layers.enable(2);this.scene.add(this.plaf);
  this.scene.add(R);this.boites={};this.applique(0);
  // index spatial par pièce : toucher et points masqués presque gratuits
  R.traverse(o=>{if(o.isMesh){if(!o.geometry.boundsTree){o.geometry.index=o.geometry.index.clone();computeBoundsTree.call(o.geometry)}o.raycast=acceleratedRaycast}});
  this.lots=new Lots(this.scene,R);return this}
 // vérins du hayon et cordons de la plage : tendus entre leurs deux attaches
 liens(){const H=this.n.hayon,I=this.n.tablette;if(!H||!this.n.verin_tige_g)return;const s=this.anim.hay+9*(this.anim.tab||0);if(s===this.sLien)return;this.sLien=s;H.updateWorldMatrix(true,false);I.updateWorldMatrix(true,false);
  const A=new T.Vector3(),B=new T.Vector3(),D=new T.Vector3(),pose=(n,a,l)=>{const o=this.n[n];o.parent.updateWorldMatrix(true,false);o.position.copy(o.parent.worldToLocal(D.copy(a)));o.quaternion.setFromUnitVectors(Y,B.clone().sub(A).normalize());o.scale.set(1,l,1)};
  for(const[c,x]of[['g',-1],['d',1]]){H.localToWorld(A.set(.565*x,-.200,.385));B.set(.645*x,1.015,1.615);const l=A.distanceTo(B);pose('verin_tige_'+c,A,l);pose('verin_corps_'+c,A,Math.min(.27,l-.01));H.localToWorld(A.set(.52*x,-.295,.560));I.localToWorld(B.set(.52*x,.014,.585));pose('cordon_'+c,A,A.distanceTo(B))}}
 rot(nom,axe,a){const o=this.n[nom];if(o)o.quaternion.copy(o.userData.q0).multiply(q.setFromAxisAngle(axe,a))}
 dep(nom,x,y,z){const o=this.n[nom];if(o)o.position.set(o.userData.p0.x+x,o.userData.p0.y+y,o.userData.p0.z+z)}
 vers(k,v,vit=5,dt=0){let a=this.anim[k];if(a===undefined)a=this.anim[k]=v;const d=v-a;a=Math.abs(d)<1e-4?v:a+d*Math.min(1,dt*vit);return this.anim[k]=a}
 msg(txt,ico,col,s=4){this.e.message={txt,ico,col,fin:this.t+s}}
 evt(k){const e=this.e;if(k=='cale'){son('arret');this.msg('Débrayer\npour redémarrer','start','#ffb000',6)}else if(k=='frein_auto'){son('frein')}else if(k=='retour_cligno')son('clic');else if(k=='frein_refus'&&!(e.message&&this.t<e.message.fin))this.msg(e.ceinture?'Ferme la porte\navant de partir':'Boucle ta ceinture\navant de partir',e.ceinture?'porte':'ceinture','#ff3528',3);this.surEvt&&this.surEvt(k)}
 ouvre(k,v){const o=this.ouverts;o[k]=v===undefined?!o[k]:v;if(/^porte|hayon|capot/.test(k))son(o[k]?'ouvre':'claque');return o[k]}
 peinture(n){const m=this.M.peinture,b=n.startsWith('Blanc');m.color.set(PEINTURES[n]||PEINTURES['Blanc Glacier']);m.metalness=b?.05:.45;m.roughness=b?.30:.38;this.M.peinture_mate.color.copy(m.color).multiplyScalar(b?.72:.4)}
 // ---- commandes. Renvoie une phrase courte décrivant l'effet.
 cmd(n,v){const e=this.e,o=this.ouverts;const on=(b,a,c='désactivé')=>b?a:c;son('clic');
  const cycle=(k,L)=>e[k]=v!==undefined?v:L[(L.indexOf(e[k])+1)%L.length];
  switch(n){
   case'bouton_start':case'start_poussoir':{const ped=e.auto?e.frein:e.embrayage;
    if(e.contact==2){if(e.vitesse>3)return'La voiture roule : arrête-toi avant de couper le moteur';e.contact=0;son('arret');return'Moteur arrêté, contact coupé'}
    if(ped){e.contact=2;e.tContact=this.t;son('demarre');return e.auto?'Prêt à rouler (READY)':'Moteur démarré'}
    e.contact=e.contact?0:1;e.tContact=this.t;return e.contact?`Contact mis. Pour démarrer : appuie sur ${e.auto?'le frein':'l’embrayage'}, puis START`:'Contact coupé'}
   case'contact':e.contact=v;e.tContact=this.t;return'';
   case'bague_feux':cycle('feux',['auto','position','croisement']);return{auto:'Position AUTO : la voiture gère les feux',position:'Feux de position allumés',croisement:'Feux de croisement allumés'}[e.feux];
   case'route':if(!e.feuxOn){e.feux='croisement';e.contact=e.contact||1}e.route=v!==undefined?v:!e.route;return on(e.route,'Feux de route allumés, témoin bleu','Retour en feux de croisement');
   case'appel':e.appel=this.t+.5;return'Appel lumineux';
   case'molette_brouillard':case'brouillard_ar':if(!e.feuxOn){e.feux='croisement';e.contact=e.contact||1}e.brouillardAr=v!==undefined?v:!e.brouillardAr;return on(e.brouillardAr,'Feu de brouillard arrière allumé, témoin orange','Feu de brouillard arrière éteint');
   case'mauvais_temps':if(!e.feuxOn)e.feux='croisement';e.contact=e.contact||1;e.mauvais=v!==undefined?v:!e.mauvais;return on(e.mauvais,'Éclairage mauvais temps avant actif','Éclairage mauvais temps avant éteint');
   case'cligno_g':case'cligno_d':{const s=n=='cligno_g'?-1:1;e.contact=e.contact||1;if(v=='bref'){cligno(e,this.t,s,true);return'Impulsion : trois clignotements à '+(s<0?'gauche':'droite')+', pour un changement de file'}cligno(e,this.t,e.cligno==s&&!e.finCligno?0:s);return on(e.cligno,s<0?'Clignotant gauche : commodo vers le bas':'Clignotant droit : commodo vers le haut','Clignotant éteint')}
   case'essuie_un':e.contact=e.contact||1;e.essuieUn=this.t;return'Un seul balayage';
   case'touche_detresse':case'detresse':e.detresse=v!==undefined?v:!e.detresse;e.tCligno=this.t;return on(e.detresse,'Feux de détresse allumés : les quatre clignotants','Feux de détresse éteints');
   case'essuie':e.contact=e.contact||1;cycle('essuie',[0,1,2,3]);return['Essuie-glaces arrêtés','Essuie-glaces en AUTO','Balayage lent','Balayage rapide'][e.essuie];
   case'essuie_ar':case'bague_essuie_ar':e.contact=e.contact||1;cycle('essuieAr',[0,1,2]);return['Essuie-glace arrière arrêté','Essuie-glace arrière intermittent','Essuie-glace arrière continu'][e.essuieAr];
   case'lave':e.contact=e.contact||1;e.lave=this.t+2.2;son('eau');return'Tirer le commodo : lave-glace avant';
   case'lave_ar':e.contact=e.contact||1;e.laveAr=this.t+2.2;son('eau');return'Pousser le commodo : lave-glace arrière';
   case'klaxon':son('klaxon');return'Avertisseur sonore';
   case'touche_degivrage_ar':e.contact=e.contact||1;e.degivreAr=!e.degivreAr;return on(e.degivreAr,'Désembuage arrière et rétroviseurs dégivrants actifs','Désembuage arrière éteint');
   case'touche_voir_clair':e.contact=e.contact||1;e.voirClair=!e.voirClair;if(e.voirClair){e.vent=7;e.repartition=4;e.recyclage=false;e.ac=true;e.degivreAr=true}else{e.vent=2;e.repartition=0}return on(e.voirClair,'Désembuage du pare-brise : soufflerie forte vers la vitre, climatisation en marche','Désembuage avant éteint');
   case'touche_temp':e.temp=v!==undefined?v:(e.temp>=26?17:e.temp+1);return'Température réglée sur '+e.temp+' °C';
   case'touche_ventil':e.vent=(e.vent+1)%9;return e.vent?'Ventilation : vitesse '+e.vent:'Ventilation arrêtée';
   case'touche_auto_clim':e.autoClim=true;e.vent=2;e.ac=true;e.voirClair=false;return'Climatisation automatique';
   case'touche_recyclage':e.recyclage=!e.recyclage;return on(e.recyclage,'Recyclage de l’air intérieur : à éviter longtemps, il favorise la buée','Entrée d’air extérieur');
   case'touche_ac_max':e.acMax=!e.acMax;e.ac=true;e.vent=e.acMax?8:2;if(e.acMax)e.temp=15;else e.temp=21;return on(e.acMax,'Froid maximum','Froid normal');
   case'touche_repartition':e.repartition=(e.repartition+1)%5;return'Air dirigé : '+['visage','visage et pieds','pieds','pare-brise et pieds','pare-brise'][e.repartition];
   case'touche_off_clim':e.vent=0;e.ac=false;e.voirClair=false;return'Ventilation coupée';
   case'touche_verrou':e.verrou=!e.verrou;son('verrou');return on(e.verrou,'Portes verrouillées','Portes déverrouillées');
   case'touche_mysafety':this.msg('Aides à la conduite\nréglage My Safety','mysafety');return'My Safety : rappel des réglages d’aides à la conduite préférés';
   case'touche_rheostat':e.rheostat=e.rheostat%5+1;return'Luminosité du tableau de bord : '+e.rheostat+' sur 5';
   case'touche_hauteur_feux':e.hauteur=(e.hauteur+1)%5;return`Hauteur des feux : position ${e.hauteur}. ${['Conducteur seul ou avec un passager avant','Faible charge','Cinq personnes à bord','Cinq personnes et bagages','Conducteur seul et coffre chargé'][e.hauteur]}`;
   case'tirette_capot':this.ouverts.decroche=true;this.tTir=this.t+.55;son('ouvre');return'Capot déverrouillé. À l’extérieur, pousse la languette de sécurité puis soulève';
   case'capot':case'languette_capot':if(!o.capot&&!o.decroche)return'Le capot est verrouillé : tire d’abord la manette dans l’habitacle, côté conducteur';this.ouvre('capot');if(!o.capot)o.decroche=false;return on(o.capot,'Capot ouvert et maintenu par sa béquille','Capot refermé : lâché d’une vingtaine de centimètres, il se verrouille');
   case'hayon':case'bouton_hayon':if(e.verrou&&!o.hayon)return'Voiture verrouillée : déverrouille-la d’abord';this.ouvre('hayon');return on(o.hayon,'Coffre ouvert','Coffre fermé');
   case'trappe':this.ouvre('trappe');if(!o.trappe)o.bouchon=false;return on(o.trappe,'Trappe à carburant ouverte','Trappe refermée');
   case'bouchon_carburant':o.bouchon=!o.bouchon;return on(o.bouchon,'Bouchon retiré','Bouchon remis, bien serré');
   case'boite_gants':case'bg_palette':this.ouvre('gants');return on(o.gants,'Boîte à gants ouverte : papiers du véhicule et constat','Boîte à gants fermée');
   case'airbag_passager':case'airbag_verrou':if(e.contact)return'À faire contact coupé : coupe d’abord le contact';e.airbagPass=!e.airbagPass;return on(e.airbagPass,'Airbag passager avant activé (ON)','Airbag passager avant désactivé (OFF) : siège enfant dos à la route possible');
   case'frein_parking':if(e.freinPark){if(!e.contact)return'Pour desserrer : mets le contact et appuie sur la pédale de frein';if(+e.frein<.1)return'Appuie sur la pédale de frein, puis sur le contacteur';e.freinPark=false;return'Frein de stationnement desserré, témoin rouge éteint'}e.freinPark=true;son('frein');return'Contacteur tiré : frein de stationnement serré, témoin rouge allumé';
   case'autohold':e.hold=!e.hold;return on(e.hold,'AutoHold armé : après un arrêt au frein, la voiture reste freinée toute seule','AutoHold désactivé');
   case'pedale_embrayage':e.embrayage=v!==undefined?v:!e.embrayage;return on(e.embrayage,'Embrayage enfoncé (débrayé)','Embrayage relâché');
   case'pedale_frein':e.frein=v!==undefined?v:!e.frein;return on(e.frein,'Pédale de frein enfoncée : les trois feux stop s’allument','Pédale de frein relâchée');
   case'pedale_accelerateur':e.accel=v!==undefined?v:!e.accel;return on(e.accel,e.contact==2?'Moteur accéléré':'Accélérateur enfoncé, moteur arrêté','Accélérateur relâché');
   case'levier_vitesse':{if(+e.embrayage<.6&&e.contact==2){son('craque');return'Appuie sur l’embrayage avant de changer de rapport'}if((v===7||v===undefined&&e.rapport==6)&&e.v>.6)return'Marche arrière : seulement à l’arrêt';e.rapport=v!==undefined?v:(e.rapport+1)%8;return e.rapport==0?'Point mort':e.rapport==7?'Marche arrière : feu de recul allumé':e.rapport+(e.rapport==1?'re':'e')+' engagée'}
   case'selecteur_auto':{const L=['P','R','N','D','B'];if(+e.frein<.1&&e.rapportAuto=='P'&&(v===undefined||v!='P'))return'Appuie sur le frein pour quitter la position P';e.rapportAuto=v||L[(L.indexOf(e.rapportAuto)+1)%5];return{P:'P : stationnement',R:'R : marche arrière',N:'N : point mort',D:'D : marche avant',B:'B : marche avant avec frein moteur renforcé'}[e.rapportAuto]}
   case'levier_colonne':o.volant=((o.volant||0)+1)%4;return['Volant en position moyenne','Volant relevé','Volant rapproché','Volant abaissé'][o.volant]+'. Reverrouille toujours le levier';
   case'satellite_audio':case'vol_haut':e.volume=Math.min(30,e.volume+2);return'Volume '+e.volume; case'vol_bas':e.volume=Math.max(0,e.volume-2);return'Volume '+e.volume;
   case'vol_mode':e.contact=e.contact||1;e.aide=v||{off:'limiteur',limiteur:'regulateur',regulateur:'off'}[e.aide];e.aideActive=false;return{off:'Limiteur et régulateur éteints',limiteur:'Limiteur de vitesse : la vitesse choisie ne sera pas dépassée sauf en appuyant à fond',regulateur:'Régulateur de vitesse : la voiture maintient la vitesse choisie'}[e.aide];
   case'vol_set_plus':if(e.aide=='off')return'Choisis d’abord limiteur ou régulateur';e.consigne=e.piste&&!e.aideActive?Math.max(30,Math.round(e.vitesse)):e.consigne?Math.min(180,e.consigne+(e.aideActive?1:0)):50;e.aideActive=true;return'Vitesse de consigne : '+e.consigne+' km/h';
   case'vol_set_moins':if(e.aide=='off')return'Choisis d’abord limiteur ou régulateur';e.consigne=e.piste&&!e.aideActive?Math.max(30,Math.round(e.vitesse)):e.consigne?Math.max(30,e.consigne-(e.aideActive?1:0)):50;e.aideActive=true;return'Vitesse de consigne : '+e.consigne+' km/h';
   case'vol_zero':e.aideActive=false;return'Fonction mise en veille, vitesse mémorisée'; case'vol_res':if(e.aide!='off'&&e.consigne)e.aideActive=true;return e.consigne?'Rappel de la vitesse mémorisée':'Aucune vitesse mémorisée';
   case'vol_adas':this.msg('Aides : maintien dans la voie\nactif','adas');return'Raccourci des aides à la conduite'; case'vol_panneau':{const l=e.limite||50;if(e.aide!='off'){e.consigne=l;e.aideActive=true}this.msg('Limitation lue : '+l+' km/h','limiteur');return'Reprend la limitation lue sur les panneaux comme consigne'}
   case'multisense':return'';
   case'siege_conducteur':case'siege_passager':return'';
   case'siege_conducteur_boucle':case'ceinture_c':e.ceinture=v!==undefined?v:!e.ceinture;son('verrou');return on(e.ceinture,'Ceinture conducteur bouclée','Ceinture conducteur débouclée');
   case'siege_passager_boucle':case'ceinture_p':e.ceinturePass=v!==undefined?v:!e.ceinturePass;son('verrou');return on(e.ceinturePass,'Ceinture passager bouclée','Ceinture passager débouclée');
   case'siege_conducteur_reglage_longueur':o.sl=((o.sl||0)+1)%3;return['Siège en position moyenne','Siège avancé','Siège reculé'][o.sl]; case'siege_conducteur_reglage_hauteur':o.sh=((o.sh||0)+1)%3;return['Assise à mi-hauteur','Assise relevée','Assise abaissée'][o.sh]; case'siege_conducteur_reglage_dossier':o.sd=((o.sd||0)+1)%3;return['Dossier normal','Dossier redressé','Dossier incliné'][o.sd];
   case'siege_conducteur_appuitete':case'siege_conducteur_bouton_at':o.atc=((o.atc||0)+1)%3;return['Appuie-tête en position basse','Appuie-tête relevé d’un cran','Appuie-tête haut : le sommet au niveau du haut du crâne'][o.atc]; case'siege_passager_appuitete':case'siege_passager_bouton_at':o.atp=((o.atp||0)+1)%3;return'Appuie-tête passager réglé';
   case'leve_vitre_avg':this.ouvre('vitre_av_g');return'Vitre conducteur'; case'leve_vitre_avd':case'leve_vitre_pass':this.ouvre('vitre_av_d');return'Vitre passager avant'; case'leve_vitre_arg':case'leve_vitre_ard':if(o.vv)return'Vitres arrière bloquées';this.ouvre(n=='leve_vitre_arg'?'vitre_ar_g':'vitre_ar_d');return'Vitre arrière '+(n=='leve_vitre_arg'?'gauche':'droite');
   case'verrou_vitres':o.vv=!o.vv;return on(o.vv,'Vitres arrière bloquées : sécurité enfants','Vitres arrière débloquées');
   case'retro_choix_g':o.rc='g';return'Réglage du rétroviseur gauche'; case'retro_choix_d':o.rc='d';return'Réglage du rétroviseur droit'; case'retro_rabat':this.ouvre('rabat');return on(o.rabat,'Rétroviseurs rabattus','Rétroviseurs dépliés');
   case'joystick_retro':case'joy':{const s=o.rc||'g',a=o['r'+s]=o['r'+s]||[0,0];const d=v||[[0,1],[1,0],[0,-1],[-1,0]][(o.joy=(o.joy||0)+1)%4];a[0]=T.MathUtils.clamp(a[0]+d[0]*.04,-.2,.2);a[1]=T.MathUtils.clamp(a[1]+d[1]*.04,-.2,.2);return'Miroir '+(s=='g'?'gauche':'droit')+' déplacé'}
   case'retro_int':{const a=o.ri=o.ri||[0,0],d=v||[[0,1],[1,0],[0,-1],[-1,0]][(o.joy=(o.joy||0)+1)%4];a[0]+=d[0]*.03;a[1]+=d[1]*.03;return'Rétroviseur intérieur orienté'}
   case'levier_jour_nuit':this.ouvre('nuitRetro');return on(o.nuitRetro,'Position nuit : les phares arrière n’éblouissent plus','Position jour');
   case'bouton_sos':son('sos');return'Appel d’urgence : 3 secondes d’appui ou 5 pressions pour joindre les secours. Rien n’est composé ici';
   case'liseuse_g':e.liseuseG=!e.liseuseG;return'Liseuse gauche'; case'liseuse_d':e.liseuseD=!e.liseuseD;return'Liseuse droite';
   case'paresoleil_g':case'paresoleil_d':this.ouvre(n);return on(o[n],'Pare-soleil abaissé','Pare-soleil relevé');
   case'accoudoir':this.ouvre('accoudoir');return on(o.accoudoir,'Accoudoir relevé : rangement','Accoudoir baissé'); case'tablette':this.ouvre('tablette');return on(!o.tablette,'Plage arrière relevée par ses cordons','Plage arrière à plat');
   case'bouchon_huile':case'jauge_huile':case'jauge_tige':case'liquide_refroidissement':case'lave_glace':case'liquide_frein':{const k=n=='jauge_tige'?'jauge_huile':n;this.ouvre(k);return({bouchon_huile:['Bouchon de remplissage d’huile retiré','Bouchon d’huile revissé'],jauge_huile:['Jauge tirée : essuie, replonge à fond, ressors et lis entre mini et maxi','Jauge remise en place'],liquide_refroidissement:['Bouchon ouvert : seulement moteur froid','Bouchon refermé'],lave_glace:['Bouchon du lave-glace ouvert','Bouchon du lave-glace refermé'],liquide_frein:['Bouchon ouvert : complément réservé à un professionnel','Bouchon refermé']})[k][o[k]?0:1]}
   case'aerateur_g':case'aerateur_d':case'aerateur_cg':case'aerateur_cd':this.ouvre(n);return on(o[n],'Aérateur orienté vers le bas','Aérateur droit');
   case'securite_enfant_g':case'securite_enfant_d':this.ouvre(n);return on(o[n],'Sécurité enfants mise : la porte ne s’ouvre plus que de l’extérieur','Sécurité enfants retirée');
   case'poignee_ext_g':case'poignee_ext_d':return this.cmd('porte_av_'+n.slice(-1)); case'ouvre_porte_av_g':case'ouvre_porte_av_d':return this.cmd('porte_av_'+n.slice(-1));
   case'ouvre_porte_ar_g':case'ouvre_porte_ar_d':{const s=n.slice(-1);if(o['securite_enfant_'+s]&&!o['porte_ar_'+s])return'Sécurité enfants mise : impossible d’ouvrir de l’intérieur';return this.cmd('porte_ar_'+s)}
   case'porte_av_g':case'porte_av_d':case'porte_ar_g':case'porte_ar_d':{if(e.verrou&&!o[n])return'Porte verrouillée : déverrouille d’abord';this.ouvre(n);return on(o[n],'Porte ouverte','Porte fermée')}
  } return ''}
 reset(){const e=this.e,k={auto:e.auto,nuit:e.nuit,piste:e.piste,plan:e.plan,pose:e.pose};Object.assign(e,ETAT0(),k);this.ouverts={}}
 lum(k,on){for(const s of['_d','_g','']){const m=this.M['feu_'+k+s];if(m)m.emissiveIntensity=on?m.userData.force:0}}
 applique(dt){const e=this.e,o=this.ouverts,t=this.t,V=(k,v,s)=>this.vers(k,v,s,dt),b=k=>o[k]?1:0;
  e.porteOuverte=!!(o.porte_av_g||o.porte_av_d||o.porte_ar_g||o.porte_ar_d||o.hayon||o.capot);
  // feux
  const autoOn=e.feux=='auto'&&e.contact&&(e.nuit||e.essuie>=2); e.feuxOn=e.feux=='croisement'||autoOn; e.position=e.feux=='position'||e.feuxOn;if(!e.feuxOn){e.route=false;e.brouillardAr=false}
  const diurne=e.contact&&!e.feuxOn&&e.feux!='position',M=this.M,blink=allume(e,t),cg=(e.detresse||e.cligno<0&&e.contact)&&blink,cd=(e.detresse||e.cligno>0&&e.contact)&&blink,appel=e.appel>t;
  this.lum('croisement',e.feuxOn);this.lum('route',e.route||appel);this.lum('position_ar',e.position);this.lum('plaque',e.position);const st=e.contact&&(+e.frein>.03||e.tenu);this.lum('stop',st);this.lum('stop3',st);this.lum('brouillard_ar',e.brouillardAr);
  const rec=e.contact>0&&(e.auto?e.rapportAuto=='R':e.rapport==7);this.lum('recul',rec);for(const s of'gd'){M['feu_diurne_'+s].emissiveIntensity=diurne||e.mauvais?3.2:e.position?1.1:0;const c=s=='g'?cg:cd;for(const k of['cligno_av_','cligno_ar_','repetiteur_'])M['feu_'+k+s].emissiveIntensity=c?M['feu_'+k+s].userData.force:0}
  if((e.detresse||e.cligno&&e.contact)&&blink!=this.bl){son(blink?'tic':'tac')}this.bl=blink;
  const nk=e.nuit?1:.12;this.spots.forEach(l=>{l.intensity=(e.route||appel?420:e.feuxOn?170:0)*nk;l.angle=e.route?.36:.44;l.target.position.y=e.route||appel?.45:-.55-e.hauteur*.22;l.target.position.z=-14});
  M.ambiance.emissiveIntensity=e.contact?(e.nuit?1.6:.8):0;M.ambiance.emissive.set({confort:0x2f62ff,eco:0x20c040,sport:0xff2010,perso:0xa030ff}[e.mode]);M.icones.emissiveIntensity=e.position||e.nuit&&e.contact?.18+.14*e.rheostat:.30;
  M.fil_degivrage.emissiveIntensity=V('deg',e.degivreAr&&e.contact?.9:0,1.5);const lis=e.liseuseG||e.liseuseD||(e.nuit&&(o.porte_av_g||o.porte_av_d||o.porte_ar_g||o.porte_ar_d));M.liseuse.emissiveIntensity=lis?1.6:0;this.plaf.intensity=V('plaf',lis?(e.nuit?1.1:.5):0,4);
  // moteur, boîte, freins, direction
  simule(e,dt,t,k=>this.evt(k));son('moteur',e.contact==2||e.regime>150?e.regime:0,+e.accel);
  if(e.piste||this.ro){this.ro=(this.ro||0)+e.v*dt/.31;const br=e.volantA/14.2;for(const k of['av_g','av_d','ar_g','ar_d']){const w=this.n['roue_'+k];if(w)w.quaternion.copy(w.userData.q0).premultiply(q.setFromAxisAngle(X,-this.ro)).premultiply(q.setFromAxisAngle(Y,k[1]=='v'?br:0))}}
  // ouvrants
  for(const s of['g','d']){const k=s=='d'?1:-1;this.rot('porte_av_'+s,Y,k*1.08*V('pav'+s,b('porte_av_'+s)));this.rot('porte_ar_'+s,Y,k*1.12*V('par'+s,b('porte_ar_'+s)));
   for(const a of['av','ar']){const v=V('v'+a+s,b(`vitre_${a}_${s}`),1.8);this.dep(`vitre_${a}_${s}`,k*.045*v,-.40*v,0)}
   this.rot('retro_'+s,Y,-k*1.0*V('rab'+s,b('rabat'),2.5));const r=o['r'+s]||[0,0];const g=this.n['glace_retro_'+s];if(g){g.quaternion.copy(g.userData.q0).multiply(q.setFromEuler(new T.Euler(-V('ry'+s,r[1]),V('rx'+s,r[0]),0)))}
   this.rot('securite_enfant_'+s,X,.8*V('se'+s,b('securite_enfant_'+s)));this.rot('paresoleil_'+s,X,1.5*V('ps'+s,b('paresoleil_'+s)));this.n['bg']}
  this.rot('hayon',X,-1.20*V('hay',b('hayon'),3));const cp=V('cap',b('capot'),3);this.rot('capot',X,.80*cp+(o.decroche&&!o.capot?.018:0));this.rot('tirette_capot',X,-.62*V('tir',t<(this.tTir||0)?1:0,9));this.rot('bequille',Z,-1.02*cp);this.rot('languette_capot',Y,.25*V('lan',o.capot?1:0));
  this.rot('trappe',Y,2.0*V('tra',b('trappe')));const bo=V('bou',b('bouchon'));this.rot('bouchon_carburant',X,2.4*Math.min(1,bo*2));this.dep('bouchon_carburant',.12*bo,-.05*bo,0);
  this.rot('boite_gants',X,.85*V('bg',b('gants')));this.rot('bg_palette',X,-.3*V('bgp',b('gants')));this.rot('accoudoir',X,1.15*V('acc',b('accoudoir')));this.rot('tablette',X,-.32*this.anim.hay*(1-V('tab',b('tablette'))));this.liens();
  for(const k of['g','d','cg','cd'])this.rot(`aerateur_${k}_lames`,X,.32*V('ae'+k,b('aerateur_'+k)));
  this.rot('airbag_verrou',Z,V('abv',e.airbagPass?-1.05:1.05));
  // poste
  this.rot('volant',Z,V('vol',e.volantA,e.piste?22:6));const vp=[[0,0],[.022,0],[.0,.035],[-.022,0]][o.volant||0],vy=V('vy',vp[0]),vz=V('vz',vp[1]);this.dep('volant_axe',0,vy,vz);this.dep('colonne',0,vy,vz);this.rot('levier_colonne',X,.5*V('lcol',o.volant?.0:0));
  const cf=this.n.commodo_feux;if(cf)cf.quaternion.copy(cf.userData.q0).multiply(q.setFromEuler(new T.Euler(0,-.09*V('cr',e.tireG||(appel?-1:e.route?1:0),14),-.12*V('cc',e.levG||(e.finCligno?0:e.cligno),14))));
  this.rot('bague_feux',X,V('bf',{auto:0,position:-.55,croisement:-1.1}[e.feux],10));this.rot('molette_brouillard',X,.35*V('mb',e.brouillardAr?-1:e.mauvais?1:0,10));
  const ce=this.n.commodo_essuie;if(ce)ce.quaternion.copy(ce.userData.q0).multiply(q.setFromEuler(new T.Euler(0,.09*V('cl',e.tireD||(e.lave>t?-1:e.laveAr>t?1:0),14),-.055*V('ces',e.essuie-(e.levD>0||t-e.essuieUn<.3?1.3:0),14))));this.rot('bague_essuie_ar',X,-.5*V('bea',e.essuieAr,10));
  this.dep('start_poussoir',0,0,-.0022*V('sta',t-e.tContact<.25?1:0,20));
  for(const[k,v]of[['pedale_embrayage',e.embrayage],['pedale_frein',e.frein],['pedale_accelerateur',e.accel]])this.rot(k,X,(k.endsWith('ur')?.16:.24)*V(k,+v,e.piste?20:9));
  const G={0:[0,0],1:[-1,1],2:[-1,-1],3:[0,1],4:[0,-1],5:[1,1],6:[1,-1],7:[-1.9,1]}[e.rapport],lx=V('lx',G[0],9),ly=V('ly',G[1],9),lv=this.n.levier_vitesse;if(lv)lv.quaternion.copy(lv.userData.q0).multiply(q.setFromEuler(new T.Euler(-.17*ly,0,-.13*lx)));
  this.rot('frein_parking',X,V('fp',e.freinPark?.10:0,9));this.rot('selecteur_auto',Z,{P:0,R:.12,N:0,D:-.12,B:-.12}[e.rapportAuto]*.6);
  this.dep('siege_conducteur',0,[0,.03,-.025][V('_',0)||o.sh||0]*0+V('shh',[0,.03,-.025][o.sh||0]),V('sll',[0,-.07,.09][o.sl||0],3));this.rot('siege_conducteur_dossier',X,V('sdd',[0,-.10,.22][o.sd||0],3));this.dep('siege_conducteur_appuitete',0,V('atc',[0,.025,.05][o.atc||0]),0);this.dep('siege_passager_appuitete',0,V('atp',[0,.025,.05][o.atp||0]),0);
  const vis=(k,v)=>{if(this.n[k])this.n[k].visible=v};vis('ceinture_mise_conducteur',e.ceinture);vis('ceinture_libre_conducteur',!e.ceinture);vis('ceinture_mise_passager',e.ceinturePass);vis('ceinture_libre_passager',!e.ceinturePass);
  vis('levier_vitesse',!e.auto);vis('clapet_auto',e.auto);vis('selecteur_auto',e.auto);vis('pedale_embrayage',!e.auto);
  const ri=o.ri||[0,0],rn=this.n.retro_int;if(rn)rn.quaternion.copy(rn.userData.q0).multiply(q.setFromEuler(new T.Euler(-V('riy',ri[1])+.045*V('rin',b('nuitRetro'),10),V('rix',ri[0]),0)));this.rot('levier_jour_nuit',X,.6*V('ljn',b('nuitRetro')));
  // moteur : niveaux
  this.dep('jauge_tige',0,.30*V('jt',b('jauge_huile'),4),0);this.dep('bouchon_huile',.06*V('bh',b('bouchon_huile')),.07*V('bh',b('bouchon_huile')),0);this.dep('lave_glace',0,.0,0);this.rot('lave_glace',X,-.9*V('lg',b('lave_glace')));
  // essuie-glaces
  const cyc=(per)=>.5-.5*Math.cos(Math.min(1,(t%per)/1.25)*2*Math.PI);let w=0;if(e.contact&&t-e.essuieUn<1.25&&!e.essuie)w=.5-.5*Math.cos((t-e.essuieUn)/1.25*2*Math.PI);else if(e.contact&&(e.essuie||e.lave>t-1))w=e.essuie==3?.5-.5*Math.cos(t*2*Math.PI/.95):e.essuie==1&&!(e.lave>t-1)?cyc(3.6):cyc(1.35);const wa=V('wa',w,20);this.rot('balai_av_g',Z,1.50*wa);this.rot('balai_av_d',Z,1.50*wa);
  let wr=0;if(e.contact&&(e.essuieAr||e.laveAr>t-1||rec&&e.essuieArAuto&&e.essuie))wr=e.essuieAr==1?cyc(4):cyc(1.6);this.rot('balai_ar',Z,2.3*V('wr',wr,20));
 }
 // signature de ce qui s'affiche : les écrans ne sont redessinés que s'ils changent
 signe(){const e=this.e,t=this.t;return JSON.stringify(e,(k,v)=>k in MUET?0:k in PAS_S?Math.round(v/PAS_S[k]):k=='pose'?(e.page=='accueil'&&e.piste?[Math.round(v.x/2),Math.round(v.z/2),Math.round(v.h*8)]:0):typeof v=='function'?0:v)+(e.cligno||e.detresse?allume(e,t):'')+(e.contact&&t-e.tContact<3?Math.floor(t*10):'')+(e.message?t<e.message.fin:'')+(e.page=='audio'?Math.floor(t*8):'')+(Date.now()/6e4|0)}
 update(dt,cam,interieur,tous,px){this.t+=dt;this.applique(dt);this.racine.updateMatrixWorld();this.change=this.lots.sync(false,cam,px);
  this.tE=(this.tE||0)+dt;if(this.tE>.066||tous){this.tE=0;const S=this.signe();if(S!==this.S){this.S=S;const L=this.e.nuit?.55+.09*this.e.rheostat:1;this.tC=(this.tC||0)+1;for(const[i,f]of[[0,combine],[1,central]]){if(i&&this.e.piste&&this.tC%5&&!tous&&!this.ecranVite)continue;const c=this.cv[i];f(c.x,this.e,this.t);c.t.needsUpdate=true}this.M.ecran_combine.color.setScalar(L);this.M.ecran_central.color.setScalar(L);this.ecranVite=false;this.surEcran&&this.surEcran()}}
  if(this.miroirs)this.miroirs.update(cam,interieur,tous)}
 ecranTouche(uv){for(const z of ZONES)if(uv.x>=z[0]&&uv.x<=z[2]&&uv.y>=z[1]&&uv.y<=z[3]){son('clic');z[4]();this.S='';this.ecranVite=true;return true}return false}
 centre(nom){const o=this.n[nom];if(!o)return null;o.updateWorldMatrix(true,true);const b=new T.Box3().setFromObject(o);return b}
}
