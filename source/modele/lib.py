"""Outils de modélisation : x = droite, y = avant, z = haut, en mètres."""
import bpy, bmesh, math, json
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.geometry import delaunay_2d_cdt, intersect_point_tri_2d

ICONES = []          # ordre des cases de l'atlas d'icônes
ATLAS = 12           # cases par côté

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(nom):
    m = bpy.data.materials.get(nom)
    if not m:
        m = bpy.data.materials.new(nom); m.use_nodes = True
    return m

def noeud(nom, parent=None, loc=(0,0,0), rot=(0,0,0)):
    o = bpy.data.objects.new(nom, None)
    if parent: o.parent = parent
    o.location = loc; o.rotation_euler = rot
    return o

def objet(nom, V, F, m, parent=None, lisse=True, angle=40, normales=None, uv=None):
    me = bpy.data.meshes.new(nom); me.from_pydata([tuple(map(float,v)) for v in V], [], [tuple(map(int,f)) for f in F]); me.update()
    o = bpy.data.objects.new(nom, me)
    me.materials.append(mat(m))
    if parent: o.parent = parent
    if lisse: me.shade_smooth()
    o['angle'] = angle if normales is None else -1
    if normales is not None:
        me.normals_split_custom_set_from_vertices([tuple(n) for n in normales])
    if uv is not None:
        l = me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for li in p.loop_indices: l.data[li].uv = uv[me.loops[li].vertex_index]
        o['uvok'] = 1
    return o

def applique(o):
    # l'objet est évalué seul dans la scène : les autres n'y sont reliés qu'à l'export
    c = bpy.context.scene.collection; p = o.parent; o.parent = None; c.objects.link(o)
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
    c.objects.unlink(o); o.parent = p
    o.modifiers.clear(); o.data = me
    return o

def biseau(o, r, seg=2, angle=30):
    if r <= 0: return o
    b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = math.radians(angle); b.harden_normals = False
    return applique(o)

def subdiv(o, n=1):
    s = o.modifiers.new('s', 'SUBSURF'); s.levels = n; s.render_levels = n
    return applique(o)

def epaisseur(o, e, off=-1):
    s = o.modifiers.new('e', 'SOLIDIFY'); s.thickness = e; s.offset = off
    return applique(o)

def boite(nom, t, loc, m, parent=None, rot=(0,0,0), r=.003, seg=2, haut=None):
    """Boîte aux arêtes arrondies ; haut=(sx,sy) resserre la face du dessus."""
    a,b,c = t[0]/2,t[1]/2,t[2]/2; h = haut or (1,1)
    V = [(-a,-b,-c),(a,-b,-c),(a,b,-c),(-a,b,-c),(-a*h[0],-b*h[1],c),(a*h[0],-b*h[1],c),(a*h[0],b*h[1],c),(-a*h[0],b*h[1],c)]
    F = [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    o = objet(nom, V, F, m, parent); o.location = loc; o.rotation_euler = rot
    return biseau(o, min(r, min(t)*.45), seg)

def prisme(nom, pts, e, m, parent=None, M=None, r=.002, seg=2):
    """Contour 2D (x,z) extrudé de e vers -y (face visible côté -y)."""
    n = len(pts); aire = sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n))
    if aire < 0: pts = pts[::-1]
    V = [(x,0,z) for x,z in pts]+[(x,-e,z) for x,z in pts]
    F = [tuple(range(n))[::-1], tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    F = [f[::-1] for f in F]
    F[0] = tuple(range(n))[::-1]; F[1] = tuple(range(n,2*n))
    o = objet(nom, V, F, m, parent)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free()
    biseau(o, r, seg, 25)
    if M is not None: o.matrix_local = M
    return o

def spline(P, n, ferme=False):
    """Catmull-Rom centripète passant par P, n points par segment."""
    P = np.array(P, float); k = len(P); out = []
    seg = k if ferme else k-1
    for i in range(seg):
        g = lambda j: P[j%k] if ferme else (P[j] if 0<=j<k else (2*P[0]-P[1] if j<0 else 2*P[-1]-P[-2]))
        a,b,c,d = g(i-1),g(i),g(i+1),g(i+2)
        t0=0; t1=t0+max(np.linalg.norm(b-a),1e-9)**.5; t2=t1+max(np.linalg.norm(c-b),1e-9)**.5; t3=t2+max(np.linalg.norm(d-c),1e-9)**.5
        for t in np.linspace(t1,t2,n,endpoint=False):
            A1=(t1-t)/(t1-t0)*a+(t-t0)/(t1-t0)*b; A2=(t2-t)/(t2-t1)*b+(t-t1)/(t2-t1)*c; A3=(t3-t)/(t3-t2)*c+(t-t2)/(t3-t2)*d
            B1=(t2-t)/(t2-t0)*A1+(t-t0)/(t2-t0)*A2; B2=(t3-t)/(t3-t1)*A2+(t-t1)/(t3-t1)*A3
            out.append((t2-t)/(t2-t1)*B1+(t-t1)/(t2-t1)*B2)
    if not ferme: out.append(P[-1])
    return np.array(out)

def grille(nom, S, m, parent=None, ferme_u=False, ferme_v=False, bouchons=False, angle=40, inv=False):
    """Surface à partir d'un tableau S[i][j] de points 3D."""
    S = np.array(S, float); a,b = S.shape[:2]; V = S.reshape(-1,3); F = []
    for i in range(a if ferme_u else a-1):
        for j in range(b if ferme_v else b-1):
            f = (i*b+j, i*b+(j+1)%b, ((i+1)%a)*b+(j+1)%b, ((i+1)%a)*b+j)
            F.append(f[::-1] if inv else f)
    if bouchons:
        F.append(tuple(range(b)) if inv else tuple(range(b))[::-1]); F.append(tuple((a-1)*b+j for j in range(b))[::-1] if inv else tuple((a-1)*b+j for j in range(b)))
    o = objet(nom, V, F, m, parent, angle=angle)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    if bouchons or (ferme_u and ferme_v): bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    if o.data.polygons: o.data.shade_smooth()
    return o

def tube(nom, P, r, m, parent=None, n=10, ferme=False, bouts=True, lissage=0):
    P = spline(P, lissage, ferme) if lissage else np.array(P, float)
    k = len(P); R = r if hasattr(r,'__len__') else [r]*k
    if len(R)!=k: R = np.interp(np.linspace(0,1,k), np.linspace(0,1,len(R)), R)
    T = np.array([P[(i+1)%k]-P[i-1] if ferme or 0<i<k-1 else (P[1]-P[0] if i==0 else P[-1]-P[-2]) for i in range(k)]); T /= np.linalg.norm(T,axis=1)[:,None]
    u = np.cross(T[0],[0,0,1]);  u = np.cross(T[0],[0,1,0]) if np.linalg.norm(u)<.1 else u
    S = []
    for i in range(k):
        u = u-T[i]*np.dot(u,T[i]); u /= np.linalg.norm(u); w = np.cross(T[i],u)
        S.append([P[i]+R[i]*(math.cos(a)*u+math.sin(a)*w) for a in np.linspace(0,2*math.pi,n,endpoint=False)])
    return grille(nom, S, m, parent, ferme_u=ferme, ferme_v=True, bouchons=bouts and not ferme, angle=50)

def tour(nom, prof, m, parent=None, n=32, loc=(0,0,0), axe='z', rot=None, angle=35):
    """Révolution d'un profil [(rayon, hauteur)]."""
    S = [[(r*math.cos(a), r*math.sin(a), h) for a in np.linspace(0,2*math.pi,n,endpoint=False)] for r,h in prof]
    o = grille(nom, S, m, parent, ferme_v=True, angle=angle)
    if prof[0][0] > 1e-5 or prof[-1][0] > 1e-5: pass
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()
    o.rotation_euler = rot or {'z':(0,0,0),'x':(0,math.pi/2,0),'y':(-math.pi/2,0,0)}[axe]; o.location = loc
    return o

def icone(nom, cle, taille, loc, parent=None, rot=(0,0,0), m='icones'):
    """Petit rectangle portant l'icône `cle`, face vers -y par défaut."""
    if cle not in ICONES: ICONES.append(cle)
    i = ICONES.index(cle); c = i%ATLAS; l = i//ATLAS; e = .002
    w,h = (taille if hasattr(taille,'__len__') else (taille,taille))
    V = [(-w/2,0,-h/2),(w/2,0,-h/2),(w/2,0,h/2),(-w/2,0,h/2)]
    u0,u1 = c/ATLAS+e,(c+1)/ATLAS-e; v0,v1 = 1-(l+1)/ATLAS+e,1-l/ATLAS-e
    o = objet(nom, V, [(0,1,2,3)], m, parent, lisse=False, uv=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)]); o.location = loc; o.rotation_euler = rot
    return o

def miroir(o, nom=None, parent=None):
    """Copie symétrique (x -> -x), géométrie recalculée dans le repère du nouveau parent."""
    me = o.data.copy(); W = o.matrix_world if o.parent is None else monde(o)
    me.transform(W); me.transform(Matrix.Diagonal((-1,1,1,1))); me.flip_normals()
    n = bpy.data.objects.new(nom or o.name+'_g', me)
    for k in ('angle','uvok'):
        if k in o: n[k] = o[k]
    if parent: n.parent = parent; me.transform(monde(parent).inverted())
    return n

def monde(o):
    M = o.matrix_local.copy() if o.type!='EMPTY' else Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)
    if o.type!='EMPTY': M = Matrix.LocRotScale(o.location, o.rotation_euler.to_quaternion(), o.scale)
    return (monde(o.parent) @ M) if o.parent else M

def spline_nat(t, Y, x):
    """Spline cubique naturelle (Y : n x d) évaluée en x."""
    n = len(t); h = np.diff(t); A = np.eye(n); B = np.zeros((n,)+Y.shape[1:])
    for i in range(1,n-1):
        A[i,i-1]=h[i-1]; A[i,i]=2*(h[i-1]+h[i]); A[i,i+1]=h[i]
        B[i]=6*((Y[i+1]-Y[i])/h[i]-(Y[i]-Y[i-1])/h[i-1])
    M = np.linalg.solve(A, B.reshape(n,-1)).reshape(Y.shape)
    k = np.clip(np.searchsorted(t,x)-1,0,n-2); H=h[k]; a=(t[k+1]-x)/H; b=(x-t[k])/H
    ex = (slice(None),)+(None,)*(Y.ndim-1)
    a=a[ex];b=b[ex];H=H[ex]
    return a*Y[k]+b*Y[k+1]+((a**3-a)*M[k]+(b**3-b)*M[k+1])*H*H/6
