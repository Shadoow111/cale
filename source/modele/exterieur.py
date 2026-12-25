from carrosserie import *

def bande(P, w, joint_fin=0):
    """Ruban de largeur w autour d'une polyligne 2D (angles à onglet)."""
    P=[np.array(p,float) for p in P]; G=[];D=[]
    for i,p in enumerate(P):
        a = P[i]-P[i-1] if i else P[1]-P[0]; b = P[i+1]-P[i] if i<len(P)-1 else a
        a=a/np.linalg.norm(a); b=b/np.linalg.norm(b); n=np.array([-a[1]-b[1],a[0]+b[0]]); n/=np.linalg.norm(n); k=1/max(.35,np.dot(n,[-a[1],a[0]]))
        G.append(tuple(p+n*w/2*k)); D.append(tuple(p-n*w/2*k))
    return G+D[::-1]

def logo(nom, h, m, parent, M, e=.004):
    os=[]
    for s in (1,-1):
        for k,(L,w) in enumerate((([(-.105,-.83),(-.62,0),(0,.995)],.082),([(.012,.53),(-.325,0),(.012,-.53)],.062))):
            P=bande([(x*s*h/2,z*s*h/2) for x,z in L],h*w); os.append(prisme(f'{nom}{"ab"[s<0]}{k}',P,e,m,parent,M,r=.0006,seg=1))
    return os

def repere(p, n, haut=(0,0,1)):
    """Matrice dont l'axe -y local suit la normale n, z local vers le haut."""
    y=-Vector(n).normalized(); z=Vector(haut); x=y.cross(z).normalized(); z=x.cross(y).normalized()
    return Matrix(((x[0],y[0],z[0],p[0]),(x[1],y[1],z[1],p[1]),(x[2],y[2],z[2],p[2]),(0,0,0,1)))

def roue(nom, parent, loc, cote):
    R=noeud(nom,parent,loc)
    e=.1; pr=[(.232,-e*.86),(.236,-e*.93),(.262,-e*1.0),(.290,-e*1.0),(.307,-e*.93),(.3165,-e*.80)]
    for a in (-.062,-.022,.022,.062): pr+=[(.318,a-.0045),(.3105,a-.0035),(.3105,a+.0035),(.318,a+.0045)]
    pr+=[(.3165,e*.80),(.307,e*.93),(.290,e*1.0),(.262,e*1.0),(.236,e*.93),(.232,e*.86)]
    tour(nom+'_pneu',pr,'pneu',R,n=56,axe='x',angle=28)
    for k in range(6): # témoins d'usure au fond des rainures
        a=k*math.pi/3+.2
        for y in (-.062,-.022,.022,.062): boite(nom+'_twi',(.007,.016,.004),(y,.3122*math.sin(a),.3122*math.cos(a)),'twi',R,(-a,0,0),r=0)
    c=cote
    J=[(.232,-e*.80*c),(.226,-e*.70*c),(.205,-e*.5*c),(.205,e*.55*c),(.222,e*.78*c),(.233,e*.84*c),(.2375,e*.90*c),(.2345,e*.95*c),(.226,e*.92*c),(.219,e*.80*c)]
    tour(nom+'_jante',J,'jante',R,n=56,axe='x')
    tour(nom+'_disque',[(.04,.012*c),(.135,.012*c),(.137,0),(.135,-.010*c),(.04,-.010*c)],'disque',R,n=40,axe='x')
    tour(nom+'_moyeu',[(.0,.082*c),(.030,.080*c),(.034,.074*c),(.066,.066*c),(.072,.05*c),(.060,.0)],'jante',R,n=30,axe='x')
    V=[]
    for k in range(5):
        a0=k*2*math.pi/5
        def pt(r,a,h): return (h*c,r*math.sin(a0+a),r*math.cos(a0+a))
        # voile sombre strié puis branche usinée en Y
        S=[[pt(r,a+ (r-.05)*1.1,.068+.012*(r/.2)**2+.004*((i%2)-.5)) for i,a in enumerate(np.linspace(.10,.62,14))] for r in np.linspace(.062,.216,5)]
        grille(nom+'_voile',S,'jante_noire',R,angle=20)
        for (ra,aa,rb,ab,w) in ((.045,.0,.13,.02,.034),(.12,.02,.222,.30,.022),(.12,.02,.224,-.17,.020),(.16,.62,.222,.52,.012)):
            p0=np.array([ra*math.sin(a0+aa),ra*math.cos(a0+aa)]);p1=np.array([rb*math.sin(a0+ab),rb*math.cos(a0+ab)]); d=p1-p0;d/=np.linalg.norm(d); t=np.array([-d[1],d[0]])
            q=[]
            for p,h in ((p0,.074),(p1,.088)):
                for s,hh in ((-1,0),(-.8,.006),(.8,.006),(1,0)): q.append((( h+hh)*c,*(p+t*w/2*s)))
                for s in (1,-1): q.append(((h-.035)*c,*(p+t*w/2*s)))
            F=[(i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6)]
            o=objet(nom+'_br',q,F,'alu',R); bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free(); o['angle']=25
        a=a0+.62; tour(nom+'_ecrou',[(0,.012),(.007,.012),(.009,0)],'chrome',R,n=6,loc=(.072*c,.050*math.sin(a),.050*math.cos(a)),rot=(0,math.pi/2*c,0))
    M=repere((.083*c,0,0),(c,0,0)); logo(nom+'_logo',.045,'chrome',R,M,.0015)
    boite(nom+'_etrier',(.05,.09,.16),(-.005*c,.125,.02),'jante_noire',R,(.15,0,0),r=.012)
    return R

def construire_ext(racine):
    B=bas(); H=haut(); X=noeud('exterieur',racine)
    F_=lambda p:B.uv(p,(0,2),0,.24); S_=lambda p:B.uv(p,(1,2),.10,.92); R_=lambda p:B.uv(p,(0,2),.76,1)
    g=lambda f,P:[f(p) for p in P]
    um,vm=B.U[-1],B.W[-1]
    # ---------- contours sur la partie basse
    DAV=[(.895,.95),(.903,.72),(.885,.45),(.868,.262),(.30,.272),(-.150,.282),(-.180,.45),(-.200,.72),(-.222,1.03)]
    DAR=[(-.222,1.03),(-.200,.72),(-.180,.45),(-.150,.282),(-.50,.287),(-.862,.292),(-.885,.42),(-.955,.585),(-1.07,.70),(-1.145,.78),(-1.176,.93),(-1.19,1.16)]
    arc=lambda y,r:[S_(p) for p in cercle(y,RAY,r,math.pi*1.22,-math.pi*.22,40)]
    phare=g(F_,[(.50,.722),(.60,.700),(.665,.655),(.735,.655)])+g(S_,[(1.80,.665),(1.66,.72),(1.585,.795),(1.70,.80)])+g(F_,[(.745,.785),(.68,.765),(.60,.742)])
    drlp=g(F_,[(.60,.632),(.715,.632),(.783,.49),(.735,.275),(.60,.250),(.46,.250),(.42,.425),(.505,.575)])
    calandre=g(F_,[(0,.688),(.30,.688),(.392,.600),(.300,.432),(0,.432)])
    grillb=g(F_,[(0,.424),(.415,.424),(.455,.250),(0,.250)])
    feu=g(S_,[(-1.50,.935),(-1.56,.985),(-1.66,.985)])+g(R_,[(.80,.985),(.690,.985),(.660,.935),(.690,.880),(.80,.880)])+g(S_,[(-1.62,.885)])
    feui=g(R_,[(.60,.982),(.475,.982),(.445,.934),(.475,.882),(.60,.882),(.630,.934)])
    kh=R_((.655,.98)); hayon=[(um,vm*1.1),(kh[0],vm*1.1),kh]+g(R_,[(.668,.80),(.640,.71),(.590,.672),(0,.672)])
    trappe=g(S_,[(-1.275,.955),(-1.285,.985),(-1.31,.998),(-1.42,1.0),(-1.445,.985),(-1.455,.955),(-1.445,.86),(-1.43,.835),(-1.40,.825),(-1.32,.825),(-1.295,.835),(-1.285,.86)])
    diff=g(R_,[(0,.468),(.625,.458),(.70,.290),(.735,.20),(0,.20)]); diff=[(a,max(b,0)) for a,b in diff]; diff[3]=(diff[3][0],0);diff[4]=(um,0)
    P=[('arche_av',arc(AXE,.362)),('arche_ar',arc(-AXE,.362)),('passage_av',arc(AXE,.420)),('passage_ar',arc(-AXE,.420)),('phare',phare),('drlp',drlp),('calandre',calandre),('grillb',grillb),('feu',feu),('feui',feui),('trappe',trappe),('porte_av',g(S_,DAV)),('porte_ar',g(S_,DAR)),('hayon',hayon),('diff',diff)]
    D=decoupe(B,P,.026)
    # ---------- partie haute
    hu=lambda c:float(np.interp(c,range(13),H.tu)); hv=lambda t:H.tv[-1]*t
    HS=lambda p:H.uv(p,(1,2),.22,.88)
    DLO1=[(.893,.90),(.893,.952),(.583,1.135),(.40,1.243),(.286,1.300),(.13,1.337),(-.034,1.354),(-.262,1.358),(-.222,.9)]
    DLO2=[(-.222,.9),(-.262,1.358),(-.415,1.357),(-.60,1.343),(-.771,1.320),(-.95,1.283),(-1.127,1.232),(-1.200,1.208),(-1.19,1.0)]
    DLO3=[(-1.19,1.0),(-1.200,1.208),(-1.345,1.162),(-1.25,1.12)]
    DLO0=[(.893,.90),(.893,.952),(.965,.905)]
    va=[(.565,.965),(.535,1.128),(.286,1.268),(.13,1.310),(-.03,1.328),(-.195,1.332),(-.150,1.005)]
    vt=[(.850,.955),(.600,1.098),(.620,.955)]
    vr=[(-.345,1.018),(-.392,1.335),(-.60,1.318),(-.76,1.296),(-.90,1.262),(-1.000,1.228),(-.985,1.095)]
    pr=[(-1.040,1.108),(-1.055,1.205),(-1.155,1.145),(-1.165,1.128)]
    pbe=[(0,hv(.015)),(hu(3.0),hv(.015)),(hu(3.12),hv(.5)),(hu(3.1),hv(.965)),(0,hv(.965))]; pbi=[(0,hv(.075)),(hu(2.75),hv(.075)),(hu(2.86),hv(.5)),(hu(2.8),hv(.92)),(0,hv(.92))]
    lue=[(hu(12),hv(-.08)),(hu(9.62),hv(-.08)),(hu(9.62),hv(.5)),(hu(9.75),hv(.97)),(hu(12),hv(.97))]; lui=[(hu(12),hv(.10)),(hu(10.05),hv(.10)),(hu(10.15),hv(.5)),(hu(10.3),hv(.90)),(hu(12),hv(.90))]
    PH=[('pb',pbi),('pbn',pbe),('lu',lui),('lun',lue),('vit_av',g(HS,va)),('vit_tri',g(HS,vt)),('vit_ar',g(HS,vr)),('poign_ar',g(HS,pr)),('cadre_av',g(HS,DLO1)),('cadre_ar',g(HS,DLO2)),('dlo3',g(HS,DLO3)),('dlo0',g(HS,DLO0))]
    DH=decoupe(H,PH,.030)
    vide=[]
    def poser(nom,Dn,m,parD,parG,**k):
        o=panneau(nom+'_d',Dn,m,parD,**k); q=miroir(o,nom+'_g',parG); return o,q
    N={}
    for s,x in (('d',1),('g',-1)):
        N['pav_'+s]=noeud('porte_av_'+s,X,(.80*x,.86,.6)); N['par_'+s]=noeud('porte_ar_'+s,X,(.80*x,-.195,.6))
    N['hayon']=noeud('hayon',X,(0,-1.125,1.372)); N['capot']=noeud('capot',X,(0,1.10,.965))
    def pd(o): # recale un objet global dans le repère de son parent
        o.data.transform(monde(o.parent).inverted()); return o
    def poser2(nom,Dn,m,cle=None,**k):
        o=panneau(nom+'_d',Dn,m,X if not cle else None,**k); q=miroir(o,nom+'_g',N[cle+'_g'] if cle else X)
        if cle: o.parent=N[cle+'_d']; pd(o)
        return o,q
    # corps fixe
    poser2('caisse',D['caisse'],'peinture',rebord=.02)
    for a in ('av','ar'): poser2('passage_'+a,D['passage_'+a],'plastique_brillant',rebord=.045,deport=.006)
    poser2('montant',DH['caisse'],'peinture',rebord=.004)
    for n,m in (('dlo3','noir_laque'),('dlo0','noir_laque'),('pbn','noir_verre')): poser2(n,DH[n],m,rebord=.012 if n!='pbn' else 0)
    poser2('parebrise',DH['pb'],'vitre_claire')
    # portes
    for a,cle in (('av','pav'),('ar','par')):
        poser2('peau_'+a,D['porte_'+a],'peinture',cle,rebord=.045); poser2('dos_'+a,D['porte_'+a],'peinture_mate',cle,sens=-1,deport=.045)
        poser2('cadre_'+a,DH['cadre_'+a],'noir_laque',cle,rebord=.030); poser2('cadrei_'+a,DH['cadre_'+a],'plastique',cle,sens=-1,deport=.030)
    for s in 'dg':
        for n,cle in (('vit_av','pav_'),('vit_ar','par_')):
            p=N[cle+s]; q=noeud(n.replace('vit_','vitre_')+'_'+s,p); 
            o=panneau('v',DH[n],'vitre_claire' if n=='vit_av' else 'vitre_teintee',None,deport=-.004)
            if s=='g': o2=miroir(o); bpy.data.objects.remove(o); o=o2
            o.name=n+'_'+s; o.parent=q; o.data.transform(monde(q).inverted())
    poser2('vit_tri',DH['vit_tri'],'vitre_teintee','pav',deport=-.002)
    poser2('poign_ar',DH['poign_ar'],'plastique','par',deport=-.018); 
    # poignées
    def pt(S,f,p,d=0):
        uv=f(p); q=S.points([uv[0]],[uv[1]])[0]; n=S.normales([uv[0]],[uv[1]])[0]; return q+n*d,n
    for s,x in (('d',1),('g',-1)):
        p,n=pt(B,S_,(-.03,.808)); p[0]*=x;n[0]*=x
        h=noeud('poignee_ext_'+s,N['pav_'+s]); c=N['pav_'+s].location
        S=[]
        for t in np.linspace(-1,1,17):
            r=.0115*(1-abs(t)**6*.5); y=t*.118; dx=(.026-.020*abs(t)**4)*x
            S.append([(p[0]-c[0]+dx+r*.75*math.cos(a)*x,p[1]-c[1]+y,p[2]-c[2]+.006*t+r*1.25*math.sin(a)) for a in np.linspace(0,2*math.pi,12,endpoint=False)])
        grille('poignee_'+s,S,'peinture',h,ferme_v=True,bouchons=True)
        tour('coupelle_'+s,[(0,-.004),(.03,-.003),(.043,.0005),(.045,.0022)],'peinture_mate',N['pav_'+s],n=28,loc=(p[0]-c[0]+.001*x,p[1]-c[1],p[2]-c[2]),rot=(0,math.pi/2*x,0))
        q,n=pt(H,HS,(-1.075,1.15)); q[0]*=x; c=N['par_'+s].location
        boite('poignee_ar_'+s,(.012,.016,.085),(q[0]-c[0]-.004*x,q[1]-c[1],q[2]-c[2]+.004),'noir_laque',N['par_'+s],(.28,-.42*x,0),r=.005)
        # sécurité enfant sur le chant de la porte arrière
        q,n=pt(B,S_,(-1.12,.70)); e=noeud('securite_enfant_'+s,N['par_'+s],((q[0]-.030)*x-c[0],q[1]-c[1]-.036,q[2]-c[2]+.035)); 
        boite('se_'+s,(.034,.004,.05),(0,.001,0),'plastique',e,(.45,0,0),r=.004); tour('se2_'+s,[(0,.007),(.008,.007),(.009,0)],'orange',e,n=16,loc=(0,-.002,.004),rot=(math.pi/2+.45,0,0)); boite('se3_'+s,(.003,.003,.013),(0,-.0095,.007),'plastique',e,(.45,0,0),r=0)
        # étiquette des pressions sur le chant de la porte conducteur
    q,n=pt(B,S_,(-.155,.40)); c=N['pav_g'].location; ep=noeud('etiquette_pression',N['pav_g'],(-.855-c[0],-.1965-c[1],.620-c[2]),(.07,0,0)); icone('etiquette_pression_i','pression',(.040,.058),(0,0,0),ep)
    # hayon
    def demi(nom,Dn,m,cle=None,**k):
        o=panneau(nom+'_1',Dn,m,None,**k); q=miroir(o,nom+'_2')
        for z in (o,q):
            z.parent=N[cle] if cle else X
            if cle: pd(z)
        return o,q
    demi('peau_hayon',D['hayon'],'peinture','hayon',rebord=.04); demi('dos_hayon',D['hayon'],'plastique_grain','hayon',sens=-1,deport=.04)
    demi('lunette_n',DH['lun'],'noir_verre','hayon',rebord=.02); demi('lunette',DH['lu'],'vitre_teintee','hayon')
    L=[]
    for k in range(9): # fils de dégivrage
        v=hv(.16+k*.085); P_=H.points(np.linspace(hu(10.35),hu(12),14),[v]*14)-H.normales(np.linspace(hu(10.35),hu(12),14),[v]*14)*.003; Q=np.vstack([P_,(P_*[-1,1,1])[::-1][1:]]); L.append(tube('fil',Q-np.array(N['hayon'].location),.0006,'fil_degivrage',N['hayon'],n=3,bouts=False))
    # raccord entre la lunette et la tôle du hayon
    ur=np.linspace(hu(9.65),hu(12),26); A=H.points(ur,[hv(.032)]*26); Nh=H.normales(ur,[hv(.032)]*26); S=[]
    for a,n_a in zip(A,Nh):
        ub=R_((abs(a[0]),1.0))[0]; b_=B.points([ub],[vm])[0]; n_b=B.normales([ub],[vm])[0]
        S.append([a-n_a*.001,a*.6+b_*.4-np.array([0,0,.002]),a*.2+b_*.8,b_-n_b*.0015])
    S=np.array(S)-np.array(N['hayon'].location)
    for sens in (1,-1):
        o=grille('raccord',S[::sens],'peinture',N['hayon'],angle=60); miroir(o,'raccord_g',N['hayon'])
    # toit
    top=H.T[-1]; ring=[tuple(p) for p in top]; T_=Champ(ring,ZT_SOMMET,2.4)
    poly=[(p[0],p[1]) for p in ring[::6]]+[(ring[-1][0],ring[-1][1])]; poly=poly+[(-a,b) for a,b in poly[::-1][1:-1]]
    pt_=decoupe_champ(T_,poly,.055); panneau('toit',pt_,'peinture',X)
    # becquet
    S=[]
    for x in np.linspace(-.575,.575,25):
        a=abs(x)/.575; yf=-1.10-.035*a**2; yr=-1.505+.075*a**2.5; zf=float(T_.z(np.array([min(abs(x),.56)]),np.array([yf]))[0])-.03*max(0,a-.92)/.08; zr=1.340-.038*a**2.2
        S.append([(x,yf,zf-.006),(x,yf-.02,zf+.0035),(x,(yf+yr)/2,(zf+zr)/2+.010),(x,yr+.02,zr+.004),(x,yr,zr-.002),(x,yr+.004,zr-.014),(x,yr+.10,zr-.022),(x,yf-.05,zf-.03)])
    grille('becquet',np.array(S)-np.array(N['hayon'].location),'noir_laque',N['hayon'],ferme_v=True,bouchons=True,angle=35)
    # raccord extérieur entre l'aile et le montant arrière : les deux bords sont appariés par abscisse
    ta=np.linspace(0,1,34); ua=[hu(8.0+1.62*t) for t in ta]; ub=np.linspace(B.uv((-1.21,1.13),(1,2),.10,.92)[0],kh[0],34)
    A=H.points(ua,[hv(.004)]*34); Na=H.normales(ua,[hv(.004)]*34); Bh=B.points(ub,[vm]*34); Nb=B.normales(ub,[vm]*34); S=[]
    for a,n_a,b_,n_b in zip(A,Na,Bh,Nb):
        S.append([a-n_a*.0015+np.array([0,0,.010]),a-n_a*.0010,a*.75+b_*.25-np.array([0,0,.0015]),a*.4+b_*.6,b_*.85+a*.15,b_-n_b*.0010])
    k=np.array(S); nz=np.cross(k[20,3]-k[10,3],k[15,4]-k[15,2])[2]
    if nz>0: S=S[::-1]
    o=grille('raccord_aile',S,'peinture',X,angle=60,inv=False); miroir(o,'raccord_aile_g',X); bord_coffre=[k[-1,4],k[-1,3],k[-1,2]]
    bord_coffre=[q-np.array([0,-.012,.024]) for q in bord_coffre]
    # joint de caoutchouc tout autour de l'ouverture du coffre
    def suit(S,L,e=.016): L=np.array(L); return list(S.points(L[:,0],L[:,1])-S.normales(L[:,0],L[:,1])*e)
    j_bas=suit(B,g(R_,[(0.0005,.668),(.15,.668),(.30,.668),(.45,.668),(.592,.668),(.648,.708),(.676,.80),(.670,.90),(.664,.975)]),.031); j_cote=suit(H,[(hu(9.63),hv(t)) for t in np.linspace(.03,.93,9)]); j_haut=suit(H,[(hu(a),hv(.985)) for a in (9.75,10.2,10.7,11.2,11.7,12)])
    P=np.array(j_bas+bord_coffre+j_cote+j_haut); P=np.vstack([P,(P*[-1,1,1])[::-1][1:-1]]); tube('joint_coffre',P,.0115,'caoutchouc',X,n=10,ferme=True,lissage=3)
    c=N['hayon'].location
    boite('feu_stop3',(.30,.006,.010),(0,-1.478-c[1],1.325-c[2]),'feu_stop3',N['hayon'],r=.002)
    # antenne requin
    S=[[(x*w,y,z) for x,z in ((-1,0),(-.8,h*.35),(-.15,h),(.15,h),(.8,h*.35),(1,0))] for y,h,w in ((-1.02,.002,.012),(-1.06,.014,.020),(-1.11,.034,.020),(-1.155,.058,.012),(-1.175,.060,.008),(-1.18,.02,.012))]
    grille('antenne',np.array(S)+[0,.13,ZT_SOMMET(-1.0)-.004],'noir_laque',X,bouchons=True,angle=50)
    # capot et ailes
    ring=[tuple(p) for p in B.T[-1] if p[1]>.80 and p[0]<.80]; 
    som=lambda y:np.interp(y,[.8,.95,1.10,1.248,1.485,1.72,1.90,2.0,2.07],[1.02,1.012,1.0,.982,.945,.893,.838,.805,.778])
    C_=Champ(ring,som,2.3)
    ext=[(p[0],p[1]) for p in ring[::5]]; ext=[e for e in ext if e[1]>.945]+[(.7672,.922),(.752,.940),(.722,.980),(.66,1.035),(.55,1.082),(.30,1.132),(0,1.146)]
    ext=ext+[(-a,b) for a,b in ext[::-1][1:-1]]
    cap=[(0,1.985),(.30,1.975),(.44,1.945),(.53,1.875),(.625,1.72),(.690,1.55),(.728,1.30),(.732,1.10),(.715,1.010),(.66,1.045),(.55,1.090),(.30,1.140),(0,1.154)]; cap=[tuple(q) for q in spline(cap[:10],5)]+cap[10:]; cap=cap+[(-a,b) for a,b in cap[::-1][1:-1]]
    panneau('ailes',decoupe_champ(C_,ext,.045,[cap]),'peinture',X,rebord=.02)
    dc=decoupe_champ(C_,cap,.045); pd(panneau('capot_peau',dc,'peinture',N['capot'],rebord=.018)); cap2=[(a*.975,1.55+(b-1.55)*.972) for a,b in cap]; dc=decoupe_champ(C_,cap2,.045); pd(panneau('capot_dos',dc,'insonorisant',N['capot'],sens=-1,deport=.018))
    c=N['capot'].location; tube('gache',[(-.02,1.93-c[1],.79-c[2]),(-.02,1.93-c[1],.765-c[2]),(.02,1.93-c[1],.765-c[2]),(.02,1.93-c[1],.79-c[2])],.004,'chrome',N['capot'],n=8)
    # baie : raccord moulé entre le pied du montant, l'aile et le capot
    S=[]
    for c,xe,ye in ((1.75,.500,1.097),(2.0,.565,1.076),(2.25,.605,1.058),(2.5,.640,1.040),(2.75,.675,1.014),(3.0,.708,.987),(3.25,.733,.958),(3.5,.750,.920),(3.75,.764,.885),(3.95,.766,.862)):
        p=H.points([hu(c)],[0])[0]; z=float(B.points([S_((ye,1.2))[0]],[vm])[0][2]) if c>3.4 else float(C_.points(np.array([xe]),np.array([ye]))[0][2]); e=np.array([xe,ye,z]); d=(e-p)/max(1e-6,np.linalg.norm(e-p)); n=np.array([d[0],d[1],0])
        S.append([p-n*.022-[0,0,.012],p-n*.002-[0,0,.0012],p*.5+e*.5-[0,0,.007],e-[0,0,.004],e+n*.014-[0,0,.014]])
    k_=np.array(S); nz=np.cross(k_[6,2]-k_[3,2],k_[5,3]-k_[5,1])[2]
    if nz>0: S=S[::-1]
    o=grille('baie',S,'plastique',X,angle=50); miroir(o,'baie_g',X)
    # joints
    def ligne(S,f,pts,parent,m='joint',w=.005,fermer=False):
        uv=densifie([f(p) for p in pts],.02,fermer); 
        if fermer: uv.append(uv[0])
        u=[a for a,b in uv];v=[b for a,b in uv]; P_=S.points(u,v);n_=S.normales(u,v); o=joint('joint',P_,X,w,n_,m); miroir(o,'joint_g',X)
    ligne(B,S_,DAV[:-1]+[(-.218,.985)],X); ligne(B,S_,DAR[3:],X); ligne(B,lambda p:p,[(kh[0],vm*.999),kh]+g(R_,[(.668,.80),(.640,.71),(.590,.672),(.3,.672),(0.001,.672)]),X)
    ligne(B,S_,[(1.62,.80),(1.585,.70),(1.575,.64)],X,w=.003); ligne(B,S_,[(-1.60,.88),(-1.615,.70),(-1.60,.60)],X,w=.003)
    q=[(a,b) for a,b in cap]+[cap[0]]; q=densifie(q,.03,False); q=np.array(q); joint('joint_capot',C_.points(q[:,0],q[:,1]),X,.005,C_.normales(q[:,0],q[:,1]))
    # joint de vitrage au bas des glaces
    u=np.linspace(hu(3.9),hu(8.7),60); P_=H.points(u,[.004]*60); n_=H.normales(u,[.004]*60); P_=P_+n_*.002
    # une partie par porte (elle suit la porte), le reste sur la caisse
    for cle,a,b in ((None,9,.862),('pav',.855,-.190),('par',-.202,-1.185)):
        k=[i for i in range(60) if b<=P_[i][1]<=a]
        if len(k)<2: continue
        o=joint('lecheur',P_[k],X,.016,n_[k],'plastique'); miroir(o,'lecheur_g',N[cle+'_g'] if cle else X)
        if cle: o.parent=N[cle+'_d']; pd(o)
    # trappe à carburant : côté droit seulement
    t=noeud('trappe',X,(.86,-1.275,.91)); o=panneau('trappe_peau',D['trappe'],'peinture',t,rebord=.012); pd(o); o=miroir(panneau('tr',D['trappe'],'peinture',X),'trappe_pleine_g',X); bpy.data.objects.remove(bpy.data.objects['tr'])
    ligne_t=g(S_,[(-1.275,.955),(-1.285,.985),(-1.31,.998),(-1.42,1.0),(-1.445,.985),(-1.455,.955),(-1.445,.86),(-1.43,.835),(-1.40,.825),(-1.32,.825),(-1.295,.835),(-1.285,.86),(-1.275,.955)]); q=np.array(densifie(ligne_t,.02,False)); joint('joint_trappe',B.points(q[:,0],q[:,1]),X,.004,B.normales(q[:,0],q[:,1]))
    o=panneau('puits',D['trappe'],'plastique',X,deport=-.055)
    p,n=pt(B,S_,(-1.365,.905)); b=noeud('bouchon_carburant',X,tuple(p-n*.05)); tour('bouchon',[(0,.034),(.030,.034),(.034,.028),(.036,0)],'plastique',b,n=24,axe='x'); boite('bouchon2',(.018,.012,.060),(.036,0,0),'plastique',b,r=.004); icone('bouchon3','sp95',.022,(.046,.0,0),b,(0,0,math.pi/2))
    # ---------- optiques avant
    poser2('phare_fond',D['phare'],'noir_optique',deport=-.045); poser2('phare_glace',D['phare'],'glace_optique',rebord=.045)
    for s,x in (('d',1),('g',-1)):
        p,n=pt(B,F_,(.655,.712)); p[0]*=x; n=np.array([.22*x,.97,0]); 
        M=repere(p+np.array([0,-.030,0]),n)
        o=tour('feu_croisement_'+s,[(0,.017),(.012,.015),(.022,.009),(.0275,0)],'feu_croisement_'+s,X,n=28); o.matrix_local=M@Matrix.Rotation(math.pi/2,4,'X')
        o=tour('bague_phare_'+s,[(.0275,.004),(.033,.008),(.037,.002),(.037,-.02)],'chrome',X,n=28); o.matrix_local=M@Matrix.Rotation(math.pi/2,4,'X')
        p,n=pt(B,F_,(.585,.712)); p[0]*=x; M=repere(p+np.array([0,-.022,0]),(.15*x,.98,0)); o=prisme('feu_route_'+s,[(-.022,-.009),(.020,-.013),(.024,.012),(-.016,.013)],.006,'feu_route_'+s,X,M)
        uv=g(F_,[(.62,.672),(.70,.668)])+g(S_,[(1.76,.70),(1.67,.745)])
        o=panneau('cl',decoupe_bande(B,uv,.010),'feu_cligno_av_'+s,None,deport=-.018)
        if x<0: q=miroir(o);bpy.data.objects.remove(o);o=q
        o.name='feu_cligno_av_'+s;o.parent=X
        for k,uv in enumerate((g(F_,[(.612,.612),(.705,.612),(.765,.500)]),g(F_,[(.768,.472),(.722,.296),(.615,.283)]))):
            o=panneau('dr',decoupe_bande(B,uv,.024),'feu_diurne_'+s,None,deport=.007,rebord=.007)
            if x<0: q=miroir(o);bpy.data.objects.remove(o);o=q
            o.name=f'feu_diurne_{s}{k}';o.parent=X
        uv=g(F_,[(.50,.262),(.62,.262),(.738,.272)]); o=panneau('ch',decoupe_bande(B,uv,.010),'chrome',None,deport=.012,rebord=.012)
        if x<0: q=miroir(o);bpy.data.objects.remove(o);o=q
        o.parent=X
    poser2('drl_panneau',D['drlp'],'gris_satin',deport=-.003); demi('calandre',D['calandre'],'noir_mat',deport=-.022,rebord=0); demi('grille_basse',D['grillb'],'noir_mat',deport=-.018)
    uv=[F_((0.001,.688)),F_((.30,.688)),F_((.392,.600)),F_((.300,.432)),F_((0.001,.432))]; o=panneau('cadre_cal',decoupe_bande(B,uv,.014),'plastique_brillant',X,deport=.003,rebord=.025); miroir(o,'cadre_cal2',X)
    # nid de losanges
    Vv=[];Ff=[]
    def losange(p,n,a,h,e,creux=False):
        M=repere(p,n); o=len(Vv); P1=[(-a,-h*.45),(-a,h*.45),(0,h),(a,h*.45),(a,-h*.45),(0,-h)]
        for k,yy in ((1,.0),(1,-e*.7),(.82,-e)): Vv.extend([tuple(M@Vector((x*k,yy,z*k))) for x,z in P1])
        for r in (0,6): Ff.extend([(o+r+i,o+r+(i+1)%6,o+r+6+(i+1)%6,o+r+6+i) for i in range(6)])
        if creux: 
            Vv.extend([tuple(M@Vector((x*.62,-e,z*.62))) for x,z in P1]+[tuple(M@Vector((x*.58,-e*.2,z*.58))) for x,z in P1])
            for r in (12,18): Ff.extend([(o+r+i,o+r+(i+1)%6,o+r+6+(i+1)%6,o+r+6+i) for i in range(6)])
        else: Ff.append(tuple(o+12+i for i in range(6)))
    cp=[(0,.680),(.30,.680),(.380,.600),(.295,.442),(0,.442)]
    for r in range(6):
        for c_ in range(16):
            x=(0 if r%2 else .0185)+c_*.037; z=.463+r*.0395
            if dedans(np.array([[x+.008,z+(.008 if z>.6 else -.008)]]),cp)[0] and x>.072-abs(z-.562)*.45:
                for sx in (1,-1):
                    p,n=pt(B,F_,(x,z),-.021); p[0]*=sx;n[0]*=sx; losange(p,n,.0155,.0215,.013,True)
    gp=[(0,.416),(.405,.416),(.445,.258),(0,.258)]
    for r in range(6):
        for c_ in range(15):
            x=.075+c_*.029+(r%2)*.0145; z=.274+r*.028
            if dedans(np.array([[x+.006,z]]),gp)[0]:
                for sx in (1,-1):
                    p,n=pt(B,F_,(x,z),-.017); p[0]*=sx;n[0]*=sx; losange(p,n,.0118,.0140,.010,True)
    hp=[(.455,.455),(.665,.470),(.712,.425),(.622,.300),(.480,.300)]
    for r in range(8):
        for c_ in range(12):
            x=.462+c_*.0245+(r%2)*.01225; z=.312+r*.0215
            if dedans(np.array([[x,z]]),hp)[0]:
                for sx in (1,-1):
                    p,n=pt(B,F_,(x,z),-.004); p[0]*=sx;n[0]*=sx; losange(p,n,.0096,.0106,.006,True)
    o=objet('nid',Vv,Ff,'plastique_brillant',X); o['angle']=25
    p,n=pt(B,F_,(0.0005,.562),-.004); logo('logo_av',.168,'chrome',X,repere(p,(0,1,.0)),.008)
    p,n=pt(B,F_,(0.0005,.375),.002); boite('radar',(.085,.012,.062),tuple(p),'noir_laque',X,(0,0,0),r=.006)
    p,n=pt(B,F_,(0.0005,.300),.004); q=noeud('plaque_av',X,tuple(p+np.array([0,.006,0]))); boite('pl_av',(.52,.006,.11),(0,0,0),'plaque_blanche',q,r=.004); icone('pl_av_t','plaque',(.520,.110),(0,.0036,0),q,(0,0,math.pi))
    # ---------- arrière
    poser2('feu_fond',D['feu'],'noir_optique',deport=-.03); poser2('feu_glace',D['feu'],'glace_rouge',deport=.004,rebord=.034)
    demi('feui_fond',D['feui'],'noir_optique','hayon',deport=-.025); demi('feui_glace',D['feui'],'glace_rouge','hayon',deport=.004,rebord=.029)
    def bandeau(nom,uv,w,m,cle=None,dep=-.010):
        for s,x in (('d',1),('g',-1)):
            o=panneau('b',decoupe_bande(B,uv,w),m+'_'+s,None,deport=dep)
            if x<0: q=miroir(o);bpy.data.objects.remove(o);o=q
            o.name=nom+'_'+s;o.parent=N[cle] if cle else X
            if cle: pd(o)
    bandeau('feu_position_ar',g(S_,[(-1.60,.962)])+g(R_,[(.805,.962),(.690,.962),(.676,.935)]),.016,'feu_position_ar'); bandeau('feu_stop',g(R_,[(.805,.932),(.700,.932)]),.018,'feu_stop'); bandeau('feu_cligno_ar',g(S_,[(-1.62,.905)])+g(R_,[(.805,.904),(.700,.904)]),.014,'feu_cligno_ar')
    bandeau('feu_position_ari',g(R_,[(.605,.962),(.480,.962),(.462,.935)]),.016,'feu_position_ar','hayon'); bandeau('feu_recul',g(R_,[(.600,.930),(.490,.930)]),.018,'feu_recul','hayon'); bandeau('feu_brouillard_ar',g(R_,[(.595,.902),(.492,.902)]),.014,'feu_brouillard_ar','hayon')
    demi('diffuseur',D['diff'],'plastique_grain',deport=-.004); 
    for s,x in (('d',1),('g',-1)):
        for m,uv,w,d in (('gris_satin',[(.415,.318),(.445,.338),(.60,.338),(.685,.342)],.009,.012),('catadioptre',[(.47,.320),(.60,.320),(.675,.322)],.018,.006)):
            o=panneau('b',decoupe_bande(B,g(R_,uv),w),m,None,deport=d,rebord=d+.004)
            if x<0: q=miroir(o);bpy.data.objects.remove(o);o=q
            o.name=('catadioptre_' if m=='catadioptre' else 'jonc_')+s;o.parent=X
        boite('radar_ar',(.018,.004,.018),(.28*x,tuple(pt(B,R_,(.28,.392),.0)[0])[1]-.002,.392),'noir_laque',X,r=.004)
    dessous(X,B,R_,pt)
    p,n=pt(B,R_,(0.0005,.545),.0); p=np.array([0,B.points([um],np.linspace(0,vm,40)[8:30][:1])[0][1] if False else min(q_[1] for q_ in B.points([um]*20,[R_((0.0005,z_))[1] for z_ in np.linspace(.49,.60,20)]))-.006,.545]); q=noeud('plaque_ar',X,tuple(p)); boite('pl_ar',(.52,.006,.11),(0,-.002,0),'plaque_blanche',q,r=.004); icone('pl_ar_t','plaque',(.520,.110),(0,-.0056,0),q)
    for x in (-.12,.12): boite('feu_plaque',(.05,.012,.006),(x,-1.970,.652),'feu_plaque',X,r=.002)
    q=noeud('bouton_hayon',X,(0,-1.966,.668)); boite('bh',(.075,.018,.012),(0,0,0),'noir_laque',q,r=.004)
    p,n=pt(B,R_,(0.0005,.955),.002); p=p-np.array(N['hayon'].location); logo('logo_ar',.105,'chrome_sombre',N['hayon'],repere(p,n),.004)
    p,n=pt(B,R_,(0.0005,.842),.003); p=p-np.array(N['hayon'].location); q=noeud('sigle',N['hayon']); q.matrix_local=repere(p,n); q.rotation_mode='XYZ'
    for i,(L_) in enumerate(([[(1,1),(-.7,1),(-1,.6),(-1,-.6),(-.7,-1),(1,-1)]],[[(-1,1),(-1,-1),(1,-1)]],[[(0,1),(0,-1)]],[[(-.7,1),(.7,1),(1,.6),(1,-.6),(.7,-1),(-.7,-1),(-1,-.6),(-1,.6),(-.7,1)]])):
        for l in L_: prisme('sig',bande([(a*.017+(-.066,-.020,.018,.060)[i],b*.0085) for a,b in l],.0042),.003,'chrome_sombre',q,r=.0005,seg=1)
    # essuie-glace arrière
    e=noeud('balai_ar',N['hayon'],(-.0,-1.758-c[1] if False else -1.738-N['hayon'].location[1],1.128-N['hayon'].location[2]),(-.98,0,0))
    tour('axe_ar',[(0,.030),(.014,.028),(.020,0)],'plastique',e,n=20,axe='y',rot=(math.pi/2,0,0)); boite('bras_ar',(.20,.012,.020),(.10,-.020,.004),'plastique',e,(0,-.03,0),r=.005); boite('lame_ar',(.30,.010,.010),(.17,-.012,.010),'caoutchouc',e,(0,-.03,0),r=.003)
    # essuie-glaces avant
    uvb=lambda c_,t:(H.points([hu(c_)],[hv(t)])[0],H.normales([hu(c_)],[hv(t)])[0])
    for nom,x0,lg,ang in (('balai_av_g',-.52,.60,.05),('balai_av_d',.02,.46,.05)):
        y=float(np.interp(abs(x0),[0,.30,.55],[1.10,1.085,1.03]))+.012; z=float(np.interp(abs(x0),[0,.30,.55],[1.0,.995,.975]))+.004
        inc=math.atan2(.388,.77); e=noeud(nom,X,(x0,y,z)); e.rotation_euler=(-(math.pi/2-inc),0,0)
        tour('axe_av',[(0,.022),(.014,.020),(.018,-.01)],'plastique',e,n=18,rot=(math.pi/2,0,0)); boite('bras',(lg*.62,.010,.018),(lg*.31,-.030,.012),'plastique',e,(0,-.02,0),r=.004)
        boite('lame',(lg,.018,.016),(lg*.60,-.032,.030),'caoutchouc',e,(0,-.02,0),r=.004)
    # auvent sous le pare-brise et gicleurs
    S=[]
    for c in np.linspace(-1.85,1.85,37):
        q=H.points([hu(abs(c))],[0])[0]; x=math.copysign(q[0],c) if c else 0.; y,z=q[1],q[2]; S.append([(x,y+.055,z-.045),(x,y+.050,z-.020),(x,y+.02,z-.012),(x,y-.002,z-.0012),(x*.99,y-.022,z-.014)])
    grille('auvent',S,'plastique',X,inv=True)
    for x in (-.33,.33): 
        q=noeud('gicleur_'+('d' if x>0 else 'g'),X,(x,1.118,.988)); boite('gic',(.030,.016,.012),(0,0,0),'noir_laque',q,(.4,0,0),r=.004); tour('gic2',[(0,.003),(.003,.003),(.004,0)],'chrome',q,n=10,loc=(0,-.006,.006))
    # rétroviseurs extérieurs
    for s,x in (('d',1),('g',-1)):
        c=N['pav_'+s].location; r=noeud('retro_'+s,N['pav_'+s],(.80*x-c[0],.60-c[1],1.005-c[2]))
        # bras moulé : il part de la tôle de porte et monte se fondre sous la coque
        S=[]
        for px,py,pz,ry,rz in ((-.040,.012,-.088,.072,.030),(-.012,.012,-.080,.062,.024),(.006,.012,-.070,.048,.018),(.030,.012,-.056,.040,.015),(.056,.012,-.043,.040,.016),(.085,.012,-.028,.046,.020)):
            S.append([(px*x,py+ry*math.cos(a),pz+rz*math.sin(a)) for a in np.linspace(0,2*math.pi,24,endpoint=False)])
        grille('pied',S,'noir_laque',r,ferme_v=True,bouchons=True,angle=60,inv=x<0)
        S=[]
        for t,w,h in ((.080,.20,.16),(.078,.42,.36),(.071,.64,.60),(.058,.82,.80),(.038,.94,.93),(.012,1,1),(-.030,1,1),(-.038,.985,.975),(-.0415,.95,.93)):
            S.append([(.125*x+(.105*w*np.sign(math.cos(a))*abs(math.cos(a))**.55)*x+(.0 if t>0 else 0),t,.010+.066*h*np.sign(math.sin(a))*abs(math.sin(a))**.62-(.012 if math.cos(a)>0 else 0)*abs(math.cos(a))) for a in np.linspace(0,2*math.pi,48,endpoint=False)])
        grille('coque',S,'noir_laque',r,ferme_v=True,bouchons=True,angle=45)
        gl=noeud('glace_retro_'+s,r,(.125*x,-.0425,.008)); pts=[(.096*np.sign(math.cos(a))*abs(math.cos(a))**.55*x,.057*np.sign(math.sin(a))*abs(math.sin(a))**.62-(.010 if math.cos(a)>0 else 0)*abs(math.cos(a))) for a in np.linspace(0,2*math.pi,40,endpoint=False)]
        prisme('miroir_'+s,pts,.002,'miroir',gl,r=0); 
        boite('feu_repetiteur_'+s,(.085,.010,.007),(.165*x,.052,.012),'feu_repetiteur_'+s,r,(0,0,-.35*x),r=.003)
    # roues, passages, soubassement
    for s,x in (('d',1),('g',-1)):
        for a,y in (('av',AXE),('ar',-AXE)):
            roue(f'roue_{a}_{s}',X,(.762*x,y,RAY),x)
            a0,a1=(-.12,math.pi+.35) if y>0 else (-.35,math.pi-.06)
            S=[[(xx*x,q_[0],q_[1]) for q_ in cercle(y,RAY,.375,a0,a1,22)] for xx in (.50,.845)]; grille('pareboue',S,'noir_mat',X)
            V=[(.50*x,*q_) for q_ in cercle(y,RAY,.375,a0,a1,22)]; objet('fond_boue',V,[tuple(range(22))],'noir_mat',X)
    boite('soubassement',(1.36,3.44,.02),(0,.08,.220),'noir_mat',X,r=0)
    # pare-chocs : fermeture basse
    return X,N,B,H,pt,F_,S_,R_

def dessous(X,B,R_,pt):
    """Bas de pare-chocs moulé d'une pièce (relief en trapèze, d'après photo) et organes visibles sous la caisse."""
    # relief central : profil suivi d'un bord à l'autre, retourné sous la voiture jusqu'au plancher
    def haut(x): return float(np.interp(abs(x),[0,.335,.425,.70],[.352,.350,.304,.300]))
    xs=np.unique(np.r_[np.linspace(-.695,.695,57),[-.335,.335,-.425,.425]]); S=[]
    for x in xs:
        z=haut(x); a=max(abs(x),.0005); y=lambda h: pt(B,R_,(a,h),.0)[0][1]; s=.024*np.interp(abs(x),[0,.43,.62,.695],[1,.8,.45,.1])
        S.append([(x,y(z)+.004,z+.004),(x,y(z)-s*.75,z+.001),(x,y(z-.012)-s,z-.010),(x,y(.292)-s*.85,.290),(x,y(.285)-s*.5,.274),(x,y(.285)+.03,.264),(x,-1.72,.246),(x,-1.60,.236)])
    grille('ds_bas_parechocs',S,'plastique',X,angle=28)
    # fond moulé : carénages latéraux nervurés, tôle sous moteur, tunnel et ligne d'échappement
    U=noeud('dessous',X)  # masqué par l'appli quand la caméra est trop haute pour le voir
    for s in (1,-1):
        boite('ds_carenage',(.43,1.86,.016),(.445*s,.02,.205),'plastique_grain',U,r=.006)
        for i in range(4): boite('ds_nervure',(.014,1.74,.010),((.30+i*.095)*s,.02,.195),'plastique_grain',U,r=.003,seg=1)
        for y in (-.80,-.30,.30,.84): tour('ds_vis',[(0,.004),(.009,.003),(.011,0)],'alu_brut',U,n=10,loc=(.62*s,y,.197),rot=(math.pi,0,0))
        # bras arrière, ressort et amortisseur
        tube('ds_bras_tire',[(.52*s,-.86,.212),(.56*s,-1.10,.215),(.60*s,-AXE,.275)],.026,'plastique',U,n=10,lissage=8)
        tube('ds_ressort',[((.47+.045*math.cos(t))*s,-1.22+.045*math.sin(t),.215+t*.0020) for t in np.linspace(0,8*math.pi,64)],.0065,'caoutchouc2',U,n=6)
        tube('ds_triangle',[(.30*s,AXE-.10,.232),(.46*s,AXE-.02,.226),(.62*s,AXE,.236)],.020,'plastique',U,n=8,lissage=6)
    tube('ds_essieu',[(-.55,-1.06,.216),(0,-1.05,.208),(.55,-1.06,.216)],.032,'plastique',U,n=12,lissage=8)
    boite('ds_tole_moteur',(1.06,.78,.014),(0,1.36,.205),'plastique_grain',U,r=.006)
    for i in range(6): boite('ds_ouie',(.30,.014,.008),(0,1.12+i*.045,.197),'noir_mat',U,r=.002,seg=1)
    boite('ds_trappe_vidange',(.22,.16,.008),(.26,1.44,.197),'plastique',U,r=.004)
    boite('ds_ecran_thermique',(.30,2.00,.006),(0,-.08,.208),'alu_brut',U,r=.002)
    tube('ds_echappement',[(.06,.98,.232),(.0,.60,.196),(0,.0,.192),(.0,-.70,.192),(.05,-1.00,.188),(.02,-1.30,.200),(-.10,-1.44,.222)],.024,'alu',U,n=12,lissage=8)
    boite('ds_silencieux_av',(.13,.40,.065),(0,.22,.196),'alu_brut',U,r=.030,seg=3)
    boite('ds_silencieux',(.66,.20,.085),(-.04,-1.55,.226),'noir_mat',U,r=.045,seg=3)
    tube('ds_sortie',[(-.35,-1.55,.228),(-.45,-1.60,.228),(-.47,-1.72,.228),(-.47,-1.80,.226)],.022,'noir_mat',U,n=12,lissage=6)
    boite('ds_reservoir',(.86,.40,.030),(0,-.74,.203),'plastique_grain',U,r=.020)

def decoupe_bande(S, uv, w):
    """Bande étroite le long d'une polyligne (u,v)."""
    q=np.array(densifie(uv,.012,False)); poly=np.array(bande([tuple(a) for a in uv],w)); n=len(uv)
    A=poly[:n]; Bb=poly[n:][::-1]; k=[]; V=[];F=[]
    def seq(P): return np.array(P)
    ts=[]
    for i in range(n-1):
        m=max(1,int(np.linalg.norm(np.array(uv[i+1])-np.array(uv[i]))/.012))
        for t in np.linspace(0,1,m,endpoint=False): ts.append((i,t))
    ts.append((n-2,1.))
    Q=[]
    for i,t in ts: Q.append(A[i]*(1-t)+A[i+1]*t); Q.append(Bb[i]*(1-t)+Bb[i+1]*t)
    Q=np.array(Q); Q[:,0]=np.clip(Q[:,0],0,S.U[-1]);Q[:,1]=np.clip(Q[:,1],0,S.W[-1]); p=S.points(Q[:,0],Q[:,1]);nn=S.normales(Q[:,0],Q[:,1]); F=[]
    for i in range(len(ts)-1): F+= [(2*i,2*i+1,2*i+3),(2*i,2*i+3,2*i+2)]
    F=np.array(F); g=np.cross(p[F[:,1]]-p[F[:,0]],p[F[:,2]]-p[F[:,0]]); s=(g*nn[F].mean(1)).sum(1); F[s<0]=F[s<0][:,::-1]
    return p,nn,F,Q
