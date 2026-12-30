import bpy, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.append(str(Path(__file__).resolve().parent.parent / "vehicle-v3"))
from specs import cars
from surface import master
from mathutils.bvhtree import BVHTree

for name in ("golf", "octavia", "kodiaq"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    o = master(cars[name])
    dg = bpy.context.evaluated_depsgraph_get()
    m = o.evaluated_get(dg).data
    tree = BVHTree.FromObject(o, dg)
    bad = [
        (i, j)
        for i, j in tree.overlap(tree)
        if i < j and set(m.polygons[i].vertices).isdisjoint(m.polygons[j].vertices)
    ]
    print(
        name,
        "crosses",
        len(bad),
        [
            tuple(round(x, 3) for x in m.polygons[i].center)
            for i, j in bad[:: max(len(bad) // 6, 1)]
        ],
    )
    assert not bad, name
