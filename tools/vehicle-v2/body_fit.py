"""Smooth mirrored Golf cage corrections. Fit outside Blender, apply on the original
Blender scene with --apply input.json output_dir after --. Units are metres."""
from pathlib import Path
import sys
import json
import numpy as np

# Longitudinal and vertical controls around the visible skin. Third coordinate
# distinguishes the centre section from the sides, where the surface wraps.
anchors = np.array([(x,y,z) for x in [-2,-1.7,-1.32,-.8,-.22,.4,.93,1.36,1.71,2]
                    for y in [.27,.57,.86,1.15,1.43]
                    if y<1.05 or (-1.8<=x<=.93 and (y<1.3 or x<.5))
                    for z in ([.08,.76] if y>1.3 or abs(x)>1.65 else [.76])])

def weights(xyz):
    points=xyz.copy()
    points[:,2]=np.abs(points[:,2])
    d=(points[:,None]-anchors)/[.265,.205,.345]
    w=np.exp(-.5*np.sum(d*d,axis=2))
    return w/(w.sum(axis=1,keepdims=True)+.05)

def allowance(xyz):
    x,y,z=xyz.T
    # Preserve the extremes of overall length, width and roof height.
    scales=np.column_stack([np.clip((2.10-abs(x))/.115,0,1),
                            np.clip((1.48-y)/.085,0,1),
                            np.clip(z/.38,-1,1)*np.clip((.89-abs(z))/.065,0,1)])
    return scales

def solve(folder,camfile,guide,output,previous):
    from calibration import View,cameras
    from PIL import Image
    from scipy.ndimage import binary_erosion,binary_fill_holes,distance_transform_edt,map_coordinates
    from register_guides import apply
    cameras.update(json.loads(camfile.read_text()))
    matrices,values=[],[]
    for name in (['front','rear','profile'] if guide=='multi' else ['front','rear']):
        cam=cameras[name]
        view=View(name,cam['width'])
        h,w=cam['height'],cam['width']
        depth=np.fromfile(folder/(name+'.f32'),'<f4').reshape(h,w)
        mask=binary_fill_holes(np.isfinite(depth))
        if guide in ('photo','multi'):
            ref=np.asarray(Image.open(folder/(name+'-mask.png')).getchannel('A'))>=128
        else:
            mat=np.array(json.loads((Path(guide)/(name+'.json')).read_text())['matrix'])
            clay=np.asarray(Image.open(Path(guide)/(name+'.png')).convert('RGB')).max(2)>10
            xy=apply(np.indices((h,w)).reshape(2,-1)[::-1].T,np.linalg.inv(mat))
            ref=map_coordinates(binary_fill_holes(clay).astype(float),xy[:,::-1].T,order=1).reshape(h,w)>.5
        d=distance_transform_edt(~ref)-distance_transform_edt(ref)
        d-=np.sign(d)*.5
        gy,gx=np.gradient(d)
        ids=np.fromfile(folder/(name+'-materials.u16'),'<u2').reshape(h,w)
        labels=json.loads((folder/(name+'-materials.json')).read_text())
        fixed=[i for i,label in enumerate(labels) if label.split()[0]=='tyre']
        y,x=np.where(mask&~binary_erosion(mask)&np.isfinite(depth)&~np.isin(ids,fixed))
        pixels=np.c_[x,y]+.5
        xyz=view.eye+(np.c_[(pixels-view.center)/view.f,np.ones(len(y))]@view.rotation)/depth[y,x,None]
        slope=np.c_[gx[y,x],gy[y,x]]
        deriv=np.stack([(view.uv(xyz+v)-pixels)/1e-5 for v in np.eye(3)*1e-5],axis=2)
        normals=np.einsum('ij,ijk->ik',slope,deriv)*allowance(xyz)
        matrices.append((weights(xyz)[:,:,None]*normals[:,None]).reshape(len(y),-1))
        values.append(-d[y,x]-.5)
    a,b=np.vstack(matrices),np.concatenate(values)
    prior=np.zeros(a.shape[1]) if not previous else np.array(json.loads(previous.read_text())).ravel()
    step=np.zeros_like(prior)
    for _ in range(6):
        w=1/np.sqrt(1+((a@step-b)/3)**2)
        gram=(a.T*w)@a
        step=np.linalg.solve(gram+np.eye(len(step))*300**2,a.T@(w*b)-prior*130**2)
        step=np.clip(step,-.024,.024)
    params=np.clip(prior+step,-.036,.036).reshape(-1,3)
    print('RMS proposal in mm',np.sqrt(np.mean(step**2))*1000)
    output.write_text(json.dumps(params.round(6).tolist(),indent=1)+'\n')

def deform(file,out):
    import bpy
    params=np.asarray(json.loads(file.read_text()))
    assert params.shape==anchors.shape
    bpy.context.view_layer.update()
    for ob in bpy.context.scene.objects:
        if ob.type!='MESH' or ob.name.startswith(('Wheel ','Tyre','Hub symbol')):continue
        mesh=ob.data
        m=np.asarray(ob.matrix_world)
        p=np.empty((len(mesh.vertices),3),np.float32)
        mesh.vertices.foreach_get('co',p.ravel())
        world=p@m[:3,:3].T+m[:3,3]
        xyz=world[:,[0,2,1]]*[1,1,-1]
        shift=allowance(xyz)*(weights(xyz)@params)
        p+=(shift[:,[0,2,1]]*[1,-1,1])@np.linalg.inv(m[:3,:3]).T
        mesh.vertices.foreach_set('co',p.ravel())
        mesh.update()
    out.mkdir(exist_ok=True,parents=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'golf.blend'))
    bpy.ops.export_scene.gltf(filepath=str(out/'golf.glb'),export_apply=True,export_yup=True)

if __name__=='__main__':
    if '--apply' in sys.argv:
        deform(*(Path(a).resolve() for a in sys.argv[-2:]))
    else:
        folder,cam,guide,dest,*prev=sys.argv[1:]
        solve(Path(folder),Path(cam),guide,Path(dest),Path(prev[0]) if prev else None)
