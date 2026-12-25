from exterieur import *
XC=-.36
def rot_vue(a): return (-a,0,0)   # incline la face -y vers le haut

def anneau(w,h,n=40,p=.55,q=None):
    return [(w*np.sign(math.cos(a))*abs(math.cos(a))**p, h*np.sign(math.sin(a))*abs(math.sin(a))**(q or p)) for a in np.linspace(0,2*math.pi,n,endpoint=False)]

# ---------- planche de bord
PROFIL=dict(
 bas=[(.80,.555),(.715,.585),(.655,.618),(.618,.665),(.592,.725),(.576,.782)],
 rouleau=[(.590,.789),(.566,.797),(.552,.812),(.545,.835),(.550,.860),(.566,.882),(.600,.894),(.622,.897)],
 bande=[(.622,.901),(.594,.904),(.583,.918),(.576,.938),(.577,.956),(.588,.968)],
 dessus=[(.592,.970),(.606,.976),(.65,.981),(.74,.986),(.86,.988),(1.03,.978)])
_xi=lambda y,z:.785
# demi-largeur disponible à l'intérieur des montants et du pare-brise, à hauteur du dessus de planche (mesurée sur la carrosserie)
def larg_planche(y): return float(np.interp(y,[.60,.71,.75,.79,.83,.87,.91,.95,.99,1.03,1.07],[.768,.759,.753,.740,.727,.705,.678,.643,.603,.554,.46]))-.038
def recul(x): return .055*(abs(x)/.70)**4
def bandeau_x(nom,cle,x0,x1,m,parent,n=None,sel=None,dec=0):
    P=np.array(PROFIL[cle]); 
    if sel: P=P[sel[0]:sel[1]]
    if len(P)>3: P=spline(P,3)
    X=np.linspace(x0,x1,n or max(2,int((x1-x0)/.05)+1)); 
    def lim(x,y):   # la planche reste en dedans du vitrage
        if cle!='dessus': return x,y+recul(x)-dec,
        b=larg_planche
        X_=x*min(1,b(y)/.735); Y_=min(y+recul(X_)*.5,1.045); return float(np.clip(X_,-b(Y_),b(Y_))),Y_
    return grille(nom,[[(*lim(x,y),z) for y,z in P] for x in X],m,parent,angle=60,inv=False)

def aerateur(nom,parent,loc,w,h,rot,lames=3,cote=1):
    a=noeud(nom,parent,loc,rot)
    boite(nom+'_fond',(w,.004,h),(0,.045,0),'noir_mat',a,r=0)
    for s in (-1,1): boite('b',(w,.05,.004),(0,.020,s*h/2),'noir_laque',a,r=.0015); boite('b',(.004,.05,h),(s*w/2,.020,0),'noir_laque',a,r=.0015)
    l=noeud(nom+'_lames',a)
    for i in range(lames): boite('lame',(w-.006,.026,.0028),(0,.016,(i-(lames-1)/2)*h/lames),'noir_laque',l,(.18,0,0),r=.001)
    for i in range(4): boite('lv',(.0018,.018,h-.006),((i-1.5)*w/4,.036,0),'noir_mat',l,r=0)
    boite(nom+'_curseur',(.034,.014,.0085),(0,-.001,0),'chrome',l,r=.0025)
    return a

def planche(I):
    p=noeud('planche',I)
    bandeau_x('pl_dessus','dessus',-.735,.735,'planche',p,31); bandeau_x('pl_bande','bande',-.735,.735,'rainure',p,31); bandeau_x('pl_rouleau','rouleau',-.735,.735,'chine',p,31)
    tube('jonc_planche',[(x,.606+recul(x),.8990) for x in np.linspace(.20,.70,16)],.0016,'plastique_brillant',p,n=6)
    bandeau_x('pl_bas_g','bas',-.735,.132,'plastique_grain',p,20); bandeau_x('pl_bas_d','bas',.572,.735,'plastique_grain',p,5); bandeau_x('pl_bas_m','bas',.132,.572,'plastique_grain',p,8,sel=(0,3))
    # boîte à gants
    g=noeud('boite_gants',p,(0,.655,.618)); 
    o=bandeau_x('bg_porte','bas',.135,.569,'plastique_grain',None,12,sel=(2,6),dec=.002); epaisseur(o,.016,1); biseau(o,.0025,2,40); o.parent=g; o.data.transform(monde(g).inverted())
    h=noeud('bg_palette',g,(.262,.589-.655,.738-.618),(-.22,0,0)); boite('bgp',(.082,.008,.024),(0,-.003,0),'noir_laque',h,r=.004); boite('bgp2',(.060,.006,.010),(0,-.006,-.002),'plastique_brillant',h,r=.002)
    b=noeud('bg_interieur',p,(.352,.74,.70)); 
    for t,l in (((.42,.20,.004),(0,0,-.070)),((.42,.004,.15),(0,.10,0)),((.004,.20,.15),(-.21,0,0)),((.004,.20,.15),(.21,0,0)),((.42,.20,.004),(0,0,.075))): boite('bgi',t,l,'moquette',b,r=0)
    for nom,cle,t,l,r_ in (('doc_carte_grise','carte_grise',(.110,.150),(-.135,-.01,-.060),(.0)),('doc_assurance','assurance',(.105,.148),(-.02,-.01,-.057),(.06)),('doc_constat','constat',(.110,.155),(.095,-.005,-.060),(-.05))):
        q=noeud(nom,b,l,(-math.pi/2+.22,0,r_)); boite(nom+'_f',(t[0],.003,t[1]),(0,.0015,0),'papier',q,r=0); icone(nom+'_i',cle,t,(0,-.0006,0),q)
    q=noeud('ethylotest',b,(.175,-.03,-.055)); tour('eth',[(0,-.045),(.011,-.044),(.012,-.03),(.012,.03),(.008,.040),(.004,.046),(0,.046)],'plastique_bleu',q,n=18,axe='x'); boite('eth2',(.03,.024,.024),(-.02,0,0),'plaque_blanche',q,r=.006)
    # verrou airbag passager, sur le flanc droit
    q=noeud('airbag_passager',p,(XF(.72,.80)+.001,.72,.80),(0,0,math.pi/2)); 
    tour('ab_f',[(0,.004),(.019,.004),(.021,0)],'noir_laque',q,n=32,rot=(math.pi/2,0,0)); icone('ab_i','airbag_cle',.040,(0,-.0046,0),q)
    v=noeud('airbag_verrou',q,(0,-.005,0)); tour('ab_v',[(0,.004),(.0075,.004),(.0085,0)],'plastique',v,n=24,rot=(math.pi/2,0,0)); boite('ab_fente',(.0022,.002,.012),(0,-.0042,0),'chrome',v,r=0)
    # aérateurs latéraux
    for s,x in (('g',-1),('d',1)): 
        a=aerateur('aerateur_'+s,p,(.640*x,.577+recul(.64),.936),.118,.040,(-.16,0,-.10*x),2); boite('cadre_a',(.128,.006,.050),(0,.010,0),'noir_laque',a,r=.002)
    # grilles de désembuage
    for x in (-.62,.62): 
        for k in range(5): boite('fr',(.060,.004,.003),(x,.80+k*.011,.9895),'noir_mat',p,(0,0,.5 if x<0 else -.5),r=0)
    boite('frise',(.95,.012,.003),(0,.955,.9845),'noir_mat',p,r=0)
    # double écran
    e=noeud('ecrans',p,(-.170,.592,.955),(-.13,0,0))
    def dalle(nom,x0,x1,ang,cle,ax0,ax1,az0,az1,coins):
        d=noeud(nom,e,(0,0,0),(0,0,ang)); h=.081; c=.022
        pts=[(x0,h),(x0,-h+(c if coins=='g' else 0)),(x0+(c if coins=='g' else 0),-h),(x1-(c if coins=='d' else 0),-h),(x1,-h+(c if coins=='d' else 0)),(x1,h)]
        q=[];[q.append(a) for a in pts if a not in q]; prisme(nom+'_dalle',q,.016,'ecran_noir',d,r=.0022)
        V=[(ax0,-.0168,az0),(ax1,-.0168,az0),(ax1,-.0168,az1),(ax0,-.0168,az1)]; objet(cle,V,[(0,1,2,3)],cle,d,lisse=False,uv=[(0,0),(1,0),(1,1),(0,1)])
        return d
    dalle('bloc_combine',-.335,0,.085,'ecran_combine',-.300,-.045,-.066,.056,'g'); dalle('bloc_central',0,.337,-.125,'ecran_central',.072,.300,-.070,.066,'d')
    boite('dos_ecrans',(.62,.05,.13),(0,.030,0),'plastique',e,r=.01); boite('socle_ecrans',(.60,.09,.03),(0,.045,-.075),'plastique',e,r=.008)
    # console centrale haute : aérateurs + clavier de climatisation
    S=[]
    for x,t in ((-.182,0),(-.172,1),(-.10,1),(.0,1),(.11,1),(.215,1),(.225,0)):
        S.append([(x,.60,.872),(x,.545-.0*t,.868),(x*.985+.0003,.527,.862),(x*.97+.0006,.519,.790),(x*.93,.523,.786),(x*.92,.60,.775)])
    grille('stack',S,'noir_laque',p,bouchons=True,angle=25)
    for s,x in (('cg',-.076),('cd',.118)): aerateur('aerateur_'+s,p,(x,.516,.826),.172,.050,(-.10,0,0),2)
    boite('sep_aer2',(.016,.004,.006),(.021,.5085,.836),'chrome_brosse',p,(-.10,0,0),r=.001); boite('sep_aer3',(.016,.004,.006),(.021,.5095,.816),'chrome_brosse',p,(-.10,0,0),r=.001); boite('sep_aer',(.012,.012,.058),(.021,.516,.826),'noir_laque',p,(-.10,0,0),r=.003)
    tube('cadre_stack',[(-.176,.5215,.8655),(.196,.5215,.8655),(.2205,.532,.848),(.2090,.5215,.7925),(-.166,.5215,.7925),(-.176,.5265,.830)],.0022,'chrome_brosse',p,n=6,ferme=True)
    for k in range(7): boite('ail',(.0016,.004,.046),(.2075+.0*k,.520,.826),'plastique',p,(0,.05*k-.15,0),r=0) if k==3 else None
    S=[]
    for x,k in ((-.176,0),(-.15,1),(0,1),(.02,1),(.19,1),(.218,0)):
        S.append([(x,.60,.784),(x,.535,.786),(x*.97,.516,.782),(x*.80+.004,.468,.722),(x*.79+.004,.474,.712),(x*.80,.60,.690)])
    grille('clim_socle',S,'gris_satin',p,bouchons=True,angle=25)
    c=noeud('clim',p,(.0215,.4895,.7515),(-.68,0,0))
    boite('clim_vitre',(.238,.003,.022),(0,-.004,.0225),'noir_laque',c,r=.001)
    cles=['temp','ventil','voir_clair','degivrage_ar','auto_clim','recyclage','ac_max','repartition','off_clim']
    for i,k in enumerate(cles):
        x=(i-4)*.0258; b=noeud('touche_'+k,c,(x,-.004,.0045)); boite('t_'+k,(.0254,.0080,.0118),(0,-.0018,0),'chrome_brosse',b,r=.0022); boite('ts',(.021,.0012,.0014),(0,-.0056,-.0025),'plastique',b,r=0)
        icone('i_'+k,k,.0185,(0,-.0021,.0180),b); 
        boite('temoin_'+k,(.008,.0008,.0016),(0,-.0021,.0095),'temoin_eteint',b,r=0)
    b=noeud('touche_detresse',c,(-.103,-.003,-.0215)); boite('t_detresse',(.031,.007,.026),(0,-.001,0),'gris_satin',b,r=.002); icone('i_detresse','detresse',.020,(0,-.0048,.001),b)
    boite('reglette',(.170,.007,.026),(-.0005,-.004,-.0215),'gris_satin',c,r=.002); boite('reglette2',(.150,.0012,.0032),(-.0005,-.0077,-.0215),'plastique',c,r=0)
    b=noeud('touche_verrou',c,(.102,-.003,-.0215)); boite('t_verrou',(.031,.007,.026),(0,-.001,0),'gris_satin',b,r=.002); icone('i_verrou','verrou',.016,(0,-.0048,-.002),b); boite('temoin_verrou',(.010,.0008,.0016),(0,-.0047,.0090),'temoin_eteint',b,r=0)
    # bouton de démarrage
    d=noeud('bouton_start',p,(-.196,.541,.822),(-.18,0,-.12)); tour('st0',[(0,.004),(.0195,.006),(.021,.003),(.021,-.02)],'chrome',d,n=36,rot=(math.pi/2,0,0)); q=noeud('start_poussoir',d); tour('st1',[(0,.0085),(.0165,.0085),(.0178,.006),(.0178,0)],'noir_laque',q,n=36,rot=(math.pi/2,0,0)); icone('i_start','start',.030,(0,-.0088,0),q)
    boite('st_socle',(.052,.05,.056),(0,.028,0),'plastique',d,r=.008)
    # platine de gauche : My Safety, rhéostat, hauteur des feux
    c=noeud('platine_gauche',p,(-.612,.560,.806),(-.30,0,.05)); boite('plg',(.150,.016,.034),(0,.006,0),'noir_laque',c,r=.004); boite('plg2',(.150,.014,.004),(0,.001,.019),'chrome_brosse',c,r=.001)
    for i,(n,k) in enumerate((('touche_mysafety','mysafety'),('touche_rheostat','rheostat'),('touche_hauteur_feux','hauteur_feux'))):
        b=noeud(n,c,(-.045+i*.044,-.002,-.001)); boite('t',(.040,.007,.025),(0,-.002,0),'plastique',b,r=.002); icone('i',k,.021,(0,-.0058,0),b)
    bandeau_x('trappe_fusibles','bas',-.600,-.340,'plastique_grain',p,8,sel=(2,6),dec=.0035)
    boite('tc_axe',(.052,.030,.016),(.003,.012,.012),'plastique_grain',h,r=.004)
    # console basse
    S=[]
    for y,w,h_ in ((.62,.140,.70),(.575,.132,.645),(.545,.118,.585),(.47,.108,.52),(.42,.104,.505)): pass
    # joues latérales reliant la planche à la console
    for x in (-1,1):
        V=[(.150*x,.62,.70),(.133*x,.55,.70),(.105*x,.545,.585),(.098*x,.40,.560),(.098*x,.36,.558),(.112*x,.36,.555),(.118*x,.55,.560),(.150*x,.64,.62),(.120*x,.36,.26),(.150*x,.64,.26)]
        F=[(0,1,2,7),(2,3,6),(2,6,7),(3,4,5,6),(5,8,9,7,6)]; o=objet('joue',V,F,'plastique_grain',p,lisse=False)
        bm=bmesh.new();bm.from_mesh(o.data)
        for f in bm.faces:
            if f.normal.x*x<0 and f.index in(4,): f.normal_flip()
        bm.to_mesh(o.data);bm.free()
        V=[(.133*x,.55,.70),(.105*x,.545,.585),(.098*x,.40,.560),(.098*x,.40,.505),(.098*x,.56,.505),(.115*x,.60,.70)]; objet('joue_i',V,[(0,1,4,5),(1,2,3,4)],'plastique_grain',p,lisse=False)
    for x in (-1,1):
        S=[]
        for y,w,z in ((.552,.137,.700),(.546,.121,.640),(.540,.107,.590),(.500,.101,.575),(.43,.099,.565),(.405,.098,.562)): S.append([(x*(w+.007),y+.004,z-.004),(x*(w+.005),y-.004,z+.004),(x*(w-.005),y-.005,z+.005),(x*(w-.009),y+.003,z-.004)])
        grille('montant_niche',S,'gris_satin',p,angle=40,inv=x>0)
    for k in range(14): boite('nerv',(.170,.0016,.0010),(0,.410+k*.0105,.5053),'plastique_brillant',p,(0,0,.32),r=0)
    boite('fond_bac',(.20,.20,.01),(0,.48,.500),'plastique_grain',p,r=.002); icone('induction','induction',(.052,.064),(0,.475,.5056),p,(-math.pi/2,0,0)); 
    q=noeud('usb',p,(0,.572,.568),(-.55,0,0)); boite('usb_p',(.206,.010,.074),(0,.002,.030),'gris_satin',q,r=.004); boite('usb_c',(.110,.004,.036),(0,-.0035,.012),'gris_satin',q,r=.004); boite('usb_n',(.082,.006,.022),(0,-.0050,.012),'noir_laque',q,r=.004); icone('usb_i','usb',(.044,.022),(0,-.0083,.012),q)
    # prise 12 V, à gauche des USB (notice Renault, « Prise accessoires »)
    r=noeud('prise_12v',q,(-.079,-.003,.014)); tour('p12',[(0,-.001),(.0095,-.001),(.0100,.0055),(.0125,.0065),(.0140,.0050),(.0145,0)],'noir_laque',r,n=28,rot=(math.pi/2,0,0)); tour('p12_c',[(0,.0022),(.0022,.0018),(.0024,-.001)],'chrome',r,n=14,rot=(math.pi/2,0,0))
    boite('dessous_stack',(.262,.05,.012),(0,.59,.700),'plastique_grain',p,r=0)
    return p

def console(I):
    c=noeud('console',I)
    # caisson + joncs + soufflet
    S=[]
    for y,w,z in ((.405,.100,.560),(.38,.104,.575),(.30,.104,.572),(.2085,.1034,.566),(.0915,.1027,.559),(.0,.102,.553),(-.10,.100,.545),(-.40,.096,.535),(-.52,.092,.50),(-.54,.090,.40)):
        S.append([(-w-.010,y,.25),(-w-.006,y,z-.055),(-w,y,z-.006),(-w+.006,y,z),(w-.006,y,z),(w,y,z-.006),(w+.006,y,z-.055),(w+.010,y,.25)])
    o=grille('cs_caisse',S,'plastique_grain',c,bouchons=True,angle=30,inv=True)
    # ouverture au-dessus des porte-gobelets
    bm=bmesh.new();bm.from_mesh(o.data);L=[f for f in bm.faces if abs(f.calc_center_median().x)<.05 and .1<f.calc_center_median().y<.2 and f.calc_center_median().z>.5];assert len(L)==1;bmesh.ops.delete(bm,geom=L,context='FACES');bm.to_mesh(o.data);bm.free()
    for x in (-1,1): tube('jonc',[(.086*x,.405,.567),(.092*x,.375,.5785),(.092*x,.20,.5700),(.092*x,.02,.5575),(.090*x,-.03,.5530)],.0055,'chrome_brosse',c,n=8,lissage=5)
    tube('jonc_av',[(-.086,.405,.567),(-.06,.412,.569),(.06,.412,.569),(.086,.405,.567)],.0055,'chrome_brosse',c,n=8)
    for t,x,y in ((.168,0,(.405,.2085)),(.168,0,(.0915,.005)),(.0175,-.0753,(.2085,.0915)),(.0175,.0753,(.2085,.0915))): boite('cs_dessus',(t,y[0]-y[1],.006),(x,(y[0]+y[1])/2,.5715+((y[0]+y[1])/2-.205)*.0586),'noir_laque',c,(.0585,0,0),r=.0015)
    l=noeud('levier_vitesse',c,(0,.285,.575)); 
    S=[]
    for h,w in ((0,.052),(.004,.050),(.018,.041),(.030,.043),(.045,.031),(.060,.033),(.078,.020),(.092,.013)): S.append([(a,b,h) for a,b in anneau(w,w*1.05,28,.62)])
    grille('soufflet',S,'cuir',l,ferme_v=True,angle=60); boite('sf_cadre',(.118,.124,.005),(0,0,.0),'plastique_brillant',l,r=.002)
    tour('lv_tige',[(.0085,.07),(.0085,.115)],'chrome_brosse',l,n=18); tour('lv_pom',[(0,.104),(.014,.104),(.0185,.110),(.0225,.128),(.0275,.143),(.0292,.150)],'cuir_volant',l,n=36); tour('lv_bague',[(.0292,.149),(.0306,.152),(.0306,.163),(.0292,.168),(.0272,.171)],'chrome',l,n=40); tour('lv_haut',[(.0274,.170),(.0245,.1765),(.016,.1800),(0,.1812)],'noir_laque',l,n=36); icone('lv_grille','grille6',.036,(0,0,.1822),l,(-math.pi/2,0,0))
    # version automatique : clapet de rangement à la place du levier
    a=noeud('clapet_auto',c); 
    for i in range(4): boite('clp',(.158,.062 if i else .030,.006),(0,(.335,.283,.217,.151)[i],(.5825,.5795,.5755,.5715)[i]),'plastique_grain',a,(.0585,0,0),r=.002)
    # vide-poches / porte-gobelet
    g=noeud('porte_gobelet',c,(0,.150,.560)); 
    for t,q in (((.135,.115,.003),(0,0,-.055)),((.135,.003,.062),(0,.057,-.025)),((.135,.003,.062),(0,-.057,-.025)),((.003,.115,.062),(.067,0,-.025)),((.003,.115,.062),(-.067,0,-.025))): boite('pg',t,q,'plastique',g,r=0)
    tube('pg_c',[(.067*np.sign(a_)*1,b_,.0185) for a_,b_ in ()] or [(-.066,-.056,.012),(.066,-.056,.012),(.066,.056,.0185),(-.066,.056,.0185),(-.066,-.056,.012)],.003,'plastique_brillant',c and g,n=6)
    # deux logements ronds, fond en caoutchouc
    for x in (-.0335,.0335): tour('pg_r',[(.0310,-.0535),(.0315,-.050),(.0315,-.004),(.0325,-.002),(.0333,-.004),(.0333,-.012)],'plastique_grain',g,n=32,loc=(x,0,0)); tour('pg_f',[(0,-.0525),(.029,-.0525),(.0305,-.0535)],'caoutchouc',g,n=24,loc=(x,0,0))
    # frein de parking + AutoHold
    e=noeud('platine_frein',c,(0,.035,.560),(.06,0,0)); boite('pf',(.120,.075,.010),(0,0,.003),'noir_laque',e,r=.003)
    f=noeud('frein_parking',e,(-.020,.014,.010)); boite('fp',(.040,.034,.010),(0,0,.004),'plastique',f,(.12,0,0),r=.0025); boite('fp_l',(.040,.010,.012),(0,.021,.006),'chrome',f,(.35,0,0),r=.003); boite('temoin_frein',(.020,.003,.0015),(0,.011,.0098),'temoin_eteint',f,(.12,0,0),r=0); icone('i_frein','frein_p',.020,(0,-.004,.0098),f,(-math.pi/2+.12,0,0))
    h=noeud('autohold',e,(.026,.014,.010)); boite('ah',(.034,.034,.008),(0,0,.003),'plastique',h,(.12,0,0),r=.002); icone('i_hold','autohold',.018,(0,-.001,.0078),h,(-math.pi/2+.12,0,0))
    # accoudoir
    b=noeud('accoudoir',c,(0,-.37,.600)); S=[]
    for y,w,z0,z1 in ((.375,.055,.040,.052),(.365,.072,.026,.064),(.33,.080,.014,.070),(.15,.082,.010,.070),(0,.082,.006,.066),(-.03,.076,.010,.058)): S.append([(a,y,(z0+z1)/2+b_) for a,b_ in anneau(w,(z1-z0)/2,24,.4,.5)])
    grille('acc',S,'cuir',b,ferme_v=True,bouchons=True,angle=60); boite('acc_corps',(.15,.30,.09),(0,-.27,.575),'plastique_grain',c,r=.01)
    return c

def volant(I):
    base=noeud('colonne',I,(XC,.60,.848)); boite
    S=[]
    for y,w,h,z in ((-.02,.080,.040,.008),(-.10,.078,.041,.010),(-.150,.070,.039,.012),(-.158,.050,.028,.012)): S.append([(a,y,z+b_) for a,b_ in anneau(w,h,28,.6)])
    grille('col',S,'plastique_grain',base,ferme_v=True,bouchons=True,angle=45)
    l=noeud('levier_colonne',base,(-.015,-.075,-.034),(.35,0,0)); boite('lc',(.020,.10,.012),(0,-.03,0),'plastique',l,r=.004); boite('lc2',(.070,.022,.014),(0,-.080,0),'plastique',l,r=.006)
    # commodo gauche (éclairage)
    def commodo(nom,s):
        k=noeud(nom,base,(.066*s,-.105,.060)); b=noeud(nom+'_corps',k,(0,0,0),(0,-.16*s if s<0 else .16*-1*-1*-1,0)); b.rotation_euler=(0,-.17*s,-.12*s)
        S=[]
        for t,h,d in ((0,.010,.012),(.022,.0115,.012),(.040,.016,.012),(.050,.0175,.0125),(.118,.0165,.0125)): S.append([(t*s,b_*1,a+.0) for a,b_ in anneau(h,d,24,.7)])
        grille(nom+'_c',S,'plastique',b,ferme_v=True,bouchons=True,angle=40)
        return k,b
    def crans(rb,s,t0,t1,r_,n=26):
        # nervures sur le tour, sauf sur la face avant qui porte les pictogrammes
        for (bb,a),(b2,a2) in zip(anneau(r_,r_*.80,n,.8),anneau(r_,r_*.80,n,.8)[1:]+anneau(r_,r_*.80,n,.8)[:1]):
            y,z=(a+a2)/2,(bb+b2)/2
            if y<-.0095: continue
            boite('cran',(t1-t0,.0016,.0016),(s*(t0+t1)/2,y*1.012,z*1.012),'plastique_brillant',rb,(math.atan2(z,y),0,0),r=0)
    def jonc(rb,s,t,r_): grille('jonc_c',[[(s*(t+d),b_*k,a*k) for a,b_ in anneau(r_,r_*.80,28,.8)] for d,k in ((-.0011,1.0),(-.0008,1.03),(.0008,1.03),(.0011,1.0))],'chrome_brosse',rb,ferme_v=True,angle=50,inv=s>0)
    k,b=commodo('commodo_feux',-1)
    rb=noeud('bague_feux',b,(-.120,0,0)); S=[[(-t,b_,a) for a,b_ in anneau(r_,r_*.80,28,.8)] for t,r_ in ((0,.0163),(.030,.0160),(.031,.0166),(.047,.0163),(.0475,.0140),(.053,.0135))]; grille('bf',S,'plastique',rb,ferme_v=True,bouchons=True,angle=40)
    crans(rb,-1,.0335,.0455,.0167); jonc(rb,-1,.0016,.0166); boite('bf_bout',(.0016,.010,.012),(-.0533,0,0),'noir_laque',rb,r=.0006)
    icone('i_bague','bague_feux',(.027,.029),(-.0165,-.0137,0),rb)
    boite('bf_rep',(.003,.0006,.004),(-.113,-.0131,.006),'marque_blanche',b,r=0)
    m=noeud('molette_brouillard',b,(-.083,-.012,0)); boite('mb',(.020,.006,.022),(0,0,0),'plastique_brillant',m,r=.002); [boite('mb_c',(.0195,.0012,.0011),(0,-.0032,z_*.0030),'plastique',m,r=0) for z_ in (-3,-1,1,2,3)]; boite('mb2',(.012,.001,.002),(0,-.0032,-.005),'marque_blanche',m,r=0)
    icone('i_brouillard','brouillard_ar_cmd',(.013,.013),(-.064,-.0131,-.006),b); icone('i_mauvais','mauvais_temps',(.013,.013),(-.064,-.0131,.008),b); icone('i_cligno','fleches',(.023,.0125),(-.043,-.0131,0),b); boite('sep_c',(.0012,.0006,.020),(-.0565,-.0131,0),'chrome_sombre',b,r=0)
    k,b=commodo('commodo_essuie',1)
    rb=noeud('bague_essuie_ar',b,(.120,0,0)); S=[[(t,b_,a) for a,b_ in anneau(r_,r_*.80,28,.8)] for t,r_ in ((0,.0163),(.022,.0160),(.023,.0166),(.040,.0163),(.0405,.0140),(.046,.0135))]; grille('be',S,'plastique',rb,ferme_v=True,bouchons=True,angle=40,inv=True)
    crans(rb,1,.0255,.0385,.0167); jonc(rb,1,.0016,.0166); boite('be_bout',(.0016,.010,.012),(.0463,0,0),'noir_laque',rb,r=.0006)
    icone('i_bar','bague_essuie_ar',(.018,.026),(.011,-.0137,0),rb); boite('be_rep',(.003,.0006,.004),(.115,-.0131,.0),'marque_blanche',b,r=0)
    m=noeud('molette_essuie',b,(.090,-.012,0)); boite('me',(.016,.006,.022),(0,0,0),'plastique_brillant',m,r=.002); [boite('me_c',(.0155,.0012,.0011),(0,-.0032,z_*.0030),'plastique',m,r=0) for z_ in (-3,-2,2,3)]; boite('me2',(.010,.001,.002),(0,-.0032,0),'marque_blanche',m,r=0)
    icone('i_essuie','essuie_pos',(.022,.030),(.062,-.0132,0),b)
    # satellite audio + sélecteur auto
    s_=noeud('satellite_audio',base,(.088,-.110,-.012),(0,0,.15)); boite('sat',(.052,.040,.044),(.016,.01,0),'plastique',s_,r=.008); icone('i_sat','satellite',(.034,.034),(.012,-.0106,0),s_); tour('sat_m',[(0,-.0135),(.0100,-.0135),(.0108,-.0125),(.0108,.0125),(.0100,.0135),(0,.0135)],'plastique_brillant',s_,n=28,loc=(.040,.004,0)); [boite('sat_s',(.0012,.0012,.0235),(.040+.0109*math.cos(a_),.004+.0109*math.sin(a_),0),'chrome_sombre',s_,(0,0,a_),r=0) for a_ in np.linspace(0,2*math.pi,18,endpoint=False)]
    a=noeud('selecteur_auto',base,(.070,-.100,.085),(0,-.55,0)); boite('sa1',(.095,.012,.016),(.045,0,0),'plastique',a,r=.005); boite('sa2',(.055,.018,.024),(.112,-.002,0),'noir_laque',a,r=.005); boite('sa3',(.004,.016,.020),(.140,-.002,0),'chrome',a,r=.0015); icone('i_prnd','prnd',(.026,.024),(.100,-.0113,0),a,(0,.55,0))
    # volant
    v0=noeud('volant_axe',I,(XC,.425,.900),(-.40,0,0)); v=noeud('volant',v0)
    n=96; P=[]
    for i in range(n):
        a=2*math.pi*i/n; c,s=math.cos(a),math.sin(a); r=1/((abs(c)/.1655)**2.45+(abs(s)/.160)**2.45)**(1/2.45); z=r*s
        if z<-.128: z=-.128+(z+.128)*.66
        P.append((r*c,-.004*(z/.17)**2,z))
    # jante à section ovale en cuir lisse, quatre raccords, couture sellier
    P=np.array(P); T=np.roll(P,-1,0)-np.roll(P,1,0); T/=np.linalg.norm(T,axis=1)[:,None]; S=[];C1=[]
    def section(i,k=1.0,m=22):
        y=np.array([0,-1,0]); r=np.cross(T[i],y); r/=np.linalg.norm(r); a=abs(math.degrees(math.atan2(P[i][2],P[i][0]))); a=min(a,180-a); g=1+.13*math.exp(-((a-38)/13)**2)*(P[i][2]>0)
        return [P[i]+r*.0185*g*k*math.cos(b_)+y*.0168*k*math.sin(b_) for b_ in np.linspace(0,2*math.pi,m,endpoint=False)],r,g
    for i in range(n):
        s_i,r,g=section(i); S.append(s_i); e_=1 if np.dot(r,P[i])<0 else -1; C1.append(P[i]+r*e_*.0187*g)
    grille('v_jante',S,'cuir_volant',v,ferme_u=True,ferme_v=True,angle=60)
    for i in (12,36,59,85): # raccords des pièces de cuir
        A=np.array(section(i,1.004)[0]); d=T[i]*.0009; grille('v_joint',[A-d,A+d],'noir_mat',v,ferme_v=True)
    for i in range(0,n):
        if 13<=i<36 or 60<=i<85: continue
        a,b_=C1[i],C1[(i+1)%n]
        for k in range(2):
            p0=a+(b_-a)*(k/2); p1=a+(b_-a)*((k+.72)/2); y=np.array([0,.0026*(1 if k%2 else -1),0]); tube('cout',[p0+y,p1-y],.0006,'couture',v,n=3,bouts=False)
    # moyeu hexagonal à grain technique, jupe en dessous
    hx=[(-.041,.063),(.041,.063),(.064,.046),(.081,.014),(.080,-.010),(.064,-.050),(.045,-.076),(-.045,-.076),(-.064,-.050),(-.080,-.010),(-.081,.014),(-.064,.046)]
    k=noeud('klaxon',v,(0,-.018,0))
    H_=np.array(hx); H_=np.concatenate([[H_[i]*.86+H_[i-1]*.14,H_[i]*.96+(H_[i-1]+H_[(i+1)%12])*.02,H_[i]*.86+H_[(i+1)%12]*.14] for i in range(12)]); S=[]
    for f,y in ((1.0,.026),(1.0,-.002),(.985,-.0075),(.95,-.0112),(.80,-.0150),(.50,-.0180),(.02,-.0192)): S.append([(a*f,y,b_*f) for a,b_ in H_])
    grille('k_pad',S,'airbag',k,ferme_v=True,angle=38); logo('k_logo',.052,'chrome_brosse',k,Matrix.Translation((0,-.0180,.008)),.0020); icone('k_airbag','airbag_txt',(.022,.008),(0,-.0168,-.052),k,(-.06,0,0))
    S=[]
    for f,y in ((1.0,.040),(1.05,.010),(1.04,-.004),(.99,-.008)): S.append([(a*f*(.90 if b_<0 else 1),y,b_*f-(.006 if b_<0 else 0)) for a,b_ in H_])
    grille('k_jupe',S,'plastique',v,ferme_v=True,angle=40)
    # platines noir laqué à liseré chromé, posées sur la jante
    w=noeud('platines',v,(0,-.0075,0))
    for s in (-1,1):
        pts=[(.070*s,.031),(.150*s,.0275),(.166*s,.021),(.1745*s,-.020),(.166*s,-.0265),(.076*s,-.0265)]; prisme('br',pts,.018,'noir_laque',w,Matrix.Translation((0,.004,0)),r=.003)
        tube('br_ch',[(.084*s,-.0148,-.0262),(.164*s,-.0148,-.0262),(.1735*s,-.0145,-.0205),(.1655*s,-.0145,.0205),(.150*s,-.0148,.0272)],.0014,'chrome_brosse',w,n=6)
        for x_ in (.137,): boite('br_sep',(.0012,.0010,.040),(x_*s,-.0144,-.001),'chrome_sombre',w,r=0)
        for dx_,dz_,w_,h_ in ((0,.0080,.0215,.0008),(0,-.0070,.0215,.0008),(-.0108,.0005,.0008,.0150),(.0108,.0005,.0008,.0150)): boite('br_cad',(w_,.0011,h_),(.108*s+dx_,-.0146,dz_),'chrome_brosse',w,r=0)
        for z_ in (.0,): boite('br_sep',(.013,.0010,.0010),(.124*s,-.0144,z_),'plastique_metal',w,r=0); boite('br_sep',(.013,.0010,.0010),(.092*s,-.0144,z_),'plastique_metal',w,r=0)
    def bt(nom,cle,x,z,w_,h,ic=None):
        b_=noeud(nom,w,(x,-.0135,z)); boite('b_'+nom,(w_,.003,h),(0,0,0),'noir_laque',b_,r=.0010); icone('i_'+nom,cle,ic or min(w_,h)*.92,(0,-.0019,0),b_); return b_
    for s in (-1,1): b_=noeud('vm',w,(.153*s,-.0150,-.001)); boite('vmb',(.026,.0042,.0065),(0,0,0),'chrome_brosse',b_,r=.0018)
    bt('vol_set_plus','set_plus',-.151,.0125,.024,.0145,(.022,.011)); bt('vol_set_moins','set_moins',-.154,-.0150,.024,.0145,(.022,.011))
    bt('vol_panneau','panneau_v',-.122,.0165,.020,.0145); bt('vol_mode','limiteur',-.096,.0165,.020,.0145); bt('vol_adas','adas',-.108,.0005,.019,.0145); bt('vol_res','res',-.122,-.0165,.020,.0130,(.017,.010)); bt('vol_zero','zero',-.096,-.0165,.020,.0130)
    bt('vol_tel','tel',.096,.0165,.020,.0145); bt('vol_micro','micro',.122,.0165,.020,.0145); bt('vol_ok','ok',.108,.0005,.019,.0145); bt('vol_favori','etoile',.096,-.0165,.020,.0130); bt('vol_source','source',.122,-.0165,.020,.0130)
    bt('vol_haut','haut',.151,.0125,.024,.0145); bt('vol_bas','bas',.154,-.0150,.024,.0145)
    # branche basse laquée
    prisme('br_bas',[(-.0355,-.072),(.0355,-.072),(.0300,-.1535),(-.0300,-.1535)],.020,'noir_laque',v,Matrix.Translation((0,-.002,0)),r=.003)
    for s in (-1,1): tube('br_bas_ch',[(.0352*s,-.0205,-.076),(.0298*s,-.0205,-.151)],.0011,'chrome_brosse',v,n=5)
    return v

def pedales(I):
    p=noeud('pedalier',I)
    def ped(nom,x,z,w,h,y,m='caoutchouc'):
        q=noeud(nom,p,(x,.86,.62)); a=noeud(nom+'_p',q,(0,y-.86,z-.62),(-.55,0,0)); boite(nom+'_s',(w,.012,h),(0,0,0),m,a,r=.005)
        for k in range(4): boite('st',(w*.80,.004,.006),(0,-.007,(k-1.5)*h*.21),'caoutchouc2',a,r=.0015)
        tube(nom+'_b',[(0,-.02,-.02),(0,.0,-.12),(0,y-.86+.030,z-.62+.030),(0,y-.86+.010,z-.62)],.007,'noir_mat',q,n=8,lissage=4)
    ped('pedale_embrayage',-.485,.385,.062,.058,.735); ped('pedale_frein',-.375,.385,.075,.058,.735); ped('pedale_accelerateur',-.268,.365,.046,.115,.760)
    boite('repose_pied',(.075,.02,.20),(-.612,.735,.355),'caoutchouc',p,(-.75,0,0),r=.006)

def siege(nom,I,loc,cote):
    s=noeud(nom,I,loc)
    def boud(u): return math.exp(-((abs(u)-.80)/.20)**2)
    # assise
    S=[]; prof=[(.305,.0,.62,.050),(.295,.022,.72,.095),(.26,.036,.82,.120),(.18,.030,.95,.135),(.05,.012,1.0,.135),(-.10,.0,1.0,.13),(-.22,.004,.98,.12),(-.25,.0,.92,.09)]
    U=np.linspace(-1,1,25)
    for y,z,b_,ep in prof:
        w=.255-(.03 if y>.28 else 0); r=[(u*w,y,z+.046*b_*boud(u)-.055*max(0,abs(u)-.86)/.14*1.0) for u in U]; r+= [(w*.96,y,z-ep*.75),(w*.80,y,z-ep),(-w*.80,y,z-ep),(-w*.96,y,z-ep*.75)]; S.append(r)
    grille(nom+'_assise',[spline(r_,1,True) for r_ in S],'sellerie_cote',s,ferme_v=True,bouchons=True,angle=70)
    def insert(n,f,w,L,m,par=None):
        G=[[ (lambda q:(q[0],q[1],q[2]))(f(u,t)) for u in np.linspace(-1,1,13)] for t in np.linspace(0,1,L)]; V=np.array(G).reshape(-1,3); uv=[((u+1)/2,t) for t in np.linspace(0,1,L) for u in np.linspace(-1,1,13)]; F=[(i*13+j,i*13+j+1,(i+1)*13+j+1,(i+1)*13+j) for i in range(L-1) for j in range(12)]
        return objet(n,V,F,m,par or s,uv=uv,angle=70)
    ya=np.array([p_[0] for p_ in prof[::-1]]); za=np.array([p_[1] for p_ in prof[::-1]]); ba=np.array([p_[2] for p_ in prof[::-1]])
    def fa(u,t):
        y=-.20+t*.478; w=.150+.010*t; bord=max(abs(u),abs(2*t-1))**8; return (u*w,y,np.interp(y,ya,za)+.046*np.interp(y,ya,ba)*boud(u*w/.255)+.0075*(1-bord)-.002)
    insert(nom+'_ins_a',fa,.15,12,'sellerie_centre')
    # dossier
    d=noeud(nom+'_dossier',s,(0,-.205,.02),(-.36*-1*-1,0,0)); d.rotation_euler=(.38,0,0)
    pd_=[(.0,.235,.10,.3),(.06,.245,.115,.7),(.16,.250,.120,1.0),(.28,.250,.120,1.05),(.40,.243,.115,.9),(.48,.225,.105,.55),(.545,.185,.085,.30),(.585,.140,.060,.1),(.60,.105,.030,0)]
    S=[]
    for h,w,ep,b_ in pd_:
        r=[(u*w,.052*b_*boud(u)-.035*max(0,abs(u)-.86)/.14+.012*math.sin(h*5),h) for u in U]+[(w*.98,-ep*.6,h),(w*.82,-ep,h),(-w*.82,-ep,h),(-w*.98,-ep*.6,h)]; S.append(r)
    grille(nom+'_dos',S,'sellerie_cote',d,ferme_v=True,bouchons=True,angle=70)
    ha=[p_[0] for p_ in pd_]; wa=[p_[1] for p_ in pd_]; bb=[p_[3] for p_ in pd_]
    def fd(u,t):
        h=.03+t*.47; w=.150-.018*t; W=np.interp(h,ha,wa); bord=max(abs(u),abs(2*t-1))**8; return (-u*w,.052*np.interp(h,ha,bb)*boud(u*w/W)+.012*math.sin(h*5)+.0075*(1-bord)-.002,h)
    insert(nom+'_ins_d',fd,.15,12,'sellerie_centre',d)
    # surpiqûres
    for sg in (-1,1):
        tube('sur',[(.158*sg,y,np.interp(y,ya,za)+.046*np.interp(y,ya,ba)*boud(.158/.255)+.001) for y in np.linspace(-.19,.27,14)],.0011,'couture',s,n=4,bouts=False)
        tube('sur',[(.150*sg,.052*np.interp(h,ha,bb)*boud(.150/np.interp(h,ha,wa))+.012*math.sin(h*5)+.001,h) for h in np.linspace(.04,.50,14)],.0011,'couture',d,n=4,bouts=False)
    # appuie-tête
    a=noeud(nom+'_appuitete',d,(0,-.035,.60)); 
    for x in (-.055,.055): tube('tige',[(x,0,-.02),(x,0,.10)],.006,'chrome',a,n=10); boite('guide',(.024,.022,.010),(x,0,.004),'plastique',a,r=.004)
    S=[]
    for h,w,y0,y1 in ((.052,.095,-.010,.020),(.058,.118,-.030,.040),(.085,.132,-.040,.056),(.13,.135,-.042,.060),(.175,.125,-.040,.052),(.205,.108,-.030,.036),(.214,.085,-.012,.015)): S.append([(p_[0],(y0+y1)/2+p_[1],h) for p_ in anneau(w,(y1-y0)/2,28,.55,.7)])
    grille(nom+'_at',S,'sellerie_cote',a,ferme_v=True,bouchons=True,angle=70)
    b_=noeud(nom+'_bouton_at',d,(.070*cote,-.035,.606)); boite('bat',(.012,.016,.009),(0,0,0),'plastique_brillant',b_,r=.003)
    # socle, glissières, commandes
    boite('socle',(.40,.44,.07),(0,.0,-.155),'plastique',s,r=.015)
    for x in (-.19,.19): boite('rail',(.035,.62,.025),(x,.02,-.262),'noir_mat',s,r=.003); boite('pat',(.03,.05,.09),(x,.18,-.215),'noir_mat',s,r=.003); boite('pat',(.03,.05,.09),(x,-.16,-.215),'noir_mat',s,r=.003)
    boite('carter',(.022,.40,.085),(.262*cote,-.03,-.085),'plastique',s,r=.012)
    q=noeud(nom+'_reglage_hauteur',s,(.281*cote,.05,-.075)); boite('rh',(.014,.15,.022),(0,.0,0),'plastique_brillant',q,(.06,0,0),r=.006)
    q=noeud(nom+'_reglage_dossier',s,(.281*cote,-.16,-.065)); tour('rd',[(0,.016),(.026,.015),(.030,.010),(.030,0)],'plastique_brillant',q,n=20,rot=(0,math.pi/2*cote,0))
    q=noeud(nom+'_reglage_longueur',s,(0,.30,-.165)); tube('rl',[(-.15,-.06,0),(-.145,.02,0),(.145,.02,0),(.15,-.06,0)],.007,'noir_mat',q,n=8)
    # boucle
    q=noeud(nom+'_boucle',s,(-.268*cote,-.13,.018),(-.15,0,0)); boite('bc',(.022,.034,.075),(0,0,0),'plastique',q,r=.005); boite('bc_r',(.018,.028,.012),(0,.002,.035),'rouge_boucle',q,r=.003)
    return s

def ceinture(nom,I,x,loc):
    """Ceinture avant : version rangée le long du montant, et version bouclée."""
    s=1 if x>0 else -1; h=(.640*s,-.285,1.10); 
    q=noeud('ancrage_'+nom,I,h); boite('anc',(.018,.045,.085),(.012*s,0,0),'plastique',q,r=.007); boite('anc_f',(.012,.050,.012),(-.002*s,.0,-.012),'chrome',q,r=.004)
    def sangle(n,P,parent,w=.046,larg=None):
        P=spline(np.array(P),8); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; S=[]
        L=np.array(larg) if larg is not None else None
        for i,p_ in enumerate(P):
            l=L[0]*(1-i/(len(P)-1))+L[1]*i/(len(P)-1); l=l-T[i]*np.dot(l,T[i]); l/=np.linalg.norm(l); S.append([p_-l*w/2,p_+l*w/2])
        o=grille(n,S,'sangle',parent); epaisseur(o,.0014,0); return o
    a=noeud('ceinture_libre_'+nom,I); sangle('sl',[(.634*s,-.285,1.085),(.655*s,-.275,.80),(.672*s,-.27,.42)],a,larg=[(0,1,0),(0,1,0)]); t=noeud('pene_'+nom,a,(.640*s,-.283,.80)); boite('pn',(.008,.050,.030),(0,0,0),'plastique',t,r=.003); boite('pn2',(.003,.028,.035),(0,0,-.03),'chrome',t,r=.001)
    b=noeud('ceinture_mise_'+nom,I); X0=loc[0]; bx=X0-.262*s
    sangle('sm',[(.634*s,-.285,1.085),(X0+.135*s,-.185,1.045),(X0+.06*s,-.035,.93),(X0-.06*s,.030,.76),(X0-.18*s,-.02,.62),(bx,-.135,.595)],b,larg=[(0,1,0),(.55*s,.0,.8)])
    sangle('sb',[(bx,-.135,.590),(X0-.12*s,.05,.605),(X0,.095,.615),(X0+.14*s,.04,.60),(X0+.285*s,-.12,.50)],b,larg=[(0,-.4,1),(0,-.4,1)])
    boite('pnm',(.012,.032,.030),(bx,-.140,.600),'plastique',b,r=.004)

def arriere(I):
    b=noeud('banquette',I)
    U=np.linspace(-1,1,49); S=[]
    f=lambda u:.012*math.cos(u*math.pi*3)*0-.018*math.exp(-((abs(u)-.0)/.10)**2)*-1+.016*math.exp(-((abs(u)-.93)/.06)**2)
    for y,z,ep in ((-.38,-.030,.06),(-.40,.0,.11),(-.46,.018,.14),(-.58,.010,.14),(-.72,-.012,.13),(-.86,-.025,.12),(-.90,-.030,.09)):
        S.append([(u*.655,y,.535+z+f(u)-.04*max(0,abs(u)-.95)/.05) for u in U]+[(.64,y,.535+z-ep),(-.64,y,.535+z-ep)])
    grille('bq_assise',S,'sellerie_cote',b,ferme_v=True,bouchons=True,angle=70)
    def ins(n,parent,F_,m='sellerie_centre',k=13):
        G=np.array([[F_(u,t) for u in np.linspace(-1,1,k)] for t in np.linspace(0,1,k)]).reshape(-1,3); objet(n,G,[(i*k+j,i*k+j+1,(i+1)*k+j+1,(i+1)*k+j) for i in range(k-1) for j in range(k-1)],m,parent,uv=[((u+1)/2,t) for t in np.linspace(0,1,k) for u in np.linspace(-1,1,k)],angle=70)
    ya=[-.90,-.86,-.72,-.58,-.46,-.40,-.38]; za=[-.030,-.025,-.012,.010,.018,.0,-.030]
    for sx in (-1,1): ins('bq_ins',b,lambda u,t,sx=sx:(.385*sx+u*.170,-.84+t*.42,.535+np.interp(-.84+t*.42,ya,za)+f((.385*sx+u*.17)/.655)+.007*(1-max(abs(u),abs(2*t-1))**8)-.001))
    # dossiers 60/40
    for nom,x0,x1 in (('dossier_40',-.655,-.150),('dossier_60',-.146,.655)):
        if nom=='dossier_40': x0,x1=.150,.655
        else: x0,x1=-.655,.146
        d=noeud(nom,b,(0,-.875,.50),(.34,0,0)); S=[]
        xs=np.linspace(x0,x1,30)
        for h,ep,o in ((.0,.06,0),(.03,.09,.012),(.15,.10,.022),(.30,.10,.020),(.42,.10,.010),(.50,.09,.0),(.535,.06,-.012),(.545,.03,-.03)):
            S.append([(x,o+.014*math.exp(-((abs(x)-.60)/.05)**2)-.012*math.exp(-((abs(x)-.17)/.05)**2)-(.02 if x in (xs[0],xs[-1]) else 0),h) for x in xs]+[(x1-.01,-ep,h),(x0+.01,-ep,h)])
        grille('bq_'+nom,S,'sellerie_cote',d,ferme_v=True,bouchons=True,angle=70)
        o_=lambda h:np.interp(h,[0,.03,.15,.30,.42,.5],[0,.012,.022,.020,.010,0])
        cx=.385 if nom=='dossier_40' else -.385; ins('bq_insd',d,lambda u,t:(cx-u*.150,o_(.07+t*.37)+.007*(1-max(abs(u),abs(2*t-1))**8)+.001,.07+t*.37))
        for x in ([.385] if nom=='dossier_40' else [-.385,0]):
            a=noeud('appuitete_ar_'+('d' if x>0 else 'g' if x<0 else 'c'),d,(x,-.045,.535)); w=.125 if x else .10
            for q in (-.05,.05): tube('tige',[(q,0,-.02),(q,0,.05)],.005,'chrome',a,n=8)
            S=[[(p_[0],.008+p_[1],h) for p_ in anneau(w*k,e*.040,24,.5,.7)] for h,k,e in ((.012,.86,.4),(.018,.97,.85),(.06,1,1),(.12,.97,.95),(.150,.88,.6),(.155,.78,.3))]; grille('ata',S,'sellerie_cote',a,ferme_v=True,bouchons=True,angle=70)
    # boucles et Isofix
    for x in (-.185,-.10,.155): q=noeud('boucle_ar',b,(x,-.845,.535),(.25,0,0)); boite('ba',(.022,.022,.06),(0,0,0),'plastique',q,r=.004); boite('ba_r',(.018,.018,.010),(0,0,.029),'rouge_boucle',q,r=.002)
    for i,x in enumerate((-.525,-.245,.245,.525)): q=noeud(f'isofix_{i}',b,(x,-.842,.548),(-.34,0,0)); boite('if',(.052,.010,.046),(0,0,0),'plastique',q,r=.004); icone('if_i','isofix',.034,(0,.0056,0),q,(0,0,math.pi)); 
    for s in (-1,1):
        P=[(.535*s,-1.03,1.10),(.555*s,-.93,.85),(.575*s,-.83,.565)]; P=spline(np.array(P),6); S=[[p_-np.array([.023,0,0]),p_+np.array([.023,0,0])] for p_ in P]; o=grille('sangle_ar',S,'sangle',b); epaisseur(o,.0014,0)
    return b

def surface_porte(B,S_,pt):
    """Face intérieure des portes : garniture basse, puis panneau haut qui rejoint sans marche l'appui de vitre."""
    Y=np.linspace(-1.20,.95,87); X0=[];XH=[];ZH=[]
    for y in Y:
        u,v=S_((y,1.3)); a=B.points([u],[B.W[-1]])[0]; n=B.normales([u],[B.W[-1]])[0]; X0.append(float(pt(B,S_,(y,.74))[0][0])-.085); XH.append(a[0]-.070); ZH.append(a[2]-.070)
    def f(y,z):
        x=float(pt(B,S_,(y,z))[0][0])-.085
        if z<=.74: return x
        x0,xh,zh=(float(np.interp(y,Y,q)) for q in (X0,XH,ZH)); t=min(1,(z-.74)/(zh-.74)); return min(x-.002,x0+(xh-x0)*(t*t*(3-2*t)*.6+t*.4))
    f.zh=lambda y: float(np.interp(y,Y,ZH)); return f
def XF(y,z): return _xi(y,min(max(z,.31),.86))-.005
def flancs(I,N,B,pt,S_,H):
    """Raccord continu entre planche, porte, bas de caisse et tablier (photos d'une Clio 6), avec joint de porte et manette du capot."""
    # gorge sombre entre le dessus de planche et le bas du pare-brise
    S=[]
    for c in np.linspace(4.45,0,46):
        p_=H.points([float(np.interp(c,range(13),H.tu))],[0])[0]; yb=min(p_[1]-.045,1.045); xb=min(larg_planche(yb)+.004,p_[0]); S.append([(p_[0]*.985,p_[1]-.010,p_[2]-.006),((p_[0]+xb)/2,(p_[1]+yb)/2,min(p_[2],.975)-.020),(xb,yb,.962),(xb*.985,yb-.012,.974)])
    S=S+[[(-q[0],q[1],q[2]) for q in l] for l in S[::-1][1:]]; grille('gorge',S,'plastique',I,angle=60)
    f=noeud('flancs',I); prof=[]
    for cle in ('bas','rouleau','bande'): prof+=[(z,y) for y,z in spline(np.array(PROFIL[cle]),3)]
    prof.sort(); PZ=[a for a,_ in prof]; PY=[b+recul(.735) for _,b in prof]
    bas=lambda z: float(np.interp(z,[.25,.285,.30,.325,.35,.38,.41,.575,.62,.66,.70],[-.16,.06,.20,.36,.445,.485,.50,.50,.565,.655,.70]))
    yr=lambda z: bas(z) if z<.68 else max(float(np.interp(z,PZ,PY))+.010,.60)
    for x in (-1,1):
        # bouts de planche prolongés jusqu'à la porte, dans la même matière
        for cle,m in (('bas','plastique_grain'),('rouleau','chine'),('bande','rainure')):
            S=[]
            for y,z in spline(np.array(PROFIL[cle]),3):
                y+=recul(.735); xe=XF(y,z); S.append([(x*(.728+(xe-.728)*t),y+.016*t**3,z) for t in (0,.25,.5,.75,.92,1)])
            grille('bout_'+cle,S,m,f,angle=60,inv=x<0)
        # garniture : flanc contre la porte, arête arrondie, pan coupé, paroi du repose-pied
        Z=[.25,.285,.30,.312,.325,.338,.35,.365,.385,.41,.44,.47,.50,.525,.545,.575,.60,.62,.64,.66,.68,.70,.73,.76,.79,.82,.85,.88,.91,.94,.965]; S=[]
        for z in Z:
            r=yr(z); xe=XF(max(r,.0),z); k=float(np.interp(z,[.68,.72],[1,0])); ym=float(np.interp(z,[.85,.88,.91,.94,.965],[.935,.89,.82,.75,.70])); a=np.array([(XF(.50,.465) if .35<=z<=.575 else xe)-.034,r+.0025]); b=np.array([.690,r+.088]); C=[(XF(min(.90,ym),z),ym),(XF(min(r+.15,ym),z),min(r+.15,ym)),(xe,r+.03),(xe-.002,r+.010),(xe-.008,r+.002),(xe-.017,r)]
            C+=[tuple(a+(b-a)*t) for t in (0,.44,.80,1)]+[(.684,r+.110),(.682,.935)]
            if k<1: C=C[:6]+[(xe-.02,min(ym,r+.002+.05*i)) for i in range(1,7)]
            S.append([(x*p,q,z) for p,q in C])
        o=grille('garniture_pied',S,'plastique_grain',f,angle=48,inv=x<0)
        tube('joint_porte',[(x*(XF(max(yr(z),0),z)+.001),yr(z)+.012,z) for z in Z[2:]],.0075,'caoutchouc',f,n=8,lissage=2)
        if x<0:
            r=.50; xe=XF(r,.465); a=np.array([xe-.034,r+.0025]); b=np.array([.690,r+.088]); L=float(np.linalg.norm(b-a)); d=(b-a)/L; c=a+(b-a)*.62; w=.36*L/2
            bm=bmesh.new();bm.from_mesh(o.data);K=[]
            for q in bm.faces:
                m=q.calc_center_median()
                if .385<m.z<.545 and abs(np.dot(np.array([-m.x,m.y])-c,d))<w*.8 and abs(np.cross(d,np.array([-m.x,m.y])-c))<.004: K.append(q)
            assert len(K)==6,len(K); bmesh.ops.delete(bm,geom=K,context='FACES');bm.to_mesh(o.data);bm.free()
            g=noeud('montant_pied_g',f,(-c[0],c[1],.465),(0,0,math.atan2(d[1],-d[0])))
            boite('mp_f',(2*w+.008,.003,.170),(0,.027,0),'noir_mat',g,r=0)
            for u in (-1,1): boite('mp_j',(.003,.028,.168),(u*(w+.0010),.0135,0),'plastique',g,r=0); boite('mp_j',(2*w+.004,.028,.003),(0,.0135,u*.0812),'plastique',g,r=0)
            h=noeud('tirette_capot',g,(0,.012,.070)); k=w/.0185
            prisme('tc',[(-.004*k,.004),(.0145*k,.004),(.0145*k,-.140),(-.0145*k,-.140),(-.0145*k,-.114),(-.004*k,-.100)],.014,'plastique',h,Matrix.Translation((0,.006,0)),r=.003,seg=3); icone('i_capot','capot',.016,(.0052*k,-.0083,-.052),h)

def portes_int(N,B,H,pt,S_):
    def dans(o,p): o.parent=p; o.data.transform(monde(p).inverted()); return o
    for s,x in (('g',-1),('d',1)):
        for a,(y0,y1) in (('av',(-.14,.80)),('ar',(-.93,-.28))):
            p=N[('pav_' if a=='av' else 'par_')+s]; c=np.array(p.location); inv=(lambda q:np.array(q)-c)
            xi=_xi
            # garniture d'une seule surface, du bas de porte à l'appui de vitre
            S=[]; ZB=[.262,.285,.42,.45,.585,.70,.72,.78,.93,1.03]
            av0=[.866,.868,.880,.883,.892,.899,.901,.901,.896,.890]; av1=[-.146,-.150,-.175,-.180,-.190,-.198,-.200,-.205,-.216,-.222]; ar1=[-.858,-.860,-.885,-.892,-.955,-1.070,-1.090,-1.145,-1.176,-1.183]
            for t in np.linspace(0,1,34):
                R_=[]; bord=t in (0,1)
                for k in np.linspace(0,1,26):
                    f0,f1=(av0,av1) if a=='av' else ([q-.006 for q in av1],ar1); z0=.300; zh=xi.zh(float(np.interp(.93,ZB,f0))*(1-t)+float(np.interp(.93,ZB,f1))*t); z=z0+k*(zh-z0); mg=.016 if a=='av' else .002; e0=float(np.interp(z,ZB,f0))-mg; e1=float(np.interp(z,ZB,f1))-(0 if a=='av' else .002); y=e0+(e1-e0)*t
                    R_.append(tuple(inv((x*(xi(y,z)+(.034 if bord or k==0 else 0)),y,z))))
                S.append(R_)
            grille('garniture_'+a,S,'plastique_grain',p,angle=50,inv=x<0)
            # accoudoir de porte
            ya,yb=(.50,-.10) if a=='av' else (-.36,-.80); S=[]
            for t in np.linspace(0,1,14):
                y=ya+(yb-ya)*t; w=.055*min(1,(t+.02)*9)**.5*(1 if t<.93 else .75); xx=xi(y,.68); z=.705-.012*t+(.0 if a=='av' else .025)
                S.append([tuple(inv((x*(xx+.02),y,z+.004))),tuple(inv((x*(xx-w*.55),y,z+.004))),tuple(inv((x*(xx-w),y,z-.004))),tuple(inv((x*(xx-w-.004),y,z-.020))),tuple(inv((x*(xx-w*.8),y,z-.045))),tuple(inv((x*(xx+.02),y,z-.125)))])
            grille('accoudoir_p',S,'cuir',p,bouchons=True,angle=50,inv=x>0)
            tube('sur_p',[tuple(inv((x*(xi(y,.68)-.0515),y,.7035+(0 if a=='av' else .025)-.012*(ya-y)/(ya-yb)))) for y in np.linspace(ya-.06,yb+.05,20)],.0010,'couture',p,n=4,bouts=False)
            # commande d'ouverture
            y,z=(.44,.785) if a=='av' else (-.42,.80); q=noeud(f'ouvre_porte_{a}_{s}',p,tuple(inv((x*(xi(y,z)-.002),y,z)))); M=noeud('m',q,(0,0,0),(0,0,-math.pi/2*-x if False else (math.pi/2 if x>0 else -math.pi/2)))
            M.rotation_euler=(0,0,-math.pi/2 if x<0 else math.pi/2) ; M.rotation_euler=(0,0,math.pi/2 if x<0 else -math.pi/2)
            prisme('ouv_c',[(-.060,-.020),(-.036,-.038),(.054,-.038),(.066,.016),(.036,.034),(-.054,.027)],.009,'plastique',M,r=.003); prisme('ouv_f',[(-.052,-.015),(-.031,-.030),(.047,-.030),(.057,.012),(.031,.027),(-.047,.020)],.003,'noir_laque',M,Matrix.Translation((0,-.0085,0)),r=0)
            boite('ouv_l',(.078,.010,.017),(.004,-.016,.000),'plastique',M,(0,.10,0),r=.004); boite('ouv_j',(.080,.003,.003),(.004,-.0205,.0085),'chrome_brosse',M,(0,.10,0),r=.001); boite('ouv_p',(.014,.016,.017),(-.030,-.010,-.003),'plastique',M,(0,.10,0),r=.002)
            if a=='ar':   # ouïes de haut-parleur et moulure, comme sur la vraie porte arrière
                for i in range(7):
                    for j in range(5+i//2): y_=-.335-j*.030-i*.006; z_=.850+i*.0095; boite('ouie',(.004,.021,.0040),tuple(inv((x*(xi(y_,z_)-.0008),y_,z_))),'noir_mat',p,r=0)
                tube('moulure',[tuple(inv((x*(xi(y_,z_)-.003),y_,z_))) for y_,z_ in ((-.235,.762),(-.35,.757),(-.55,.750),(-.75,.752),(-.95,.768),(-1.08,.785))],.0045,'plastique',p,n=8,lissage=4)
            if a=='av':
                # décor laqué et nervuré, plaqué sur la surface de la porte
                q2=noeud('decor_'+s,p); ZD=np.linspace(.818,.908,9); pen=lambda z:.62*(z-.818)
                def plaque(nom,y0,y1,e,m):
                    S=[]
                    for z in ZD: c0=y0+pen(z);c1=y1+pen(z); S.append([tuple(inv((x*(xi(y,z)-k),y,z))) for y,k in [(c0,-.003),(c0,e)]+[(c0+(c1-c0)*t,e) for t in (.25,.5,.75)]+[(c1,e),(c1,-.003)]])
                    grille(nom,S,m,q2,bouchons=True,angle=30,inv=x<0)
                plaque('dec_f',.296,.160,.0105,'noir_laque')
                for i in range(7): plaque('dec_l',.166+i*.0125,.1735+i*.0125,.0125,'chrome_sombre')
                # insert chiné biseauté à l'avant, souligné par un jonc moulé
                S=[]
                for t in np.linspace(0,1,10):
                    R_=[]
                    for k_,(z,e) in enumerate(((.812,.002),(.818,.010),(.845,.013),(.880,.013),(.905,.010),(.911,.002))):
                        y0_=.297+pen(z); y=y0_+t*(.580-.75*(.905-z)-y0_); R_.append(tuple(inv((x*(xi(y,z)-e),y,z))))
                    S.append(R_)
                grille('dec_alc',S,'chine',p,angle=40,inv=x<0)
                tube('dec_jonc',[tuple(inv((x*(xi(y,z)-e),y,z))) for y,z,e in ((.596,.918,-.010),(.585,.905,.006),(.555,.860,.007),(.520,.815,.007),(.49,.804,.007),(.40,.803,.006),(.28,.806,.004),(.18,.808,.001),(.08,.809,-.012))],.0075,'plastique',p,n=8,lissage=4)
                # lève-vitres et rétroviseurs
                w0=noeud('platine_vitres_'+s,p,tuple(inv((x*(xi(.36,.68)-.028),.355,.7105)))); w0.rotation_euler=(-.02,0,0)
                boite('pv',(.056,.19 if x<0 else .07,.004),(0,-.02 if x<0 else 0,0),'noir_laque',w0,r=.002)
                def tv(n,cle,dx,dy): q_=noeud(n,w0,(dx,dy,.004)); boite('tv',(.023,.030,.007),(0,0,.001),'plastique',q_,(.10,0,0),r=.002); icone('itv',cle,.016,(0,0,.0052),q_,(-math.pi/2+.1,0,0)); return q_
                if x<0:
                    tv('leve_vitre_avg','vitre',-.013,-.030); tv('leve_vitre_avd','vitre',.013,-.030); tv('leve_vitre_arg','vitre_ar',-.013,-.068); tv('leve_vitre_ard','vitre_ar',.013,-.068)
                    q_=noeud('verrou_vitres',w0,(0,-.098,.004)); boite('tv',(.048,.018,.006),(0,0,0),'plastique',q_,r=.002); icone('itv','vitre_verrou',.015,(0,0,.0034),q_,(-math.pi/2,0,0))
                    q_=noeud('joystick_retro',w0,(0,.040,.004)); tour('jr',[(0,.008),(.012,.0085),(.0145,.006),(.015,0)],'plastique',q_,n=28); icone('ijr','fleches4',.022,(0,0,.0088),q_,(-math.pi/2,0,0))
                    for n,cle,dx in (('retro_choix_g','retro_g',-.018),('retro_rabat','retro_pli',0),('retro_choix_d','retro_d',.018)): q_=noeud(n,w0,(dx,.010,.003)); boite('rt',(.016,.014,.005),(0,0,0),'plastique',q_,r=.0015); icone('irt',cle,.012,(0,0,.0028),q_,(-math.pi/2,0,0))
                else: tv('leve_vitre_pass','vitre',0,0)
                # vide-poches : lèvre continue qui remonte et se fond dans la porte vers l'arrière
                S=[];lis=lambda a:max(0,min(1,a))**2*(3-2*max(0,min(1,a)))
                for y in np.linspace(.425,-.125,24):
                    xx=xi(y,.42); d=.052*lis((y+.125)/.20)*(.35+.65*lis((.425-y)/.05)); zt=.440-.018*lis((.42-y)/.25)+.150*lis((.06-y)/.17); zb=.312+.060*lis((y-.17)/.22)
                    S.append([tuple(inv((x*a_,y,b_))) for a_,b_ in ((xi(y,zb)+.004,zb-.004),(xx-d*.75,zb+.018),(xx-d,zb+.048),(xx-d,zt-.007),(xx-d+min(.003,d*.2),zt),(xx-d+min(.009,d*.6),zt-.001),(xx-d+min(.012,d*.8),zt-.012),(xx-d+min(.014,d),zb+.05),(xx+.004,zb+.045))])
                grille('bac',S,'plastique_grain',p,bouchons=False,angle=40,inv=x<0)
                # bloc haut-parleur anguleux et nervuré à l'avant du vide-poches
                S=[]; pr_=((.500,-.003),(.492,.006),(.458,.040),(.415,.046),(.392,.004),(.388,-.003))
                for z,k_ in ((.385,.80),(.40,1),(.55,1),(.600,.85),(.628,.50),(.634,.0)): S.append([tuple(inv((x*(xi(y,z)-e*k_),y-(.03*(z-.5)),z))) for y,e in pr_])
                grille('hp',S,'plastique_grain',p,angle=25,inv=x>0)
                for i in range(18):
                    z=.408+i*.0105; k_=1 if z<.55 else .85+.15*(.6-z)/.05; dy=-.03*(z-.5)
                    tube('hpl',[tuple(inv((x*(xi(y,z)-e*k_-.0008),y+dy,z))) for y,e in ((.488,.010),(.458,.040),(.415,.046),(.396,.012))],.0019,'plastique',p,n=5,bouts=False)
                if x<0:
                    g=noeud('gilet',p,tuple(inv((x*(xi(.16,.42)-.020),.16,.455))),(0,0,0)); boite('gl',(.030,.17,.12),(0,0,-.02),'gilet',g,r=.010); boite('gl2',(.032,.172,.018),(0,0,-.005),'gilet_bande',g,r=.004)

def habillage(I,X,D,DH,T_,pt_toit,N,Bs,Hs,S_,R_c):
    """Garnissages : ciel, montants, plancher, coffre."""
    h=noeud('garnissage',I)
    panneau('ciel',pt_toit,'ciel',h,sens=-1,deport=.022)
    for n,m in (('caisse','ciel'),('dlo3','plastique_grain'),('dlo0','plastique_grain')):
        o=panneau('g_'+n,DH[n],m,h,sens=-1,deport=.022,rebord=.006 if n=='dlo3' else .021); miroir(o,'g_'+n+'g',h)
    o=panneau('g_flanc',D['caisse'],'plastique_grain',h,sens=-1,deport=.045); miroir(o,'g_flancg',h)
    # appui de vitre : de la garniture au bas des glaces (porté par les portes et l'aile)
    def appui(par,y0,y1,nom):
        P=[]
        for y in np.linspace(y0,y1,24):
            u,v=S_((y,1.3)); u=[u]; vb=[Bs.W[-1]]; a=Bs.points(u,vb)[0]; n=Bs.normales(u,vb)[0]; hh=Hs.points([Hs.uv((a[1],a[2]),(1,2),.2,.9)[0]],[.012])[0]; nh=np.array([1,0,.0])
            xb=_xi(float(a[1]),_xi.zh(float(a[1]))) if nom!='appui_q' else a[0]-.070; P.append([hh-nh*.010+[0,0,.004],hh-nh*.030+[0,0,.010],[xb+.018,a[1],a[2]+.004],[xb+.005,a[1],a[2]-.012],[xb,a[1],a[2]-.034],[xb-.0005,a[1],a[2]-.074]])
        P=np.array(P); o=grille(nom,P,'plastique_haut',None,angle=60); q=miroir(o,nom+'_g')
        for z,s in ((o,'d'),(q,'g')): 
            z.parent=N[par+s] if par else h; z.data.transform(monde(z.parent).inverted())
    appui('pav_',.88,-.215,'appui_av'); appui('par_',-.222,-1.18,'appui_ar'); appui(None,-1.185,-1.40,'appui_q')
    # plancher
    boite('plancher',(1.42,1.62,.02),(0,.10,.245),'moquette',h,r=0); boite('tunnel',(.20,1.50,.10),(0,.05,.29),'moquette',h,r=.03)
    S=[[(x,.55,.255),(x,.72,.262),(x,.86,.36),(x,.93,.62),(x*.86,.95,.93)] for x in np.linspace(-.76,.76,6)]; grille('tablier',S,'moquette',h)
    boite('marche_ar',(1.36,.45,.16),(0,-.72,.33),'moquette',h,r=.02)
    boite('tapis_c',(.44,.52,.008),(-.36,.40,.259),'tapis',h,r=.003); boite('tapis_p',(.44,.52,.008),(.36,.40,.259),'tapis',h,r=.003)
    for x in (-1,1): boite('seuil',(.10,2.0,.07),(.755*x,-.10,.275),'plastique_grain',h,r=.012); boite('pied_milieu_b',(.045,.17,.74),(.735*x,-.225,.64),'plastique_grain',h,(0,0,0),r=.015); boite('pied_milieu_h',(.030,.10,.34),(.655*x,-.285,1.13),'ciel',h,(-.06,-.40*x,0),r=.012)
    # coffre
    boite('coffre_sol',(1.02,.80,.015),(0,-1.45,.545),'moquette',h,r=.003)
    for x in (-1,1):
        S=[[(x*(.56+.05*t),y,max(.55,min(.735,RAY+.004+math.sqrt(max(0,.375**2-(y+AXE)**2))))),(x*(.60+.04*t),y,.75),(x*(.655),y,.98),(x*.665,y,1.06)] for y,t in [(float(y_),float(np.interp(-y_,[1.02,1.2,1.45,1.70,1.765],[1,.2,.2,.8,.7]))) for y_ in np.linspace(-1.02,-1.765,24)]]; grille('coffre_f',S,'moquette',h,angle=60)
    # seuil nervuré et gâche, comme sur la vraie
    boite('seuil_coffre',(1.16,.075,.12),(0,-1.862,.615),'plastique_grain',h,r=.012)
    for i in range(-24,25):
        if abs(i)>4: boite('seuil_n',(.006,.056,.003),(i*.0225,-1.860,.6755),'plastique',h,(0,0,.0 if abs(i)>9 else .5*np.sign(i)),r=.001)
    boite('gache',(.15,.060,.010),(0,-1.858,.678),'plastique',h,r=.004); tube('gache_a',[(-.016,-1.858,.680),(-.016,-1.858,.712),(.016,-1.858,.712),(.016,-1.858,.680)],.0035,'chrome',h,n=8)
    # raccords : du flanc de coffre au montant arrière, et du flanc au bord de l'ouverture
    for x in (-1,1):
        S=[]; hu_=lambda c:float(np.interp(c,range(13),Hs.tu)); vb=Bs.W[-1]; hb=Hs.tv[-1]
        for t in np.linspace(-.35,1,22):
            uh=hu_(8.0+1.60*t); ub=Bs.uv((-1.21,1.13),(1,2),.10,.92)[0]; ub=ub+(R_c((.655,.98))[0]-ub)*t; a_=Hs.points([uh],[hb*.004])[0]; na=Hs.normales([uh],[hb*.004])[0]; a2=Hs.points([uh],[hb*(.006+.094*max(0,min(1,(t-.12)/.35)))])[0]-na*.026; b_=Bs.points([ub],[vb])[0]; yb=max(b_[1],-1.74)
            S.append([(x*q[0],q[1],q[2]) for q in ((.655,yb,.96),(.660,yb,1.03),(min(.668,b_[0]-.02),max(b_[1]+.004,-1.782),1.068),tuple(a_*.5+b_*.5-np.array([.012,0,.020])),tuple(a_-na*.024),tuple(a2))])
        grille('coffre_haut',S,'plastique_haut',h,angle=60,inv=x>0)
        S=[]
        for z in np.linspace(.555,1.066,16):
            u,v=R_c((.664,z)); e=Bs.points([u],[v])[0]-Bs.normales([u],[v])[0]*.034; xf=float(np.interp(z,[.55,.75,.98,1.06],[.595,.628,.655,.665])); f0=np.array([xf,-1.74,z]); S.append([tuple(np.array([x,1,1])*(f0*(1-t)+e*t+np.array([.010*math.sin(t*math.pi),0,0]))) for t in (0,.3,.6,.85,1)])
        grille('coffre_bord',S,'plastique_grain',h,angle=60,inv=x>0)
    t=noeud('tablette',h,(0,-1.09,1.045),(.03,0,0)); CT=lambda e,z:[(-a,b) for a,b in ((.618-e,e),(.622-e,.27),(.598-e,.37),(.572-e,.45),(.560-e,.575-e),(.520-e,.615-e),(.45-e,.630-e))]; TX=lambda z:Matrix.Translation((0,0,z))@Matrix.Rotation(math.pi/2,4,'X')
    def plateau(nom,e,ep,m,z): D_=CT(e,z); prisme(nom,D_+[(-a,b) for a,b in D_[::-1]],ep,m,t,TX(z),r=.003)
    plateau('tab_b',0,.012,'plastique_grain',0); plateau('tab',.018,.006,'moquette',.006)
    for x in (-1,1): D_=[(.602,1.10),(.602,1.40),(.560,1.50),(.548,1.64),(.560,1.70),(.655,1.70),(.668,1.60),(.668,1.10)]; prisme('tab_appui',[(x*a_,b_) for a_,b_ in (D_ if x>0 else D_[::-1])],.018,'plastique_grain',h,TX(1.018),r=.004); tour('tab_pion',[(0,.014),(.007,.013),(.008,0)],'noir_mat',t,n=16,loc=(.52*x,-.585,.003))
    # vérins et cordons : longueur 1, placés entre leurs deux attaches par l'appli (voiture.js)
    for s_ in 'gd':
        for n,r_,m_ in (('verin_corps_',.0095,'noir_laque'),('verin_tige_',.0045,'chrome'),('cordon_',.0016,'noir_mat')): v=noeud(n+s_,I,(0,0,-6)); tube(n,[(0,0,0),(0,0,1)],r_,m_,v,n=10)
    # triangle et trousse
    t=noeud('triangle',h,(-.22,-1.50,.585)); boite('tri_b',(.45,.075,.055),(0,0,0),'rouge_plastique',t,r=.008); icone('tri_i','triangle_txt',(.16,.045),(0,-.0382,0),t); 
    for q in (-1,1): boite('tri_r',(.10,.002,.030),(.15*q,-.0382,0),'catadioptre',t,r=0)
    t=noeud('trousse',h,(.28,-1.52,.60)); boite('trs',(.20,.13,.085),(0,0,0),'rouge_plastique',t,r=.02); icone('trs_i','croix',.055,(0,-.0656,0),t)
    # rétroviseur intérieur
    m=noeud('support_retro',I,(0,.42,1.255)); 
    S=[[(sx*w*(1-.0*k),y,z+h_*t) for sx,t in ((-1,0),(-.86,-1),(.86,-1),(1,0),(.92,.35),(-.92,.35))] for k,(y,z,w,h_) in enumerate(((-.030,.092,.030,.014),(-.010,.078,.044,.026),(.035,.054,.050,.030),(.080,.033,.046,.024),(.105,.026,.034,.011)))]
    grille('sup',S,'plastique',m,ferme_v=True,bouchons=True,angle=35); tube('sup2',[(0,.08,.045),(0,.02,.01)],.014,'plastique',m,n=12)
    r=noeud('retro_int',m,(0,0,0),(.06,0,-.22)); pts=anneau(.118,.032,40,.35,.5); prisme('ri_c',pts,.030,'plastique',r,Matrix.Translation((0,.024,0)),r=.009); prisme('miroir_int',[(a*.955,b*.90) for a,b in pts],.0015,'miroir',r,Matrix.Translation((0,-.0058,0)),r=0)
    l=noeud('levier_jour_nuit',r,(0,.004,-.034)); boite('ljn',(.022,.014,.014),(0,0,-.004),'plastique_brillant',l,r=.004)
    # plafonnier
    p=noeud('plafonnier',I,(0,.165,1.365),(.13,0,0)); boite('pf_c',(.20,.24,.030),(0,0,0),'plastique',p,r=.014); boite('pf_d',(.165,.15,.006),(0,-.02,-.016),'noir_laque',p,r=.003)
    q=noeud('bouton_sos',p,(0,-.060,-.021)); boite('sos',(.040,.022,.006),(0,0,0),'plastique',q,r=.002); icone('i_sos','sos',(.030,.015),(0,0,-.0034),q,(math.pi/2,0,0)); boite('temoin_sos',(.004,.004,.001),(-.026,0,.001),'temoin_vert',q,r=0)
    for s,x in (('g',-.050),('d',.050)): q=noeud('liseuse_'+s,p,(x,-.010,-.020)); tour('ls',[(0,-.003),(.017,-.003),(.019,0)],'liseuse',q,n=28)
    q=noeud('afficheur_airbag',p,(0,.088,-.012),(-.55,0,0)); boite('aa',(.085,.004,.020),(0,-.008,0),'noir_laque',q,r=.002); icone('i_aa','afficheur_airbag',(.080,.0165),(0,-.0106,0),q)
    for s,x in (('g',-1),('d',1)):
        v=noeud('paresoleil_'+s,I,(.33*x,.235,1.352),(.10,0,0)); boite('ps',(.36,.155,.016),(0,-.075,0),'ciel_visiere',v,r=.007); icone('ps_i','etiquette_airbag',(.115,.050),(.07*x,-.075,-.0085),v,(math.pi/2,0,0)) if x>0 else None
        q=noeud('poignee_m_'+s,I,(.565*x,-.20,1.325),(0,.5*x,0)); tube('pm',[(0,.09,.02),(0,.08,-.012),(0,-.08,-.012),(0,-.09,.02)],.008,'plastique',q,n=10,lissage=3)
    return h

def moteur(I):
    m=noeud('moteur',I); g='plastique_moteur'
    # bac et face avant
    S=[[(x*.70,y,.30),(x*.70,y,.62)] for x in (-1,) for y in (1.0,)]
    boite('m_fond',(1.36,.98,.02),(0,1.50,.30),'noir_mat',m,r=0); prisme('m_tablier',[(-.70,.31),(.70,.31),(.70,.87),(.60,.925),(-.60,.925),(-.70,.87)],.02,'insonorisant',m,Matrix.Translation((0,1.05,0)),r=0)
    for x in (-1,1): boite('m_flanc',(.02,.62,.14),(.700*x,1.34,.765),'noir_mat',m,r=0); tour('m_chapelle',[(0,.86),(.035,.86),(.05,.85),(.075,.84),(.10,.80),(.11,.60)],'noir_mat',m,n=28,loc=(.555*x,1.215,-.02)); tour('m_ecrou',[(0,.02),(.016,.018),(.018,0)],'alu',m,n=6,loc=(.555*x,1.215,.838))
    S=[]
    for x in np.linspace(-.66,.66,19):
        a=abs(x)/.66; ya=1.955-.13*a**2.4; S.append([(x,ya,.752-.0*a),(x,ya-.05,.758),(x,ya-.15,.752),(x,ya-.19,.735),(x,ya-.20,.66)])
    grille('m_facade',S,g,m,inv=True); 
    for x in (-.50,-.26,.26,.50): tour('m_vis',[(0,.004),(.010,.003),(.012,0)],'alu',m,n=12,loc=(x,1.80,.756))
    q=noeud('languette_capot',m,(.055,1.885,.770)); boite('lg',(.075,.020,.012),(.01,0,0),'jaune',q,(0,0,.25),r=.004); boite('lg2',(.045,.05,.02),(-.055,.01,-.008),'noir_mat',m if False else q,r=.004)
    # bloc 3 cylindres 1.2 TCe
    boite('bloc',(.44,.34,.30),(.08,1.47,.50),'alu_brut',m,r=.02); boite('culasse',(.40,.22,.07),(.08,1.45,.675),'alu_brut',m,r=.012); boite('couvre',(.38,.18,.035),(.08,1.44,.725),g,m,r=.012)
    for i in range(3): x=-.03+i*.115; boite('bobine',(.036,.060,.030),(x,1.44,.750),'noir_laque',m,r=.006); tour('bob',[(0,.012),(.010,.012),(.012,0)],'alu',m,n=12,loc=(x,1.405,.756))
    S=[]
    for i in range(3): x=-.05+i*.12; tube('coll',[(x,1.55,.66),(x,1.63,.675),(x+.01,1.69,.62),(x+.02,1.69,.52)],.024,g,m,n=12,lissage=5)
    boite('plenum',(.36,.075,.085),(.08,1.695,.600),g,m,r=.03)
    for i in range(9): boite('nerv',(.004,.08,.09),(-.08+i*.04,1.695,.602),g,m,r=.001)
    # tuyaux
    for P,r,mm in (([(.42,1.62,.62),(.40,1.72,.70),(.30,1.73,.72),(.27,1.60,.715),(.30,1.42,.74)],.016,'caoutchouc'),([(.50,1.30,.72),(.38,1.33,.765),(.20,1.28,.775),(-.02,1.29,.770),(-.12,1.38,.745)],.0095,'caoutchouc'),([(.34,1.36,.75),(.22,1.35,.782),(.05,1.34,.785),(-.10,1.42,.765)],.0055,'caoutchouc'),([(.44,1.28,.70),(.46,1.40,.72),(.44,1.52,.70),(.46,1.62,.62)],.017,'caoutchouc'),([(-.12,1.42,.72),(-.16,1.55,.735),(-.12,1.66,.715)],.010,'caoutchouc'),([(.26,1.30,.755),(.10,1.55,.765),(-.08,1.57,.75)],.006,'caoutchouc')): tube('durit',P,r,mm,m,n=10,lissage=7)
    S=[[(-.165+.004*(k%2)*0,1.56-0,.70)] for k in range(2)]
    P=spline(np.array([(-.10,1.50,.70),(-.16,1.56,.715),(-.25,1.60,.70),(-.33,1.62,.68)]),14); R=[.034+.004*(i%2) for i in range(len(P))]; tube('admission',P,R,'caoutchouc',m,n=16); tour('collier',[(.041,-.007),(.042,0),(.041,.007)],'alu',m,n=24,loc=(-.215,1.583,.710),axe='x',rot=(0,math.pi/2,-.4))
    boite('filtre_air',(.26,.17,.13),(-.36,1.675,.650),g,m,(0,0,.12),r=.02,haut=(.78,.75)); 
    P=[(-.13,1.86,.755),(-.13,1.78,.785),(-.15,1.72,.74),(-.24,1.70,.70)]; tube('ecope',P,[.045,.047,.040,.034],g,m,n=16,lissage=5)
    # organes à montrer
    q=noeud('batterie',m,(-.385,1.375,.690)); boite('bat',(.185,.225,.17),(0,0,0),'noir_batterie',q,r=.008); boite('bat_c',(.180,.220,.020),(0,0,.092),'noir_batterie',q,r=.006); icone('bat_i','batterie_txt',(.10,.05),(0,.01,.1025),q,(-math.pi/2,0,math.pi))
    for x,mm in ((-.060,'rouge_plastique'),(.060,'noir_laque')): tour('borne',[(0,.028),(.009,.028),(.010,.004),(.014,0)],'alu',q,n=16,loc=(x,-.085 if False else .080,.102)); boite('cosse',(.036,.030,.020),(x,.080,.118),mm,q,r=.005)
    q=noeud('boite_fusibles',m,(-.585,1.40,.735)); boite('bf',(.165,.24,.095),(0,0,0),g,q,r=.018); boite('bf2',(.135,.20,.010),(0,0,.050),g,q,r=.006); icone('bf_i','danger_elec',.07,(0,.0,.0556),q,(-math.pi/2,0,math.pi))
    q=noeud('liquide_frein',m,(-.215,1.255,.735)); boite('lf_b',(.075,.090,.060),(0,0,0),'bocal',q,r=.015); boite('lf_l',(.070,.085,.030),(0,0,-.012),'liquide_frein_niv',q,r=.012); tour('lf_c',[(0,.026),(.027,.026),(.029,.020),(.029,0)],'plastique',q,n=20,loc=(0,0,.030)); icone('lf_i','frein_liq',.040,(0,0,.0565),q,(-math.pi/2,0,math.pi)); icone('lf_n','minmax',(.018,.036),(0,.0456,-.002),q,(0,0,math.pi))
    q=noeud('liquide_refroidissement',m,(.475,1.345,.725)); 
    S=[[(a*k,b_*k,z) for a,b_ in anneau(.075,.065,28,.75)] for z,k in ((-.095,.6),(-.085,.85),(-.04,1),(.02,1),(.05,.82),(.062,.45))]; grille('lr_b',S,'bocal',q,ferme_v=True,bouchons=True,angle=60)
    S=[[(a*k*.95,b_*k*.95,z) for a,b_ in anneau(.075,.065,28,.75)] for z,k in ((-.090,.6),(-.082,.85),(-.04,1),(-.015,1))]; grille('lr_l',S,'liquide_refroid',q,ferme_v=True,bouchons=True,angle=60)
    tour('lr_c',[(0,.034),(.024,.034),(.027,.028),(.027,0)],'plastique',q,n=20,loc=(0,0,.060)); icone('lr_i','temp_eau_bouchon',.038,(0,0,.0946),q,(-math.pi/2,0,math.pi)); icone('lr_n','minmax',(.024,.048),(0,.0655,-.02),q,(0,0,math.pi))
    q=noeud('lave_glace',m,(.560,1.555,.755)); tour('lg_g',[(.022,-.10),(.022,0),(.026,0)],'plastique',q,n=20); tour('lg_c',[(0,.020),(.026,.020),(.031,.014),(.031,0)],'plastique_bleu',q,n=24); boite('lg_o',(.012,.055,.010),(0,-.026,.014),'plastique_bleu',q,r=.004); icone('lg_i','lave_glace',.042,(0,0,.0206),q,(-math.pi/2,0,math.pi))
    q=noeud('bouchon_huile',m,(.265,1.545,.735)); tour('bh_g',[(.026,-.05),(.026,0),(.029,0)],g,q,n=20); tour('bh_c',[(0,.022),(.024,.022),(.030,.015),(.030,0)],'noir_laque',q,n=24); boite('bh_p',(.050,.012,.014),(0,0,.026),'noir_laque',q,r=.004); icone('bh_i','huile',.034,(0,.0,.0337),q,(-math.pi/2,0,math.pi))
    q=noeud('jauge_huile',m,(.215,1.605,.735)); tour('jh_t',[(.006,-.25),(.006,0),(.009,.004)],'alu',q,n=12); t=noeud('jauge_tige',q); tube('jh_l',[(0,0,-.24),(0,0,.01)],.0022,'alu',t,n=6); grille('jh_a',[[(.017*math.cos(a)+(.0045*math.cos(a)*math.cos(b_)),.0045*math.sin(b_),.027+.017*math.sin(a)+.0045*math.sin(a)*math.cos(b_)) for b_ in np.linspace(0,2*math.pi,8,endpoint=False)] for a in np.linspace(0,2*math.pi,20,endpoint=False)],'jaune',t,ferme_u=True,ferme_v=True)
    # accès ampoules
    for s,x in (('d',1),('g',-1)): q=noeud('acces_ampoule_av_'+s,m,(.600*x,1.700,.735)); tour('aa',[(0,.012),(.036,.012),(.042,.006),(.042,-.02)],'plastique',q,n=24); boite('aa2',(.05,.010,.012),(0,0,.016),'plastique',q,r=.004)
    # béquille
    b=noeud('bequille',m,(.600,1.865,.758)); tube('bq',[(0,0,0),(-.45,.02,.004),(-.92,.030,.002),(-.935,.030,-.018)],.0042,'alu',b,n=8); boite('bq2',(.05,.018,.016),(-.62,.024,.004),'jaune',b,r=.005)
