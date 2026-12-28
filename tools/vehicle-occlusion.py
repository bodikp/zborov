"""node tools/vehicle-occlusion.mjs /tmp/vehicle-light
blender -b -P tools/vehicle-occlusion.py -- /tmp/vehicle-light ro octavia carriage
"""
import json
import sys
from pathlib import Path
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree


def bake(folder, key):
    vertices, normals, faces = [], [], []
    offset = 0
    with (folder / (key+'.mesh')).open('rb') as source:
        for size, indices, _ in json.loads((folder / (key+'.json')).read_text()):
            vertices.append(np.fromfile(source, '<f4', size*3).reshape(-1, 3))
            normals.append(np.fromfile(source, '<f4', size*3).reshape(-1, 3))
            faces.append(np.fromfile(source, '<u4', indices).reshape(-1, 3)+offset)
            offset += size
    pos = np.concatenate(vertices)
    normal = np.concatenate(normals)
    tree = BVHTree.FromPolygons(pos.tolist(), np.concatenate(faces).tolist(), all_triangles=True)
    # Share ray samples between coincident vertices, retaining separate
    # cosine weights at hard edges. Three.js renders the panels two-sided.
    points, lookup = np.unique(pos.round(4), axis=0, return_inverse=True)
    print(key, len(points), 'sample positions', flush=True)
    i = np.arange(48)
    y = 1-(2*i+1)/len(i)
    r = np.sqrt(1-y*y)
    az = i*np.pi*(3-np.sqrt(5))
    directions = np.column_stack([r*np.cos(az), y, r*np.sin(az)]).astype('f')
    rays = [Vector(d) for d in directions]
    hit = np.zeros((len(points), len(rays)), dtype='f')
    for j, xyz in enumerate(points.tolist()):
        p = Vector(xyz)
        for k, d in enumerate(rays):
            t = tree.ray_cast(p+.002*d, d, 1.25)[3]
            if t is not None:
                hit[j,k] = 1/(1+(t/.56)**2)
    del tree
    ao = np.empty(len(pos), dtype='f')
    for start in range(0, len(pos), 8192):
        sl = slice(start,start+8192)
        weights = np.einsum('ik,jk->ij',normal[sl],directions)
        def blocked(w):
            return (w*hit[lookup[sl]]).sum(1)/np.maximum(w.sum(1),1.e-6)
        ao[sl] = np.minimum(blocked(weights.clip(min=0)),blocked((-weights).clip(min=0)))
    print(key, 'fraction blocked', np.percentile(ao,[5,50,95]), flush=True)
    (folder / (key+'.ao')).write_bytes((255*(1-ao)).round().astype('u1').tobytes())


directory, *keys = sys.argv[sys.argv.index('--')+1:]
for model in keys:
    bake(Path(directory), model)
