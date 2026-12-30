"""Stage the two identity-transform exports together for the common renderer."""
from pathlib import Path
import sys,json,struct,math

def load(path):
    raw=path.read_bytes()
    length,tag=struct.unpack_from('<I4s',raw,12)
    assert tag==b'JSON' and raw[24+length:28+length]==b'BIN\0'
    return json.loads(raw[20:20+length]),raw[28+length:]

def pair(folder):
    a,first=load(folder/'car.glb')
    b,second=load(folder/'alloy.glb')
    for gltf,y,angle,x in [(a,-1.85,-.64,.05),(b,1.85,math.pi-.64,-.15)]:
        assert len(gltf['buffers'])==1 and not gltf.get('textures')
        for node in gltf['nodes']:
            assert set(node)<=set(['name','mesh','extras'])
            node.update(translation=[x,0,-y],rotation=[0,math.sin(angle/2),0,math.cos(angle/2)])
    for view in b['bufferViews']:
        view['byteOffset']=view.get('byteOffset',0)+len(first)
    for accessor in b['accessors']:
        accessor['bufferView']+=len(a['bufferViews'])
    for node in b['nodes']:
        node['mesh']+=len(a['meshes'])
    for mesh in b['meshes']:
        for p in mesh['primitives']:
            p['material']+=len(a['materials'])
            p['indices']+=len(a['accessors'])
            for key in p['attributes']:
                p['attributes'][key]+=len(a['accessors'])
    for key in ['materials','meshes','nodes','accessors','bufferViews']:
        a[key].extend(b[key])
    a['scenes'][0]['nodes']=list(range(len(a['nodes'])))
    binary=first+second
    a['buffers'][0]['byteLength']=len(binary)
    data=json.dumps(a,separators=(',',':')).encode()
    data+=b' '*(-len(data)%4)
    (folder/'pair.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(data)+len(binary),len(data),b'JSON')+
                                    data+struct.pack('<I4s',len(binary),b'BIN\0')+binary)
    view=dict(width=1350,height=585,frame='asset',status='inspection',environmentYaw=35,
              exposure=.93,pose=[10.1,2.59,0,-90,-10.6,19.75,0,0])
    (folder/'pair.json').write_text(json.dumps({'pair':view}))
if __name__=='__main__':
    pair(Path(sys.argv[1]))
