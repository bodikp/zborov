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


def faces(c, view, tree, hatch):
    k = view["s"]
    back = k < 0
    suv = c.key == "kodiaq"
    golf = c.key == "golf"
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

        if suv and back:
            from scout import tail

            corners = tail(on, hatch)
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
            patch(
                "LED guide",
                "chrome",
                48,
                6,
                lambda u, v: on(0.02 + 0.90 * u, 0.812 - 0.101 * v - 0.41 * u**12, 0.008),
            )
            for i in range(6):
                patch(
                    "Optic partition",
                    "steel",
                    6,
                    12,
                    lambda u, v: on(
                        0.14 + 0.119 * i + 0.014 * u, 0.094 + 0.564 * v, 0.005 + 0.003 * sin(pi * u)
                    ),
                )
        elif not back:
            for loc, rad in [(0.309, 0.204), (0.691, 0.136)]:

                def bezel(u, v):
                    t = 2 * pi * u
                    return on(
                        loc + rad * cos(t) * (0.76 + 0.24 * v),
                        0.476 + 0.296 * sin(t) * (0.76 + 0.24 * v),
                        0.005 + 0.004 * sin(v * pi),
                    )

                patch("Reflector rim", "chrome", 48, 6, bezel)
        else:
            patch(
                "Reverse light",
                "chrome",
                44,
                8,
                lambda u, v: on(0.041 + 0.86 * u, 0.56 + 0.1 * v, 0.006 + 0.001 * sin(pi * v)),
            )
        if s == 1:
            marks.extend([list(lens.data.vertices[i].co) for i in (0, 40, -41, -1)])
        for edge in (0, 1):
            patch("Lens edge", "seals", 40, 3, lambda u, t: on(u, edge, 0.004 - 0.008 * t))
            patch("Lens edge", "seals", 20, 3, lambda v, t: on(edge, v, 0.004 - 0.008 * t))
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
    if suv and back:
        p.x = -c.F + 0.086
        p.z = h
    if suv and not back:
        p.x = c.F - 0.003
        p.z = h
    box("Plinth", "seals", (p.x - 0.01 * k, 0, h), (0.023, 0.544, 0.133), 0.007, joint)
    box("Display plate", "chrome", p, (0.006, 0.52, 0.11), 0.002, joint)
    marks.append(list(p))

    def intake(name, w, W, l, H, n, vertical):
        def at(u, v, t):
            y = (u * 2 - 1) * (w + (W - w) * v) * (0.91 + 0.09 * max(0, sin(pi * v)) ** 0.4)
            z = l + (H - l) * v + 0.013 * (y / W) ** 2
            return surface(y, z, t)

        patch(name, "duct", 60, 14, lambda u, v: at(u, v, 0.003))
        for j in range(1, n + 1):

            def rib(u, v):
                r = (j + 0.19 * (v - 0.5)) / (n + 1)
                return (
                    at(r, u, 0.006 + 0.002 * sin(pi * v))
                    if vertical
                    else at(u, r, 0.006 + 0.002 * sin(pi * v))
                )

            patch("Slat", "steel", 32, 4, rib)
        for e in (0, 1):
            patch(
                "Rolled lip",
                "chrome",
                60,
                5,
                lambda u, v: at(u, e + 0.061 * (v - 0.5), 0.005 + 0.004 * sin(pi * v)),
            )
            patch(
                "Return",
                "chrome",
                16,
                5,
                lambda u, v: at(e + 0.009 * (v - 0.5), u, 0.005 + 0.004 * sin(pi * v)),
            )

    if suv and not back:
        from scout import nose

        nose(surface)
    elif not back:
        intake(
            "Intake",
            0.81 if suv else 0.497 if golf else 0.433,
            0.835 if suv else 0.572 if golf else 0.456,
            c.lower + 0.067,
            h - 0.076,
            5 if suv else 3,
            False,
        )
        intake(
            "Grille",
            0.397 if golf else 0.421 if suv else 0.372,
            0.56 if suv else 0.455,
            h + 0.074,
            c.lip - (0.057 if suv else 0.009),
            3 if golf else 21,
            not golf,
        )
    z = (
        (c.back[1][2] - 0.091 if golf else h + 0.13)
        if back
        else (c.lip - 0.054 if golf else c.lip - 0.024 if suv else c.lip + 0.004)
    )
    if back and not golf:
        z = min(z, c.back[1][2] - 0.04)
    p = surface(0, z, 0.008)
    r = 0.065 if golf else 0.044
    oval("Badge rim", "chrome", p, (0.023, r, r), hatch if back else "")
    oval(
        "Badge face",
        "steel",
        p + Vector((k * 0.011, 0, 0)),
        (0.015, r * 0.85, r * 0.85),
        hatch if back else "",
    )
    if not back and not golf and not suv:
        for s in (-1, 1):

            def aux(u, v, h):
                w = 0.134 if suv else 0.111
                y = s * ((0.715 if suv else 0.569) + w * (2 * u - 1) * (0.86 + 0.14 * sin(pi * v)))
                z = (0.711 if suv else 0.351) + (0.072 if suv else 0.084) * (v - 0.5) + 0.032 * u
                return surface(y, z, h)

            patch("Auxiliary lamp surround", "seals", 32, 12, lambda u, v: aux(u, v, 0.009))
            patch(
                "Auxiliary lens",
                "chrome",
                32,
                12,
                lambda u, v: aux(
                    0.061 + 0.878 * u, 0.108 + 0.784 * v, 0.012 + 0.003 * sin(u * pi) * sin(v * pi)
                ),
            )
    if back and suv:
        from scout import valance

        valance(surface, hatch)
    elif back:

        def apron(u, v):
            y = (2 * u - 1) * (0.774 if suv else 0.685)
            return surface(
                y,
                c.lower + 0.125 + 0.074 * v + 0.021 * (y / 0.78) ** 2,
                0.006 + 0.009 * sin(pi * v),
            )

        patch("Diffuser", "seals", 64, 12, apron)
        for s in (-1, 1):
            z0 = 0.66 if suv else 0.412
            patch(
                "Rear reflector",
                "stop light",
                34,
                8,
                lambda u, v: surface(s * (0.464 + 0.253 * u), z0 + 0.035 * v + 0.018 * u, 0.009),
            )
    return marks
