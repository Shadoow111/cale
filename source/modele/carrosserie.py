from surface import *
LISSE = lambda x: np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
AXE=1.2955; RAY=.318

def bas():
    X=[0,.25,.48,.66,.775,.838,.866,.874,.876,.879,.882,.884,.872,.815,.66,.36,0]
    Y=[2.155,2.142,2.095,2.005,1.87,1.66,1.296,.90,.35,-.20,-.75,-1.2955,-1.58,-1.78,-1.90,-1.948,-1.9625]
    zt=[.775,.775,.77,.772,.785,.83,.885,.925,.965,.995,1.04,1.125,1.117,1.105,1.095,1.088,1.085]
    zb=[.17,.17,.17,.18,.19,.20,.20,.195,.19,.19,.19,.20,.22,.25,.28,.30,.30]
    t=[0,.12,.27,.45,.62,.80,.92,1]
    cote=[-.055,-.018,-.002,0,-.004,-.022,-.055,-.106]
    av  =[-.09,-.03,-.012,0,0,-.008,-.032,-.085]
    coin=[-.08,-.03,-.012,0,-.002,-.016,-.045,-.10]
    aile=[-.06,-.02,-.004,0,-.004,-.022,-.055,-.105]
    arr =[-.09,-.045,-.012,0,-.045,-.070,-.074,-.088]
    arc =[-.09,-.04,-.012,0,-.022,-.030,-.062,-.135]
    are =[-.07,-.02,-.004,0,-.003,-.012,-.062,-.150]
    D=[av,av,av,coin,coin,aile,cote,cote,cote,cote,cote,[-.055,-.018,-.002,0,-.002,-.014,-.055,-.128],are,arc,arr,arr,arr]
    P=np.array([X,Y]).T; T=np.gradient(P,axis=0); T[0]=(1,0); T[-1]=(-1,0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.c_[-T[:,1],T[:,0]]
    C=[[(P[j][0]+N[j][0]*D[j][i] if 0<j<16 else 0, P[j][1]+N[j][1]*D[j][i], zb[j]+t[i]*(zt[j]-zb[j])) for j in range(17)] for i in range(8)]
    def disp(B):
        x,y,z = B[...,0],B[...,1],B[...,2]
        # creux sculpté au bas des portes, sous une ligne qui monte vers l'arrière
        l = .345+.19*LISSE((.80-y)/1.35); k = LISSE((.86-y)/.25)*LISSE((y+.86)/.22)*(x>.7)
        B[...,0] -= k*.013*LISSE((l+.075-z)/.21)*LISSE((z-.19)/.13)
        # épaule d'aile arrière et arête de capot
        B[...,0] += .010*np.exp(-((z-.90)/.05)**2)*LISSE((-.85-y)/.4)*LISSE((y+1.75)/.2)
        # pli du bouclier arrière
        B[...,1] -= .012*np.exp(-((z-.60)/.065)**2)*LISSE((-1.75-y)/.12)
        return B
    return Surface(C,disp)

ZT_SOMMET=lambda y: np.interp(y,[-1.42,-1.1,-.7,-.3,0,.33],[1.335,1.402,1.437,1.447,1.436,1.388])
def haut():
    b=[(0,1.10,1.0),(.30,1.085,.995),(.55,1.03,.975),(.69,.955,.945),(.757,.85,.93),(.768,.35,.965),(.772,-.2,.995),(.768,-.75,1.04),(.757,-1.2,1.115),(.722,-1.50,1.118),(.62,-1.68,1.105),(.33,-1.745,1.092),(0,-1.76,1.088)]
    h=[(0,.33,1.388),(.28,.315,1.385),(.47,.28,1.374),(.545,.225,1.362),(.576,.13,1.365),(.594,-.05,1.386),(.600,-.40,1.395),(.597,-.75,1.380),(.586,-1.05,1.35),(.568,-1.25,1.325),(.50,-1.385,1.312),(.27,-1.415,1.332),(0,-1.42,1.335)]
    b=np.array(b);h=np.array(h); T=np.gradient(b[:,:2],axis=0);T[0]=(1,0);T[-1]=(-1,0);T/=np.linalg.norm(T,axis=1)[:,None];N=np.c_[-T[:,1],T[:,0],np.zeros(len(b))]
    bo=np.array([.010,.010,.012,.016,.022,.026,.026,.026,.024,.022,.018,.014,.014])[:,None]
    C=[b+(h-b)*t+N*bo*4*t*(1-t)*np.array([1,1,.6]) for t in (0,.25,.5,.75,.92,1)]
    C=np.array(C); C[:,0,0]=0; C[:,-1,0]=0
    C[4]+= np.c_[N[:,:2]*.004,np.full(len(b),.004)]; 
    return Surface(C)

def calotte(bord, sommet, n=14, p=2.0):
    """Capot / toit : lignes transversales entre les deux bords, bombées vers `sommet`."""
    S=[]
    for x,y,z in bord:
        l=[]
        for w in np.linspace(0,1,n): l.append((x*w,y,z+(sommet(y)-z)*(1-w**p)))
        S.append(l)
    return np.array(S)

class Champ:
    """Surface z(x,y) (capot, toit)."""
    def __init__(s, bord, sommet, p=2.2):
        b=np.array(sorted(map(tuple,bord),key=lambda q:q[1])); s.b=b; s.f=sommet; s.p=p; s.y0,s.y1=b[0,1],b[-1,1]
    def z(s,x,y):
        xe=np.maximum(np.interp(y,s.b[:,1],s.b[:,0]),.02); ze=np.interp(y,s.b[:,1],s.b[:,2]); w=np.clip(np.abs(x)/xe,0,1.15); return ze+(s.f(y)-ze)*(1-w**s.p)
    def points(s,x,y): x=np.asarray(x,float);y=np.asarray(y,float); return np.c_[x,y,s.z(x,y)]
    def normales(s,x,y):
        x=np.asarray(x,float);y=np.asarray(y,float);e=.012; dx=(s.z(x+e,y)-s.z(x-e,y))/(2*e); dy=(s.z(x,y+e)-s.z(x,y-e))/(2*e); n=np.c_[-dx,-dy,np.ones(len(x))]; return n/np.linalg.norm(n,axis=1)[:,None]

def decoupe_champ(C, poly, pas=.03, trous=()):
    q=densifie(poly,pas*.8);pts=list(q);ar=[(i,(i+1)%len(q)) for i in range(len(q))]
    for t in trous: t=densifie(t,pas*.5);k=len(pts);pts+=t;ar+=[(k+i,k+(i+1)%len(t)) for i in range(len(t))]
    B=np.array(pts);lo=B.min(0);hi=B.max(0)
    G=np.array([(a,b) for a in np.arange(lo[0],hi[0],pas) for b in np.arange(lo[1],hi[1],pas)]); d=np.array([((B-g)**2).sum(1).min() for g in G]); G=G[(d>(pas*.42)**2)&dedans(G,poly)]
    r=delaunay_2d_cdt([Vector(p) for p in np.vstack([B,G])],ar,[],0,1e-6); Q=np.array([tuple(v) for v in r[0]]);F=np.array([list(f) for f in r[2]]); c=Q[F].mean(1); k=dedans(c,poly)
    for t in trous: k&=~dedans(c,t)
    F=F[k]; ids,inv=np.unique(F,return_inverse=True); F=inv.reshape(-1,3);Q=Q[ids]; p=C.points(Q[:,0],Q[:,1]);n=C.normales(Q[:,0],Q[:,1])
    g=np.cross(p[F[:,1]]-p[F[:,0]],p[F[:,2]]-p[F[:,0]]); s=(g*n[F].mean(1)).sum(1); F[s<0]=F[s<0][:,::-1]
    return p,n,F,Q

def cercle(cy,cz,r,a0,a1,n): return [(cy+r*math.cos(a),cz+r*math.sin(a)) for a in np.linspace(a0,a1,n)]
def joint(nom, P, parent, w=.0045, N=None, m='joint'):
    """Fin ruban sombre le long d'une séparation de panneaux."""
    P=np.array(P); T=np.gradient(P,axis=0); T/=np.maximum(np.linalg.norm(T,axis=1),1e-9)[:,None]; L=np.cross(T,N); L/=np.maximum(np.linalg.norm(L,axis=1),1e-9)[:,None]
    S=np.array([P+L*w/2+N*.0007,P-L*w/2+N*.0007]); return grille(nom,S,m,parent)
