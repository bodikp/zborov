"""Generate diagnostic clay views of the shared parish geometry."""
import bpy, gzip, hashlib, json, sys
import numpy as np
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'packages/renderer'))
from cycles_common import orient,use_view
args=sys.argv[sys.argv.index('--')+1:]
out=Path(args[0]).resolve()
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=4
s.cycles.max_bounces=0
s.cycles.use_denoising=False
s.render.resolution_percentage=100
s.world=bpy.data.worlds.new('Studio')
s.world.color=(.53,.53,.53)
s.view_settings.view_transform='Standard'
mat=bpy.data.materials.new('White clay')
mat.use_nodes=True
nodes=mat.node_tree.nodes
links=mat.node_tree.links
ao=nodes.new('ShaderNodeAmbientOcclusion')
ao.samples=6
ao.inputs['Distance'].default_value=1.1
geo=nodes.new('ShaderNodeNewGeometry')
dot=nodes.new('ShaderNodeVectorMath')
dot.operation='DOT_PRODUCT'
dot.inputs[1].default_value=(.17,-.20,.28)
links.new(geo.outputs['Normal'],dot.inputs[0])
add=nodes.new('ShaderNodeMath')
add.operation='ADD'
links.new(dot.outputs['Value'],add.inputs[0])
add.inputs[1].default_value=.56
em=nodes.new('ShaderNodeEmission')
links.new(add.outputs[0],em.inputs['Strength'])
links.new(ao.outputs['Color'],em.inputs['Color'])
links.new(em.outputs[0],nodes.get('Material Output').inputs[0])
raw=gzip.decompress((out/'mesh.json.gz').read_bytes())
stations=(out/'stations.json').read_bytes()
revision=json.loads((out/'revision.json').read_bytes())
for name,data in [('mesh',raw),('stations',stations)]:
    if hashlib.sha256(data).hexdigest()!=revision[name]:
        raise ValueError('Changed input: '+name)
for part in json.loads(raw):
    data=bpy.data.meshes.new(part['name'])
    xyz=orient(np.array(part['vertices']).reshape(-1,3))
    data.from_pydata(xyz.tolist(),[],np.array(part['faces']).reshape(-1,3).tolist())
    data.update()
    o=bpy.data.objects.new(part['name'],data)
    o['role']=part['role']
    s.collection.objects.link(o)
    data.materials.append(mat)
views=json.loads(stations)
for key,row in views.items():
    c=bpy.data.objects.new(key,bpy.data.cameras.new(key))
    s.collection.objects.link(c)
    use_view(c,row['camera'],row['camera']['aspect'])
    c.data.clip_start=.025
    c.data.clip_end=400
    s.camera=c
def select(key):
    row=views[key]
    s.camera=s.objects[key]
    for o in s.objects:
        role=o.get('role','')
        if role:
            o.hide_render=o.hide_viewport=role not in row['roles']
    s.render.resolution_x=row['width']
    s.render.resolution_y=row['height']
select(next(iter(views)))
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'church.blend'),compress=True)
for key in args[1:] or views:
    select(key)
    s.render.filepath=str(out/(key+'-clay.png'))
    bpy.ops.render.render(write_still=True)
