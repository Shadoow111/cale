"""Surfaces de carrosserie : cage de points -> spline -> découpe exacte des panneaux."""
import numpy as np
from lib import *

class Surface:
    def __init__(s, C, disp=None, nu=420, nv=90):
        # C : [ligne][colonne] points 3D ; u suit les colonnes (avant -> arrière), v les lignes (bas -> haut)
        s.C = np.array(C, float); L,K = s.C.shape[:2]
        du = np.linalg.norm(np.diff(s.C,axis=1),axis=2).mean(0); dv = np.linalg.norm(np.diff(s.C,axis=0),axis=2).mean(1)
        s.tu = np.r_[0,np.cumsum(du)]; s.tv = np.r_[0,np.cumsum(dv)]; s.disp = disp
        s.U = np.linspace(0,s.tu[-1],nu); s.W = np.linspace(0,s.tv[-1],nv)
        s.T = s.grille(s.U, s.W)
    def grille(s, U, V):
        A = spline_nat(s.tv, s.C, np.asarray(V,float)); B = spline_nat(s.tu, A.transpose(1,0,2), np.asarray(U,float)).transpose(1,0,2)
        if s.disp is not None: B = s.disp(B)
        return B
    def _bary(s, T, u, v):
        n = len(s.U); m = len(s.W)
        a = np.clip(np.asarray(u)/s.U[-1]*(n-1),0,n-1.0001); b = np.clip(np.asarray(v)/s.W[-1]*(m-1),0,m-1.0001)
        i = a.astype(int); j = b.astype(int); f=(a-i)[:,None]; g=(b-j)[:,None]
        return (T[j,i]*(1-f)+T[j,i+1]*f)*(1-g)+(T[j+1,i]*(1-f)+T[j+1,i+1]*f)*g
    def points(s, u, v): return s._bary(s.T, u, v)
    def normales(s, u, v):
        if not hasattr(s,'N'):
            n = np.cross(np.gradient(s.T,axis=0), np.gradient(s.T,axis=1))
            for c in (0,-1): n[:,c,0] = np.where(np.abs(s.T[:,c,0])<.002, 0, n[:,c,0])   # couture de symétrie lisse
            s.N = n/np.maximum(np.linalg.norm(n,axis=2),1e-12)[...,None]
        n = s._bary(s.N,u,v); return n/np.linalg.norm(n,axis=1)[:,None]
    def uv(s, p, axes, umin=0, umax=1):
        """Paramètres du point dont la projection sur `axes` est p."""
        i0,i1 = int(umin*(len(s.U)-1)), int(umax*(len(s.U)-1))+1
        for _ in range(1):
            D = sum((s.T[:,i0:i1,a]-c)**2 for a,c in zip(axes,p)); j,i = np.unravel_index(D.argmin(),D.shape); i+=i0
        u,v = s.U[i],s.W[j]; hu=s.U[1]; hv=s.W[1]
        for _ in range(8):
            q = s.points([u],[v])[0]; e = np.array([p[k]-q[a] for k,a in enumerate(axes)])
            du = (s.points([u+hu*.5],[v])[0]-s.points([u-hu*.5],[v])[0])/hu; dv = (s.points([u],[v+hv*.5])[0]-s.points([u],[v-hv*.5])[0])/hv
            J = np.array([[du[a],dv[a]] for a in axes])
            if abs(np.linalg.det(J))<1e-4: break
            d = np.linalg.solve(J,e); d = np.clip(d,-.05,.05); u = float(np.clip(u+d[0],0,s.U[-1])); v = float(np.clip(v+d[1],0,s.W[-1]))
        return u,v

def dedans(P, poly):
    x,y = P[:,0],P[:,1]; r = np.zeros(len(P),bool); n=len(poly)
    for i in range(n):
        x0,y0 = poly[i]; x1,y1 = poly[(i+1)%n]
        c = ((y0>y)!=(y1>y)); r ^= c & (x < (x1-x0)*(y-y0)/((y1-y0) if y1!=y0 else 1e-12)+x0)
    return r

def densifie(P, pas, ferme=True):
    out=[]; n=len(P)
    for i in range(n if ferme else n-1):
        a=np.array(P[i]);b=np.array(P[(i+1)%n]); k=max(1,int(np.linalg.norm(b-a)/pas+.5))
        out += [tuple(a+(b-a)*t/k) for t in range(k)]
    if not ferme: out.append(tuple(P[-1]))
    return out

def decoupe(S, panneaux, pas=.03, defaut='caisse', garde=None):
    """panneaux : [(nom, polygone en (u,v))], premier trouvé = prioritaire. Renvoie {nom: (P,N,F,uv,bords)}"""
    pts=[]; ar=[]
    um,vm = S.U[-1],S.W[-1]
    for nom,poly in panneaux:
        q = densifie([(min(max(a,0),um),min(max(b,0),vm)) for a,b in poly], pas*.7); k=len(pts); pts += q; ar += [(k+i,k+(i+1)%len(q)) for i in range(len(q))]
    b = densifie([(0,0),(um,0),(um,vm),(0,vm)], pas); k=len(pts); pts += b; ar += [(k+i,k+(i+1)%len(b)) for i in range(len(b))]
    B = np.array(pts)
    gu = np.arange(pas,um-pas*.4,pas); gv = np.arange(pas,vm-pas*.4,pas); G = np.array([(a+(j%2)*pas*.5,b_) for j,b_ in enumerate(gv) for a in gu if a+(j%2)*pas*.5<um-pas*.3])
    d = np.array([((B-g)**2).sum(1).min() for g in G]); G = G[d>(pas*.42)**2]
    P = [Vector(p) for p in np.vstack([B,G])]
    r = delaunay_2d_cdt(P, ar, [], 0, 1e-6)
    Q = np.array([tuple(v) for v in r[0]]); F = np.array([list(f) for f in r[2]])
    c = Q[F].mean(1); lab = np.array([defaut]*len(F),dtype=object); pris = np.zeros(len(F),bool)
    for nom,poly in panneaux:
        m = dedans(c,poly)&~pris; lab[m]=nom; pris|=m
    P3 = S.points(Q[:,0],Q[:,1]); N3 = S.normales(Q[:,0],Q[:,1])
    out={}
    for nom in set(lab):
        f = F[lab==nom]; ids,inv = np.unique(f,return_inverse=True); f = inv.reshape(-1,3)
        p=P3[ids]; n=N3[ids]
        g = np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]); s = (g*n[f].mean(1)).sum(1)
        f[s<0] = f[s<0][:,::-1]
        f = f[np.linalg.norm(g,axis=1)>1e-9]
        out[nom]=(p,n,f,Q[ids])
    return out

def bords(F):
    """Arêtes de bord orientées."""
    E={}
    for a,b,c in F:
        for e in ((a,b),(b,c),(c,a)): E[e]=1
    return [e for e in E if (e[1],e[0]) not in E]

def panneau(nom, D, m, parent=None, rebord=.0, sens=1, angle=40, deport=0.0, sym=False):
    """Objet Blender d'un panneau, avec rebord rentrant ; sens=-1 : normales inversées."""
    p,n,f,_ = D; n = n*sens; p = p+n*deport; f = f if sens>0 else f[:,::-1]
    V=[p];N=[n];FF=[tuple(x) for x in f]
    if rebord:
        bd = bords(f); q={}; k=len(p); V2=[];N2=[]
        for a,b in bd:
            d = p[b]-p[a]; w = np.cross(d,(n[a]+n[b])/2); L=np.linalg.norm(w)
            if L<1e-9: continue
            w/=L; i=k+len(V2)
            V2 += [p[a],p[b],p[b]-n[b]*rebord,p[a]-n[a]*rebord]; N2 += [w]*4; FF.append((i,i+3,i+2,i+1))
        if V2: V.append(np.array(V2)); N.append(np.array(N2))
    V=np.vstack(V);N=np.vstack(N)
    return objet(nom,V,FF,m,parent,normales=N,angle=angle)
