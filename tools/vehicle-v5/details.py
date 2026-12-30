"""Project traced lens curves onto the actual cage. No photo texture."""

from math import sin, cos, pi
from mathutils import Vector
import numpy as np
from fixtures import patch, bezier
from trim import box, oval

# Control pairs for top, bottom, inside and outside at half scale.
lines = {
    "golf": [
        [
            (169, 177),
            (206, 162),
            (164, 210),
            (201, 202),
            (140, 189),
            (134, 198),
            (230, 169),
            (219, 189),
        ],
        [
            (173, 127),
            (216, 124),
            (145, 165),
            (229, 165),
            (136, 134),
            (131, 149),
            (233, 134),
            (236, 151),
        ],
    ],
    "octavia": [
        [
            (158, 165),
            (187, 164),
            (142, 191),
            (181, 188),
            (131, 171),
            (121, 182),
            (201, 171),
            (203, 176),
        ],
        [
            (157, 108),
            (170, 112),
            (147, 154),
            (168, 154),
            (139, 117),
            (134, 139),
            (181, 131),
            (180, 140),
        ],
    ],
    "kodiaq": [
        [
            (175, 120),
            (199, 118),
            (164, 137),
            (195, 133),
            (147, 127),
            (144, 134),
            (216, 121),
            (212, 127),
        ],
        [
            (157, 101),
            (195, 101),
            (175, 121),
            (192, 124),
            (138, 111),
            (150, 116),
            (223, 103),
            (218, 114),
        ],
    ],
}


def faces(c, view, tree, hatch, hood, winter=False):
    k = view["s"]
    back = k < 0
    suv = c.key == "kodiaq"
    golf = c.key == "golf"
    sedan = c.key == "octavia"
    if golf:
        import golf as mk6
    if sedan:
        import liftback

        liftback.wrap(c, tree, back)
    P = np.array(view["P"])
    inv = np.linalg.inv(P[:, :3])
    eye = Vector(-inv @ P[:, 3])
    a, b, d, e = view["marks"][2:6]
    ctrl = np.array(lines[c.key][int(back)]) * 2
    curve = bezier(
        *[
            [p, *ctrl[2 * i : 2 * i + 2], q]
            for i, (p, q) in enumerate([(a, b), (d, e), (a, d), (b, e)])
        ]
    )
    marks = []
    for s in (1, -1):

        def on(u, v, depth):
            px = curve(u, v)
            point, n, *_ = tree.ray_cast(eye, Vector(inv @ [*px, 1]))
            if point is None:
                raise ValueError((c.key, px))
            point += n * (depth + 0.005 * sin(pi * u) * sin(pi * v))
            point.y *= s
            return point

        if (suv or golf) and back:
            from scout import tail

            corners = tail(on, hatch, mk6.hatch_width, mk6) if golf else tail(on, hatch)
            if s == 1:
                marks.extend(corners)
            continue

        # A rolled edge around the optical face.
        joint = ""
        lens = patch(
            "Tail housing" if back else "Clear shell",
            "stop light" if back else "headlamp lens",
            40,
            20,
            lambda u, v: on(u, v, 0.004),
            joint,
        )
        if lens.data.polygons[420].center.dot(lens.data.polygons[420].normal) < 0:
            lens.data.flip_normals()
        for r in (0.018, 0.047):
            for side in (r, 1 - r):
                patch(
                    "Lamp reveal",
                    "seals" if r < 0.03 else "chrome",
                    48,
                    5,
                    lambda u, v: on(u, side + 0.021 * (v - 0.5), 0.005 + 0.002 * sin(pi * v)),
                )
        if suv and not back:
            from scout import lamp

            lamp(on, winter)
        elif sedan and not back:
            liftback.optics(on)
        elif golf:
            mk6.optics(on)
        elif sedan:
            liftback.tail_detail(on)
        if s == 1:
            marks.extend([list(lens.data.vertices[i].co) for i in (0, 40, -41, -1)])
        for edge in (0, 1):
            patch("Lens edge", "seals", 40, 3, lambda u, t: on(u, edge, 0.004 - 0.008 * t))
            patch("Lens edge", "seals", 20, 3, lambda v, t: on(edge, v, 0.004 - 0.008 * t))
        if suv or (sedan and back):
            continue
        patch(
            "Indicator",
            "indicator",
            32,
            4,
            lambda u, v: on(0.07 + 0.845 * u, (0.63 if back else 0.81) + 0.1 * v, 0.005),
        )

    def surface(y, z, r):
        p, n, *_ = tree.ray_cast(Vector((k * 3, y, z)), Vector((-k, 0, 0)))
        if p is None:
            raise ValueError((c.key, k, y, z))
        return p + n * r

    _, _, h = view["parts"][2]
    joint = hatch if back and not golf else ""
    p = surface(0, h, 0.009)
    if sedan and back:
        p.x = -2.166
        p.z = h
    if suv and back:
        p.x = -c.F + 0.086
        p.z = h
    if (suv or sedan) and not back:
        p.x = c.F - 0.003
        p.z = h
    if golf:
        p.x = -c.F + 0.027 if back else c.F - 0.003
        p.z = h
    box(
        "Plinth",
        "seals",
        (p.x - (0.008 if winter and not back else 0.012 if golf or winter else 0.01) * k, 0, h),
        (
            0.010 if winter and not back else 0.018 if golf or winter else 0.023,
            0.399 if golf else 0.544,
            0.115 if golf or winter else 0.133,
        ),
        0.004 if winter else 0.007,
        joint,
    )
    box(
        "Display plate",
        "chrome",
        p,
        (0.006, 0.372 if golf else 0.52, 0.1 if golf else 0.11),
        0.002,
        joint,
    )
    marks.append(list(p))

    if suv and not back:
        from scout import nose

        nose(surface, winter)
    elif sedan and not back:
        liftback.fascia(surface, hood)
    elif not back:
        mk6.fascia(surface)
    z = (
        (c.back[1][2] - 0.124 if golf else h + 0.13)
        if back
        else (c.lip - 0.049 if golf else c.lip - 0.024 if suv else c.lip + 0.004)
    )
    if back and not golf:
        z = min(z, c.back[1][2] - 0.04)
    if suv:
        from scout import medallion

        medallion(surface, k, 1.099 if back else 0.991, hatch if back else hood)
        if back:
            from scout import valance

            valance(surface, hatch, winter)
        return marks
    if sedan and back:
        z += 0.034
    p = surface(0, z, 0.008)
    r = (0.061 if back else 0.081) if golf else 0.044
    badge_joint = hatch if back else hood if sedan else ""
    if sedan and not back:
        p.x -= 0.013
    oval("Badge rim", "chrome", p, (0.023, r, r), badge_joint)
    oval(
        "Badge face",
        "steel",
        p + Vector((k * 0.011, 0, 0)),
        (0.015, r * 0.85, r * 0.85),
        badge_joint,
    )
    if back and golf:
        mk6.rear(surface)
    return marks
