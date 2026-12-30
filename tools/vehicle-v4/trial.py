"""Apply a recovered displacement field to editable V3 geometry."""
from pathlib import Path
import sys,bpy,numpy as np
sys.path.insert(0,str(Path(__file__).parent))
from field import warp
folder,*names=sys.argv[sys.argv.index('--')+1:]
folder=Path(folder).resolve()
for name in names:
    bpy.ops.wm.open_mainfile(filepath=str(folder/'base.blend'))
    w=np.load(folder/(name+'.npy'))
    for obj in bpy.context.scene.objects:
        if obj.type!='MESH' or obj.hide_render:continue
        m=obj.data
        points=np.zeros(3*len(m.vertices),'f')
        m.vertices.foreach_get('co',points)
        xyz=points.reshape(-1,3).astype(float)
        target=warp(xyz,w,name=='fair')
        m.vertices.foreach_set('co',target.astype('f').ravel())
        m.update()
        obj.select_set(True)
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(folder/(name+'.glb')),use_selection=True,export_apply=True,export_extras=True)
