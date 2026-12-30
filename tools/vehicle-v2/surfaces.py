"""Attach procedural material maps to a frozen Golf GLB. No photo inputs.
Run with input.glb output.glb. Geometry and the source file are left intact.
"""
from io import BytesIO
import json
from pathlib import Path
from struct import pack, unpack
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

source,output=map(Path,sys.argv[1:])
assert source.resolve()!=output.resolve()
raw=source.read_bytes()
magic,version,length,n,kind=unpack('<4sIII4s',raw[:20])
assert (magic,version,length,kind)==(b'glTF',2,len(raw),b'JSON')
doc=json.loads(raw[20:20+n])
assert len(doc['buffers'])==1 and raw[24+n:28+n]==b'BIN\0'
data=bytearray(raw[28+n:])
rng=np.random.default_rng(207)

def append(blob):
    entry={'buffer':0,'byteOffset':len(data),'byteLength':len(blob)}
    data.extend(blob)
    data.extend(b'\0'*(-len(data)%4))
    doc['bufferViews'].append(entry)
    return len(doc['bufferViews'])-1

def texture(name,rgb):
    stream=BytesIO()
    Image.fromarray(np.uint8(np.clip(rgb,0,255))).save(stream,format='PNG')
    images=doc.setdefault('images',[])
    images.append(dict(name=name,bufferView=append(stream.getvalue()),mimeType='image/png'))
    textures=doc.setdefault('textures',[])
    textures.append(dict(source=len(images)-1))
    return dict(index=len(textures)-1)

def uv_attr(uv):
    uv=np.ascontiguousarray(uv,dtype='<f4')
    assert np.isfinite(uv).all()
    doc['accessors'].append(dict(bufferView=append(uv.tobytes()),componentType=5126,
                                 count=len(uv),type='VEC2'))
    return len(doc['accessors'])-1

def coords(primitive):
    a=doc['accessors'][primitive['attributes']['POSITION']]
    buf=doc['bufferViews'][a['bufferView']]
    assert a['componentType']==5126 and buf.get('byteStride',12)==12
    start=buf.get('byteOffset',0)+a.get('byteOffset',0)
    return np.frombuffer(data,dtype='<f4',offset=start,count=3*a['count']).reshape(-1,3).copy()

# A continuous annular UV map wraps the outside face and the tread without
# an angular seam. Longitudinal channels and alternating diagonal shoulder cuts.
y,x=np.indices((1024,1024),dtype=float)+.5-512
radius=np.hypot(x,y)/1024
turn=np.arctan2(y,x)/(2*np.pi)
q=(radius-.335)/.00103
phase=turn*68+np.abs(q)*.017+np.where(q>0,.46,0.)
grooves=np.minimum.reduce([abs(q-offset) for offset in [-55,-18,18,55]])<3.6
slots=(abs((phase+.5)%1-.5)<.079)&(abs(q)>15)
cut=(grooves|slots)&(abs(q)<90)
ring=(abs(radius-.220)<.0016)|(abs(radius-.238)<.0015)
height=gaussian_filter(-cut.astype(float)+ring*.23,.93)
dy,dx=np.gradient(height)
normal=np.stack([-dx*1.9,dy*1.9,np.ones_like(dx)],axis=2)
normal/=np.linalg.norm(normal,axis=2,keepdims=True)
rubber=texture('Tread channels and bead',127.5*(normal+1))
shade=231-90*cut+9*ring+rng.normal(size=x.shape)*3
wear=texture('Rubber wear',np.repeat(shade[...,None],3,axis=2))
grain=rng.normal(size=(256,256))
rough=209+9*grain+45*gaussian_filter(grain,3,mode='wrap')
coat=texture('Clearcoat roughness',np.stack([np.full_like(grain,255),rough,np.zeros_like(grain)],axis=2))

# Only the four rotating wheels receive annular UVs.
from copy import deepcopy
trim=next(m for m in doc['materials'] if m['name']=='tyre')
doc['materials'].append(deepcopy(trim))
trim['name']='rubber trim'
for mesh in doc['meshes']:
    for prim in mesh['primitives']:
        if mesh['name'].split('.')[0]=='Tyre':prim['material']=len(doc['materials'])-1
        mat=doc['materials'][prim['material']]
        name=mat['name']
        if name not in ('tyre','enamel'):continue
        x,y,z=coords(prim).T
        if name=='tyre':
            x=x-np.where(x>0,1.2295,-1.3485)
            y=y-.315
            r=np.hypot(x,y)
            length=.335+(.774-np.abs(z))*1.03+np.where(np.abs(z)>.774,-1,1)*np.maximum(0,.315-r)*.77
            uv=np.column_stack([x,y])*(length/r)[:,None]+.5
            mat['normalTexture']=dict(**rubber,scale=.84)
            mat['pbrMetallicRoughness'].update(baseColorTexture=wear,baseColorFactor=[.0068,.0062,.0054,1])
        else:
            uv=np.column_stack([x+.34*z,y+.61*z])*3
            mat['extensions']['KHR_materials_clearcoat'].update(clearcoatRoughnessTexture=coat,
                clearcoatRoughnessFactor=.15,clearcoatFactor=.52)
        prim['attributes']['TEXCOORD_0']=uv_attr(uv)
# The original binary prefix holds every original accessor including positions,
# indices and normals. UV and texture blocks are appended after that prefix.
assert data[:len(raw)-28-n]==raw[28+n:]
doc['buffers'][0]['byteLength']=len(data)
body=json.dumps(doc,separators=(',',':')).encode()
body+=b' '*(-len(body)%4)
output.write_bytes(pack('<4sIII4s',magic,version,28+len(body)+len(data),len(body),kind)+body+
                   pack('<I4s',len(data),b'BIN\0')+data)
