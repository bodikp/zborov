"""Raw GLB triangle audit after exact-position welding at normal splits."""

from collections import Counter
from mathutils.bvhtree import BVHTree
import numpy as np


def inspect(v, f):
    points, idx = np.unique(v, axis=0, return_inverse=True)
    faces = idx.ravel()[f]
    edges = Counter((int(i), int(j)) for a, b, c in faces for i, j in ((a, b), (b, c), (c, a)))
    bad = sum(1 for (i, j), n in edges.items() if n != 1 or edges[j, i] != 1 or i == j)
    tree = BVHTree.FromPolygons(points.tolist(), faces.tolist(), all_triangles=True)
    hits = [(i, j) for i, j in tree.overlap(tree) if i < j and set(faces[i]).isdisjoint(faces[j])]
    a, b, c = points.astype(float)[faces].transpose(1, 0, 2)
    return dict(
        vertices=len(points),
        triangles=len(faces),
        bad_edges=bad,
        nonadjacent_contacts=len(hits),
        signed_volume_m3=float(np.sum(a * np.cross(b, c)) / 6),
        minimum_area_mm2=float(np.linalg.norm(np.cross(b - a, c - a), axis=1).min() * 5e5),
    )


def wheels(parts):
    result = [
        inspect(v, f) for group in parts.values() for name, v, f in group if name == "Wheel casting"
    ]
    assert len(result) == 4
    return result
