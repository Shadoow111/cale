# Séries officielles nettoyées et reliées aux pièces 3D -> app/data/series.json
import json,re
B=json.load(open('essais/banque.json'))
def net(s): return re.sub(r'\n-\s*$','',re.sub(r'\s*\d+ 1er janvier 2018','',s)).replace(' – Le 112','\n- Le 112').replace("Qu’est ce","Qu’est-ce").replace("doit- elle","doit-elle").replace("- ALERTER:","- ALERTER :").replace("- MASSER:","- MASSER :").replace("- DEFIBRILLER:","- DÉFIBRILLER :").replace('gène','gêne').replace("0,2 g /l","0,2 g/l").replace("c'est à dire","c'est-à-dire").replace("De réglage","de réglage").replace("Quel est  l","Quel est l").replace("DEFIBRILLER","DÉFIBRILLER").replace(' pare brise',' pare-brise').replace("essuie glace","essuie-glace").replace("se situe les","se situent les").replace("avants du","avant du").replace("essuie-glaces avants","essuie-glaces avant").replace("feux avants","feux avant").replace("A quelle","À quelle").replace("A partir","À partir").replace("A l'aide","À l'aide").replace("A 150","À 150").replace("A quel","À quel").replace("A la place","À la place").strip()
# motif -> (cibles acceptées, préparation, geste à faire dans la 3D)
R=[(r'hauteur des feux',['touche_hauteur_feux'],'int'),(r'remplissage du produit lave-glace|orifice de remplissage du produit',['lave_glace'],'mot'),(r'position "nuit"',['levier_jour_nuit','retro_int'],'int'),(r'état du flanc|témoin d.usure',['pneu'],'ext'),
(r'essuie-glaces avant.*rapide',['commodo_essuie'],'int'),(r'propreté des plaques',['plaque_av','plaque_ar'],'ext'),(r'gilet',['gilet'],'int'),(r'liquide de frein',['liquide_frein'],'mot'),(r"certificat d.immatriculation",['doc_carte_grise','boite_gants'],'int'),(r"balais d.essuie",['balai_av_g','balai_av_d','balai_ar'],'ext'),
(r'indicateur de niveau de carburant',['v:jauge'],'int'),(r'voyant.*température',['v:temp_eau'],'int'),(r'liquide de refroidissement\.',['liquide_refroidissement'],'mot'),(r'Actionnez le dégivrage',['touche_degivrage_ar'],'int'),(r'clignotants côté trottoir',['feu:cligno'],'ext'),(r'voyant.*huile',['v:huile'],'int'),(r'feux de brouillard arrière\. ',['feu:brouillard_ar'],'ext'),(r'éthylotest',['ethylotest','boite_gants'],'int'),
(r'fonctionnement des feux de détresse',['feu:cligno'],'ext'),(r'réglage du volant',['levier_colonne'],'int'),(r'fonctionnement des feux de route',['feu:route'],'ext'),(r'air vers le pare-brise',['touche_voir_clair','touche_repartition'],'int'),(r'niveau d.huile',['jauge_huile'],'mot'),(r'défaut de batterie',['v:batterie'],'int'),(r'batterie du véhicule',['batterie'],'mot'),
(r'défaillance du système de freinage',['v:frein'],'int'),(r'fonctionnement des feux de croisement',['feu:croisement'],'ext'),(r'voyant.*température',['v:temp_eau'],'int'),(r'dispositifs réfléchissants',['catadioptre'],'ext'),(r'fermeture d.une portière',['v:porte'],'int'),(r'feux de position',['feu:position_ar','feu:diurne'],'ext'),(r'Actionnez les feux de détresse',['touche_detresse'],'int'),
(r'régulateur',['vol_mode','vol_set_plus','vol_set_moins'],'int'),(r'trappe à carburant',['trappe','bouchon_carburant'],'ext'),(r'avertisseur',['klaxon'],'int'),(r"remplissage de l.huile",['bouchon_huile'],'mot'),(r"désactiver l.airbag",['airbag_passager'],'int'),(r'plaque indicative',['etiquette_pression'],'ext'),(r'absence de bouclage',['v:ceinture'],'int'),(r'éclairage de la plaque',['feu:plaque'],'ext'),
(r"attestation d.assurance",['doc_assurance','boite_gants'],'int'),(r'sécurité enfant',['securite_enfant_g','securite_enfant_d'],'ext'),(r'Allumez le\(s\) feu\(x\) de brouillard',['molette_brouillard','commodo_feux'],'int'),(r'feux de recul',['feu:recul'],'ext'),(r'appui-tête',['siege_conducteur_bouton_at','siege_conducteur_appuitete'],'int'),(r'feux de stop',['feu:stop'],'ext'),(r'feu de brouillard arrière est allumé',['v:brouillard_ar'],'int'),
(r'capot',['capot','languette_capot','tirette_capot'],'ext'),(r'recyclage',['touche_recyclage'],'int'),(r'Allumez les feux de route',['commodo_feux'],'int'),(r'diurnes',['feu:diurne'],'ext'),(r'constat',['doc_constat','boite_gants'],'int'),(r'triangle',['triangle'],'cof'),(r"ampoule à l.avant",['acces_ampoule_av_d','acces_ampoule_av_g'],'mot'),(r"ampoule à l.arrière",['feu:stop','feu:position_ar','feu:cligno_ar'],'ext'),
(r'limiteur',['vol_mode'],'int'),(r"essuie-glace arrière",['bague_essuie_ar','commodo_essuie'],'int'),(r'coffre',['bouton_hayon','hayon'],'ext'),(r'Isofix',['isofix_0','isofix_1','isofix_2','isofix_3'],'arr'),(r'baisse de pression',['v:pneu'],'int'),(r'gicleurs',['gicleur_g','gicleur_d'],'ext')]
MAJ={'17':"L'éthylotest n'est plus sanctionné par une amende depuis 2020, mais il reste conseillé et la question reste dans la banque.",'41':"La vignette et la carte verte ont disparu le 1er avril 2024 : l'assurance est vérifiée dans un fichier. La banque n'a pas été réécrite, garde l'attestation (mémo véhicule assuré) dans la boîte à gants."}
MAJ['77']=MAJ['17']; SAIP="L'application SAIP n'existe plus : elle est remplacée par FR-Alert, qui envoie directement une notification sur les téléphones de la zone."
out=[]
for o in B:
    v=re.sub(r' ?\?$','.',net(o['verif'])) if not o['verif'].startswith('De quelle') else net(o['verif']); q,r=net(o['qser']),net(o['qrep'])
    if '\n' in q: q,r=q.split('\n',1)
    q=re.sub(r'\.$',' ?' if q.startswith('Quel') else '.',q)
    if r.startswith('Citez deux exemples.'): q+=' Citez deux exemples.'; r=r[20:].strip()
    s,t=net(o['sec']),net(o['srep'])
    if '\n' in s: s,t='Citez les trois manières d’évaluer l’état de conscience d’une victime.',[net(x['srep']) for x in B if x['n']=='56'][0]
    m=re.match(r'(.+?(?:véhicule \(ou carte grise\)|\.|\?))(?:\s+(.*))?$',v); cons,note=m[1],m[2] or ''
    if v.startswith('Vérifiez la présence du certificat'): cons,note="Vérifiez la présence du certificat d'immatriculation du véhicule (ou carte grise).","La photocopie est acceptée."
    c=next(((c,z) for p,c,z in R if re.search(p,cons+' ')),None); assert c,(o['n'],v)
    if cons.startswith('De quelle'): cons=re.sub(r'\.$',' ?',cons)
    else: cons=re.sub(r' ?\?$','.',cons)
    d=dict(n=o['n'],t=o['type'],v=cons,note=note,q=q,r=r,s=s,sr=t,c=c[0],z=c[1])
    if v.startswith('De quelle'): d['vr']='Orange.' if 'brouillard' in v else 'Rouge.'
    if 'pression préconisée' in v: d['vr']='Lue sur l’étiquette de la portière conducteur. Dans cette maquette : 2,6 bar (valeur d’exemple, la bonne valeur est celle de ta voiture).'
    maj=[x for x in (MAJ.get(o['n']),SAIP if 'application SAIP' in t else None) if x]
    if maj: d['maj']=' '.join(maj)
    out.append(d)
json.dump(out,open('app/data/series.json','w'),ensure_ascii=False,separators=(',',':'))
for d in out: print(d['n'],d['c'][0],d['z'],'|',d['v'],'|',d['note'][:40],'|',d['q'][-40:],'|',d['r'][:30].replace('\n','/'))
assert not re.search('[\u2014\u2013]',json.dumps(out,ensure_ascii=False))
