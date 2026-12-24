import sys; sys.path.insert(0,'modele')
from carrosserie import *
reset()
B=bas();H=haut()
grille('b',B.grille(np.linspace(0,B.tu[-1],140),np.linspace(0,B.tv[-1],40)),'peinture');grille('h',H.grille(np.linspace(0,H.tu[-1],120),np.linspace(0,H.tv[-1],24)),'vitre')
for o in bpy.data.objects: bpy.context.scene.collection.objects.link(o)
bpy.ops.export_scene.gltf(filepath='essais/c.glb',export_yup=True)
