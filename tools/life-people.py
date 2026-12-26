"""Blender 4.3: bake Microsoft Rocketbox FBXs to independently reusable GLBs."""
import bpy, sys
from pathlib import Path
source, output = map(Path, sys.argv[sys.argv.index('--')+1:][:2])
output.mkdir(parents=True,exist_ok=True)
(output/"LICENSE.txt").write_bytes((source/"LICENSE.md").read_bytes())
jobs = {
 'guest':('Female_Adult_05','f_sit_table_gestic_thoughtful'),
 'host':('Male_Adult_08','m_sit_table_gestic_shrug_01'),
 'pedestrian':('Male_Adult_07','m_walk_neutral_01'),
 'neighbour':('Female_Adult_15','f_walk_neutral_01'),
 'farmer':('Male_Adult_14','m_idle_neutral_01')
}

def load(path):
    prev=set(bpy.data.objects)
    bpy.ops.import_scene.fbx(filepath=str(path),use_image_search=False)
    return next(o for o in set(bpy.data.objects)-prev if o.type=='ARMATURE')

def texture(mat, folder):
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    links=mat.node_tree.links
    nodes.clear()
    bs=nodes.new('ShaderNodeBsdfPrincipled')
    links.new(bs.outputs[0],nodes.new('ShaderNodeOutputMaterial').inputs[0])
    bs.inputs['Roughness'].default_value=.61 if 'head' in mat.name else .82
    for kind in ['color','normal']:
        paths=list(folder.glob('*_'+mat.name.split('_')[-1]+'_'+kind+'.tga'))
        if not paths:
            if kind=='color': raise ValueError(mat.name)
            continue
        im=bpy.data.images.load(str(paths[0]))
        normal=kind=='normal'
        if normal: im.colorspace_settings.name='Non-Color'
        size=min(im.size[0],1024 if normal or 'opacity' in mat.name else 2048)
        im.scale(size,size)
        node=nodes.new('ShaderNodeTexImage')
        node.image=im
        if normal:
            bump=nodes.new('ShaderNodeNormalMap')
            bump.inputs['Strength'].default_value=.65
            links.new(node.outputs[0],bump.inputs['Color'])
            links.new(bump.outputs[0],bs.inputs['Normal'])
        else:
            links.new(node.outputs[0],bs.inputs['Base Color'])
            if 'opacity' in mat.name:
                links.new(node.outputs[1],bs.inputs['Alpha'])

def bake(name,model,clip):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    folder=source/'Assets/Avatars/Adults'/model
    actor=load(folder/'Export'/(model+'.fbx'))
    meshes=[m for m in bpy.data.objects if m.type=='MESH']
    for m in meshes:
        for mat in m.data.materials: texture(mat,folder/'Textures')
    actor.animation_data_clear()
    motion=load(next(source.glob('Assets/Animations/*/'+clip+'.max.fbx')))
    scene=bpy.context.scene
    scene.frame_start=1
    scene.frame_end=int(motion.animation_data.action.frame_range[1])
    if name=='farmer': scene.frame_end=2
    # Transfer the animated joint frames, retaining the target bind offsets.
    pairs=[(b,motion.pose.bones[b.name]) for b in actor.pose.bones if b.name in motion.pose.bones]
    prev={}
    for frame in range(1,scene.frame_end+1):
        scene.frame_set(frame)
        for b,s in pairs:
            world=motion.matrix_world@s.matrix
            if b.parent:
                parent=motion.pose.bones[b.parent.name]
                rest=b.parent.bone.matrix_local.inverted()@b.bone.matrix_local
                basis=rest.inverted()@parent.matrix.inverted()@s.matrix
            else:
                basis=b.bone.matrix_local.inverted()@actor.matrix_world.inverted()@world
                b.location=basis.translation
                b.keyframe_insert('location',frame=frame)
            q=basis.to_quaternion()
            if b.name in prev and q.dot(prev[b.name])<0: q.negate()
            prev[b.name]=q.copy()
            b.rotation_mode='QUATERNION'
            b.rotation_quaternion=q
            b.keyframe_insert('rotation_quaternion',frame=frame)
    actor.animation_data.action.name=name
    bpy.ops.object.select_all(action='DESELECT')
    for o in [actor,*meshes]: o.select_set(True)
    bpy.context.view_layer.objects.active=actor
    scene.frame_set(1)
    bpy.ops.export_scene.gltf(filepath=str(output/(name+'.glb')),use_selection=True,
        export_format='GLB',export_animation_mode='ACTIVE_ACTIONS',export_frame_range=True,
        export_image_format='JPEG',export_jpeg_quality=89,export_force_sampling=True,
        export_optimize_animation_size=True,export_anim_single_armature=False)
for key in sys.argv[sys.argv.index('--')+3:] or jobs:
    bake(key,*jobs[key])
