"""Fabia rear apron section in metres, before door and hatch relief."""

import numpy as np


def reshape(p):
    x, y, z = p.T
    t = np.clip((-x - 1.59) / 0.205, 0, 1)
    a = t * t * (3 - 2 * t)
    # Shift the crest outwards and compress the falling shoulder to a shelf.
    dz = np.interp(
        z,
        [0, 0.19, 0.32, 0.38, 0.49, 0.55, 0.58, 0.59, 0.60, 0.61, 0.62, 0.63, 0.645, 0.69, 0.72],
        [0, 0, 0, 0, 0.001, 0.003, 0.005, 0.005, -0.003, -0.012, -0.021, -0.030, -0.032, -0.010, 0],
    )
    dx = np.interp(
        z,
        [
            0,
            0.27,
            0.32,
            0.365,
            0.40,
            0.43,
            0.46,
            0.52,
            0.57,
            0.585,
            0.594,
            0.604,
            0.62,
            0.638,
            0.65,
            0.705,
        ],
        [
            0,
            0,
            0.022,
            0.020,
            0.011,
            0,
            -0.002,
            -0.006,
            -0.016,
            -0.022,
            -0.022,
            -0.012,
            0,
            0.006,
            0.003,
            0,
        ],
    )
    return p + np.column_stack([dx * a, np.zeros_like(x), dz * a])


def form(o):
    import bpy

    bpy.context.view_layer.objects.active = o
    bpy.ops.object.modifier_apply(modifier="Body curvature")
    vertices = o.data.vertices
    p = np.empty(len(vertices) * 3, dtype="f")
    vertices.foreach_get("co", p)
    vertices.foreach_set("co", reshape(p.reshape(-1, 3)).astype("f").ravel())
    o.data.update()


def seat(part, tree, name):
    """Keep the tow loop beneath the rolled edge. Seat the post against the floor."""
    from mathutils import Vector

    for v in part.data.vertices:
        if name == "Towing eye":
            v.co += Vector((0.033, 0, -0.028))
        else:
            v.co.x += 0.043
            if v.co.z < 0.35:
                v.co.z = 0.298
            else:
                hit = tree.ray_cast(Vector((v.co.x, v.co.y, 0.2)), Vector((0, 0, 1)))[0]
                assert hit is not None and 0.305 < hit.z < 0.36
                v.co.z = hit.z - 0.00025
