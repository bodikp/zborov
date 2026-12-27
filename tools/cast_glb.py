"""Write skinned glTF 2 with shared binds, material maps, face shapes and motion clips."""
import io
import json
import struct

import numpy as np


def normals(vertices, faces):
    a,b,c = vertices[faces.T]
    n = np.zeros_like(vertices)
    area = np.cross(b-a,c-a)
    for index in faces.T:
        np.add.at(n, index, area)
    return n/np.maximum(1e-8,np.linalg.norm(n,axis=1,keepdims=True))


class Character:
    def __init__(self,joints,parents):
        self.data = bytearray()
        self.ids = {n:i for i,n in enumerate(joints)}
        self.doc = dict(asset={'version':'2.0','generator':'Zborov • hm08','copyright':'MakeHuman CC0. CMU mocap, NSF EIA-0196217, BVH by Bruce Hahne.'},
                        scene=0,scenes=[dict(nodes=[self.ids['Hips']])],nodes=[],meshes=[],accessors=[],bufferViews=[],
                        materials=[],textures=[],images=[],animations=[])
        matrices = []
        for key,p in joints.items():
            parent = parents[key]
            record = dict(name=key,translation=(p-joints.get(parent,0)).tolist())
            children = [self.ids[k] for k,v in parents.items() if v==key]
            if children:
                record['children']=children
            self.doc['nodes'].append(record)
            m = np.eye(4)
            m[3,:3] = -p
            matrices.append(m.ravel())
        self.doc['skins'] = [dict(joints=list(self.ids.values()),skeleton=self.ids['Hips'],
                                  inverseBindMatrices=self.array(matrices,'MAT4'))]

    def block(self, raw):
        index = len(self.doc['bufferViews'])
        self.doc['bufferViews'].append(dict(buffer=0,byteOffset=len(self.data),byteLength=len(raw)))
        self.data.extend(raw)
        self.data.extend(b'\0'*(-len(raw)%4))
        return index

    def array(self,values,kind='VEC3',dtype='<f4',bounds=False):
        a = np.asarray(values,dtype=dtype)
        if not np.isfinite(a).all():
            raise ValueError('Invalid coordinate')
        entry = dict(bufferView=self.block(a.tobytes()),type=kind,count=len(a),
                     componentType={'<f4':5126,'<u2':5123}[dtype])
        if bounds:
            entry.update(min=np.atleast_1d(a.min(axis=0)).tolist(),max=np.atleast_1d(a.max(axis=0)).tolist())
        self.doc['accessors'].append(entry)
        return len(self.doc['accessors'])-1

    def texture(self,im,alpha,max_size):
        im.thumbnail((max_size,max_size))
        raw=io.BytesIO()
        im.convert('RGBA' if alpha else 'RGB').save(raw,format='PNG' if alpha else 'JPEG',quality=94)
        n=len(self.doc['textures'])
        self.doc['images'].append(dict(bufferView=self.block(raw.getvalue()),mimeType='image/png' if alpha else 'image/jpeg'))
        self.doc['textures'].append(dict(source=n))
        return dict(index=n)

    def material(self,name,base,normal=None,alpha=False,size=1536,rough=.73):
        pbr=dict(metallicFactor=0,roughnessFactor=rough,baseColorTexture=self.texture(base,alpha,size))
        mat=dict(name=name,pbrMetallicRoughness=pbr,doubleSided=True)
        if normal:
            mat['normalTexture']=self.texture(normal,False,1024)
        if alpha:
            mat.update(alphaMode='MASK',alphaCutoff=.35)
        self.doc['materials'].append(mat)
        return len(self.doc['materials'])-1

    def mesh(self,name,poses,uv,triangles,weight,material,targets=()):
        # Split UV seams only after deriving smooth normals and facial deltas.
        indices,faces = np.unique(triangles.reshape(-1,2),axis=0,return_inverse=True)
        vi,ti=indices.T
        if len(vi)>65535: raise ValueError(name)
        attrs=dict(POSITION=self.array(poses[0][vi],bounds=True),TEXCOORD_0=self.array(uv[ti],'VEC2'))
        norm=normals(poses[0],triangles[:,:,0])
        attrs['NORMAL']=self.array(norm[vi])
        joint=np.argsort(-weight[vi])[:,:4]
        w=np.take_along_axis(weight[vi],joint,1).clip(min=0)
        if np.any(w.sum(1)==0):raise ValueError('No weights on '+name)
        attrs['JOINTS_0']=self.array(joint,'VEC4','<u2')
        attrs['WEIGHTS_0']=self.array(w/w.sum(1)[:,None],'VEC4')
        primitive=dict(attributes=attrs,material=material,indices=self.array(faces.flatten(),'SCALAR','<u2'))
        mesh=dict(name=name,primitives=[primitive])
        if targets:
            primitive['targets']=[dict(POSITION=self.array((p-poses[0])[vi],bounds=True),
                                       NORMAL=self.array((normals(p,triangles[:,:,0])-norm)[vi])) for p in poses[1:]]
            mesh.update(weights=[0]*len(targets),extras=dict(targetNames=targets))
        self.doc['scenes'][0]['nodes'].append(len(self.doc['nodes']))
        self.doc['nodes'].append(dict(name=name,skin=0,mesh=len(self.doc['meshes'])))
        self.doc['meshes'].append(mesh)

    def animation(self,name,t,rot,pos):
        times=self.array(t,'SCALAR',bounds=True)
        clip=dict(name=name,samplers=[],channels=[])
        for key,path,data in [('Hips','translation',pos)]+[(k,'rotation',q) for k,q in rot.items()]:
            i=len(clip['samplers'])
            clip['samplers'].append(dict(input=times,output=self.array(data,'VEC4' if path=='rotation' else 'VEC3')))
            clip['channels'].append(dict(sampler=i,target=dict(node=self.ids[key],path=path)))
        self.doc['animations'].append(clip)

    def save(self,path):
        self.doc['buffers']=[dict(byteLength=len(self.data))]
        meta=json.dumps(self.doc,separators=(',',':')).encode()
        meta+=b' '*(-len(meta)%4)
        path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(self.data),len(meta),b'JSON')+
                         meta+struct.pack('<I4s',len(self.data),b'BIN\0')+self.data)
