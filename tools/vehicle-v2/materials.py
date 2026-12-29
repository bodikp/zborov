"""Screen PBR parameter changes on a GLB without resampling any geometry."""
import json
from pathlib import Path
from struct import pack, unpack
import sys

source, override, output = map(Path,sys.argv[1:])
raw = source.read_bytes()
magic, version, length, count, kind = unpack('<4sIII4s',raw[:20])
if (magic,version,length,kind)!=(b'glTF',2,len(raw),b'JSON'):
    raise ValueError('Expected GLB 2.0 with JSON first')
doc = json.loads(raw[20:20+count])
changes = json.loads(override.read_text())
for mat in doc['materials']:
    if mat['name'] not in changes:
        continue
    params = changes.pop(mat['name'])
    mat['pbrMetallicRoughness'].update(params.pop('pbr',{}))
    for key,value in params.items():
        if key not in doc.setdefault('extensionsUsed',[]):
            doc['extensionsUsed'].append(key)
        mat.setdefault('extensions',{})[key] = value
if changes:
    raise ValueError(f'Unknown materials: {list(changes)}')
body = json.dumps(doc,separators=(',',':')).encode()
body += b' '*(-len(body)%4)
tail = raw[20+count:]
output.write_bytes(pack('<4sIII4s',magic,version,20+len(body)+len(tail),len(body),kind)+body+tail)
