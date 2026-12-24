# UV en mètres par projection, fusion par matériau, occlusion ambiante, export
import time
t0=time.time()
NOMMES=('feu_','miroir','ecran_','temoin_')
def garder(o): return o.name.startswith(NOMMES) 
par={}
for o in list(bpy.data.objects):
    if o.type!='MESH': continue
    me=o.data; mt=me.materials[0].name if me.materials else 'x'
    if 'uvok' not in o:
        l=(me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap'))
        n=len(me.polygons); 
        if n:
            co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3); li=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',li); no=np.empty(n*3);me.polygons.foreach_get('normal',no);no=no.reshape(-1,3); lt=np.empty(n,int);me.polygons.foreach_get('loop_total',lt)
            ax=np.repeat(np.abs(no).argmax(1),lt); c=co[li]; uv=np.where((ax==0)[:,None],c[:,[1,2]],np.where((ax==1)[:,None],c[:,[0,2]],c[:,[0,1]])); l.data.foreach_set('uv',uv.ravel())
    a=o.get('angle',40)
    if a>=0 and me.polygons: me.shade_auto(math.radians(a)) if hasattr(me,'shade_auto') else me.set_sharp_from_angle(angle=math.radians(a))
    if garder(o): continue
    par.setdefault((o.parent.name if o.parent else '',mt),[]).append(o)
# remonte dans le parent mobile : les nœuds listés restent, les autres sont aplatis
MOBILES=set(l.strip() for l in open('modele/mobiles.txt') if l.strip())
def ancre(o):
    p=o.parent
    while p and p.name not in MOBILES: p=p.parent
    return p
groupes={}
for (pn,mt),L in par.items():
    for o in L: a=ancre(o); groupes.setdefault((a.name if a else 'voiture',mt),[]).append(o)
for (an,mt),L in groupes.items():
    A=bpy.data.objects[an]; Mi=monde(A).inverted(); W=[(o,Mi@monde(o)) for o in L]
    for o,M in W:
        if o.data.users>1: o.data=o.data.copy()
        # normales personnalisées conservées par transform
        o.data.transform(M); 
        o.parent=A; o.matrix_parent_inverse=Matrix(); o.location=(0,0,0);o.rotation_euler=(0,0,0);o.scale=(1,1,1)
    if len(L)>1:
        co=[];no=[];uv=[];lv=[];ls=[];n0=0;l0=0
        for o in L:
            me=o.data; nv,nl,np_=len(me.vertices),len(me.loops),len(me.polygons)
            c=np.empty(nv*3,np.float32);me.vertices.foreach_get('co',c);v=np.empty(nl,np.int32);me.loops.foreach_get('vertex_index',v);n=np.empty(nl*3,np.float32);me.corner_normals.foreach_get('vector',n);u=np.empty(nl*2,np.float32);me.uv_layers[0].data.foreach_get('uv',u);s=np.empty(np_,np.int32);me.polygons.foreach_get('loop_start',s)
            co.append(c);no.append(n);uv.append(u);lv.append(v+n0);ls.append(s+l0);n0+=nv;l0+=nl
        m=bpy.data.meshes.new('j'); m.vertices.add(n0);m.vertices.foreach_set('co',np.concatenate(co));m.loops.add(l0);m.loops.foreach_set('vertex_index',np.concatenate(lv));S=np.concatenate(ls);m.polygons.add(len(S));m.polygons.foreach_set('loop_start',S)
        m.materials.append(L[0].data.materials[0]); m.uv_layers.new(name='UVMap').data.foreach_set('uv',np.concatenate(uv)); m.update(calc_edges=True); m.shade_smooth(); m.normals_split_custom_set(np.concatenate(no).reshape(-1,3))
        L[0].data=m
        for o in L[1:]: bpy.data.objects.remove(o)
    L[0].name=f'{an}__{mt}'
for o in bpy.data.objects:
    if o.type=='MESH' and garder(o):
        a=ancre(o); M=monde(a).inverted()@monde(o); o.data=o.data.copy() if o.data.users>1 else o.data; o.data.transform(M); o.parent=a; o.location=(0,0,0); o.rotation_euler=(0,0,0)
for o in list(bpy.data.objects):
    if o.type=='EMPTY' and o.name not in MOBILES and o.name!='voiture' and not o.children: bpy.data.objects.remove(o)
for o in bpy.data.objects: bpy.context.scene.collection.objects.link(o)
bpy.context.view_layer.update()
# occlusion ambiante par sommet
from mathutils.bvhtree import BVHTree
V=[];F=[];LM=[o for o in bpy.data.objects if o.type=='MESH' and o.data.polygons]
for o in LM:
    if o.data.materials[0].name in ('vitre_claire','vitre_teintee','glace_optique','glace_rouge','icones','fil_degivrage'): continue
    M=np.array(monde(o)); me=o.data; co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)@M[:3,:3].T+M[:3,3]; b=len(V); V.extend(map(tuple,co)); F.extend(tuple(b+i for i in p.vertices) for p in me.polygons)
T=BVHTree.FromPolygons(V,F); rng=np.random.default_rng(1)
g=(1+5**.5)/2; K=20; dirs=[]
for i in range(K): z=1-(i+.5)/K; r=math.sqrt(1-z*z); dirs.append((r*math.cos(2*math.pi*i/g),r*math.sin(2*math.pi*i/g),z))
SANS=('vitre_claire','vitre_teintee','glace_optique','glace_rouge','icones','ecran_combine','ecran_central','sangle')
def cuire(o):
    q=o; fond=.12
    while q:   # pièces que l'on voit surtout ouvertes : ombre moins dense
        if q.name.startswith(('porte_','hayon','tablette','flancs')): fond=.42
        q=q.parent
    M=monde(o); Mr=M.to_3x3(); me=o.data; ao={}; cn=me.corner_normals; vi=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',vi); val=np.ones((len(vi),4),np.float32)
    for li,v in enumerate(vi):
        n=cn[li].vector; k=(v,round(n.x,1),round(n.y,1),round(n.z,1))
        if k not in ao:
            caisse=me.materials[0].name=='peinture'
            nw=(Mr@Vector(n)).normalized(); p=M@me.vertices[int(v)].co+nw*(.014 if caisse else .0015); t=nw.orthogonal().normalized(); b=nw.cross(t); s=0
            for x,y,z in dirs:
                h=T.ray_cast(p,t*x+b*y+nw*z,.32)[3]
                s+= 1 if h is None else min(1,(h/.32)**.7)
            if o.data.materials[0].name=='ciel':   # garnissage simple épaisseur : on garde la face dégagée
                nw=-nw; p=M@me.vertices[int(v)].co+nw*.0015; t=nw.orthogonal().normalized(); b=nw.cross(t); s2=0
                for x,y,z in dirs:
                    h=T.ray_cast(p,t*x+b*y+nw*z,.32)[3]; s2+=1 if h is None else min(1,(h/.32)**.7)
                s=max(s,s2)
            ao[k]=s/K
        val[li,:3]=.88+.12*ao[k] if me.materials[0].name=='peinture' else fond+(1-fond)*ao[k]**1.15
    return val
if 'sansAO' not in sys.argv:
    # répartition sur plusieurs processus (le BVH est partagé par fork)
    import os,tempfile
    C=sorted([o for o in LM if o.data.materials[0].name not in SANS],key=lambda o:-len(o.data.loops)); W=max(1,min(6,os.cpu_count()-1)); lots=[[] for _ in range(W)]; charge=[0]*W
    for o in C: i=charge.index(min(charge)); lots[i].append(o); charge[i]+=len(o.data.loops)
    d=tempfile.mkdtemp(); pid=[]
    for i,l in enumerate(lots):
        p=os.fork()
        if p==0:
            try: np.savez(f'{d}/{i}.npz',**{str(j):cuire(o) for j,o in enumerate(l)}); os._exit(0)
            except BaseException as e: print('AO',e); os._exit(1)
        pid.append(p)
    for p in pid: assert os.waitpid(p,0)[1]==0
    for i,l in enumerate(lots):
        z=np.load(f'{d}/{i}.npz')
        for j,o in enumerate(l): o.data.color_attributes.new('Color','BYTE_COLOR','CORNER').data.foreach_set('color',z[str(j)].ravel())
        os.remove(f'{d}/{i}.npz')
    os.rmdir(d)
print('groupes',len(groupes),'sommets',sum(len(o.data.vertices) for o in LM),'t',round(time.time()-t0,1))
json.dump({'icones':ICONES,'cases':ATLAS},open('app/data/icones.json','w'))
sortie='essais/clio.glb'
bpy.ops.export_scene.gltf(filepath=sortie,export_yup=True,export_apply=False,export_vertex_color='ACTIVE' if 'sansAO' not in sys.argv else 'NONE',export_all_vertex_colors=False)
