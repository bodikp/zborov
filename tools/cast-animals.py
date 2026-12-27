"""Blender 4.3 • convert the pinned Rocketbox animals and bake three looping actions."""
from pathlib import Path
import math
import sys

import bpy
import numpy as np
from mathutils import Quaternion, Vector

source, output = map(Path, sys.argv[sys.argv.index('--') + 1:][:2])
output.mkdir(exist_ok=True, parents=True)
(output / 'LICENSE.txt').write_bytes((source / 'LICENSE.md').read_bytes())
species = {
    'dog': ('Dog_Beagle_01', 'beagle', .94, .128, (62,38,21,47)),
    'cow': ('Cow_Black_01', 'cow_black', 1.53, .30, (61,39,19,34)),
    'horse': ('Horse_Brown_01', 'horse_brown', 1.28, .36, (45,37,22,32))
}


def bake(key):
    base, filename, stride_seconds, step, bow = species[key]
    folder = source / 'Assets/Animals' / base
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=str(folder / 'Export' / (base + '.fbx')), use_image_search=False)
    scene = bpy.context.scene
    scene.render.fps = 30
    body = next(o for o in scene.objects if o.type == 'MESH')
    arm = next(o for o in scene.objects if o.type == 'ARMATURE')
    # One subdivision keeps the photographed markings and rounds faceted ears.
    mod = body.modifiers.new(name='Coat', type='SUBSURF')
    mod.levels = mod.render_levels = 1
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.modifier_move_to_index(modifier=mod.name, index=0)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    for face in body.data.polygons:
        face.use_smooth = True
    mat = body.data.materials[0]
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    bs = nodes.new('ShaderNodeBsdfPrincipled')
    links.new(bs.outputs[0], nodes.new('ShaderNodeOutputMaterial').inputs[0])
    bs.inputs['Roughness'].default_value = .71
    prefix = folder / 'Textures' / filename
    diffuse = nodes.new('ShaderNodeTexImage')
    diffuse.image = bpy.data.images.load(str(prefix) + '_color.tga')
    links.new(diffuse.outputs[0], bs.inputs['Base Color'])
    bump = bpy.data.images.load(str(prefix) + '_bump.tga')
    bump.colorspace_settings.name = 'Non-Color'
    bump.scale(1024, 1024)
    h = np.empty(1024*1024*4, np.float32)
    bump.pixels.foreach_get(h)
    dy, dx = np.gradient(h.reshape(1024,1024,4)[:,:,0])
    normals = np.stack((-2*dx, -2*dy, np.ones_like(dx)), axis=2)
    normals /= np.linalg.norm(normals, axis=2, keepdims=True)
    tex = nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.new(key + '_normal', 1024, 1024, is_data=True)
    tex.image.pixels.foreach_set(np.dstack((.5*normals+.5, np.ones_like(dx))).ravel())
    tex.image.update()
    normal = nodes.new('ShaderNodeNormalMap')
    links.new(tex.outputs[0], normal.inputs['Color'])
    links.new(normal.outputs[0], bs.inputs['Normal'])
    # Rocketbox parents forelegs to Neck. Decouple them in the bind pose
    # so that extending the neck toward the ground keeps both paws planted.
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    for b in arm.data.edit_bones:
        if b.name.endswith(' Clavicle'):
            b.use_connect=False
            b.parent=b.parent.parent
    bpy.ops.object.mode_set(mode='OBJECT')
    bones = {b.name.split(' ',1)[1]: b for b in arm.pose.bones}
    bones['Ear R'] = bones.get('Ear R',bones.get('EarR'))
    world = {k:arm.matrix_world @ b.bone.matrix_local for k,b in bones.items()}
    axes = {k:m.to_quaternion() for k,m in world.items()}
    leg_names = [('UpperArm','Forearm','Hand','Finger0'), ('Thigh','Calf','Foot','Toe0')]
    # Solve sagittal plane leg angles using a damped inverse of the 3-link Jacobian.
    # Coordinates are forward and up. Preserve the animal's resting hock direction.
    def leg(side, back, forward, lift):
        names = [side+' '+n for n in leg_names[back]]
        chain = np.array([[-world[n][1][3], world[n][2][3]] for n in names])
        links = np.diff(chain,axis=0)
        goal = links.sum(0) + [forward,lift]
        a = np.zeros(3)
        for _ in range(11):
            x,y = links.T
            s,c = np.sin(a),np.cos(a)
            current = np.array([x*c-y*s,x*s+y*c])
            jac = np.array([-current[1],current[0]])
            a += jac.T @ np.linalg.solve(jac@jac.T+np.eye(2)*step**2*.006,goal-current.sum(1))
        for n,r in zip(names, np.diff(np.r_[0,a,0])):
            turn(n, -math.degrees(r))

    def turn(name, x=0, y=0, z=0):
        b = bones[name]
        q = Quaternion((0,0,1),math.radians(z)) @ Quaternion((0,1,0),math.radians(y)) @ Quaternion((1,0,0),math.radians(x))
        b.rotation_mode = 'QUATERNION'
        b.rotation_quaternion = axes[name].inverted() @ q @ axes[name]
        b.keyframe_insert('rotation_quaternion',frame=frame)
    arm.animation_data_create()
    for action,length in [('Watch',5.6),('Walk',stride_seconds),('Sniff' if key=='dog' else 'Graze',6)]:
        act = bpy.data.actions.new(action)
        arm.animation_data.action = act
        count = round(length*30)
        for frame in range(count+1):
            t = frame/count
            p = math.tau*t
            walking = action == 'Walk'
            # Two weight transfers per stride. Solve each foot relative to
            # the lowered pelvis so the supporting sole stays on the floor.
            drop = .027*step*(1+math.cos(2*p-.4)) if walking else 0
            hip=bones['Pelvis']
            hip.location = world['Pelvis'].to_3x3().inverted() @ Vector((0,0,-drop))
            hip.keyframe_insert('location',frame=frame)
            down = 0 if walking or action=='Watch' else min(1,(1-math.cos(p))*.94)
            nod = 2.8*math.sin(2*p) if walking else 2*math.sin(3*p)+down*2*math.sin(7*p)
            yaw = 3*math.sin(p) if walking else (18-11*down)*math.sin(p+.45)*(.65+.35*math.cos(p*2))
            # The head counter-rotates as the base of the neck lowers.
            base_pitch, middle, upper, muzzle = bow
            turn('Neck',down*base_pitch)
            turn('Neck1',down*middle+nod*.55,0,yaw*.45)
            turn('Neck2',down*upper+nod*.45,0,yaw*.3)
            turn('Head',down*(muzzle-base_pitch-middle-upper)+1.4*math.cos(p*4),3*math.sin(p*2),yaw*.25)
            turn('Xtra Mouth',-down*(1-math.cos(p*8))*2)
            for j,side in enumerate(['L','R']):
                turn('Ear '+side,(3 if key=='dog' else 11)*max(0,math.sin(p*2+j*2))**10,0,5*math.sin(3*p+j))
                for back in range(2):
                    phase = (t+.5*j+(.24 if back else 0))%1
                    swing = max(0,(phase-.6)/.4)
                    forward = (.5-phase/.6) if not swing else -.5+swing-math.sin(math.tau*swing)/math.tau
                    lift = .23*math.sin(math.pi*swing)**2
                    leg(side, back,step*forward if walking else 0,step*lift+drop if walking else 0)
            for i,name in enumerate(['Tail','Tail1','Tail2','Tail3']):
                sway = math.sin(p*(1 if walking else 4)-i*.66)
                sway *= (.38+i*.19) * (1 if walking else .67+.33*math.sin(2*p))
                turn(name, -41 if key=='horse' and i==0 else -9 if key=='horse' else 0,
                     10*sway if key=='dog' else 4*sway, 3*sway)
        track = arm.animation_data.nla_tracks.new()
        track.name = action
        track.strips.new(action,0,act)
        arm.animation_data.action = None
    scene.frame_set(0)
    bpy.ops.export_scene.gltf(filepath=str(output/(key+'.glb')), export_format='GLB',
        export_image_format='JPEG', export_jpeg_quality=91, export_animation_mode='NLA_TRACKS',
        export_frame_range=False, export_force_sampling=True, export_optimize_animation_size=True)


for subject in sys.argv[sys.argv.index('--')+3:] or species:
    bake(subject)
