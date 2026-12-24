import sys; sys.path.insert(0,'modele')
from exterieur import *
reset(); r=noeud('voiture'); construire_ext(r)
for o in bpy.data.objects: bpy.context.scene.collection.objects.link(o)
bpy.ops.export_scene.gltf(filepath='essais/e.glb',export_yup=True,export_apply=False)
