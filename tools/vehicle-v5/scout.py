"""Scout fascia, metres. Make returns, vanes and slots follow the cage curvature."""

from math import sin, pi, exp
from fixtures import patch


def sill(y):
    return 0.447 + 0.062 * (abs(y) / 0.846) ** 3


def opening(x, y, z):
    t = (z - sill(y)) / 0.122
    return min(
        x - 1.71,
        z - sill(y),
        sill(y) + 0.122 - z,
        0.847 - 0.017 * t - 0.012 * (2 * max(0, min(1, t)) - 1) ** 8 - abs(y),
    )


def lower_edge(y):
    return sill(y) - 0.005 - 0.029 * (abs(y) / 0.846) ** 4


def throat(y):
    # The upper row stays high beside the plate and rolls down into
    # both corner returns. Coordinates precede the optical deformation.
    q = abs(y) / 0.846
    return sill(y) - lower_edge(y) + 0.122 + 0.053 * exp(-((q / 0.69) ** 4)) - 0.016 * q**6


def winter_opening(x, y, z):
    base = lower_edge(y)
    h = throat(y)
    t = max(0, min(1, (z - base) / h))
    return min(
        x - 1.71, z - base, base + h - z, 0.839 - 0.018 * t - 0.015 * (2 * t - 1) ** 8 - abs(y)
    )


def notch(y):
    return 0.039 / (1 + exp(155 * (abs(y) - 0.106)))


def width(v):
    return 0.415 + 0.128 * v - 0.012 * v**6 - 0.035 * (1 - v) ** 9


def upper_cut(x, y, z):
    # Invert the parameterized grille at constant lateral coordinate.
    v = max(0, min(1, (z - 0.724) / 0.232))
    for i in range(4):
        v = max(0, min(1, (z - 0.724 - 0.011 * (y / width(v)) ** 2 + notch(y) * v**2) / 0.232))
    return min(
        x - 1.87,
        width(v) - abs(y),
        z - 0.724 - 0.011 * (y / width(0)) ** 2,
        0.956 + 0.011 * (y / width(1)) ** 2 - notch(y) - z,
    )


def nose(surface, winter=False):
    def place(y, z, depth):
        # One shared longitudinal depth direction keeps adjacent strips registered
        # at high curvature where a normal offset would curl back into the bezel.
        p = surface(y, z, 0)
        p.x += depth
        return p

    def grille(u, v, d):
        a = 2 * u - 1
        y = a * width(v)
        z = 0.724 + 0.232 * v + 0.011 * a * a - notch(y) * v**2
        return place(y, z, d)

    def mouth(u, v, d):
        a = 2 * u - 1
        y = (0.847 - 0.017 * v - 0.012 * (2 * v - 1) ** 8) * a
        z = lower_edge(y) + throat(y) * v if winter else sill(y) + 0.122 * v
        return place(y, z, d)

    def rim(fn, width):
        for side in (0, 1):
            sign = 1 - 2 * side

            def height(v):
                return 0.005 + 0.012 * sin(v * pi) ** 0.6

            patch(
                "Surround", "chrome", 100, 8, lambda u, v: fn(u, side + sign * width * v, height(v))
            )
            patch(
                "Surround cheek",
                "chrome",
                36,
                8,
                lambda u, v: fn(side + sign * width * v * 0.18, u, height(v)),
            )

    rim(grille, 0.088)
    for i in range(-6, 7):

        def vane(u, v):
            return grille(
                0.5 + 0.070 * (i + (v - 0.5) * 0.64),
                (0.135 + 0.732 * u if winter else 0.104 + 0.792 * u),
                -0.016 + 0.021 * sin(pi * v) ** 0.34,
            )

        patch("Folded vane", "steel", 32, 10, vane)
        patch(
            "Vane ridge",
            "chrome",
            32,
            3,
            lambda u, v: grille(
                0.5 + 0.070 * (i - 0.18 + 0.09 * v), 0.13 + 0.723 * u, 0.005 + 0.002 * sin(pi * v)
            ),
        )
    patch(
        "Sensor housing",
        "seals",
        26,
        14,
        lambda u, v: grille(0.399 + 0.202 * u, 0.245 + 0.533 * v, 0.012),
    )
    # Extruded staggered cells sit behind the actual cut in the fascia.
    from math import cos
    from body import mesh
    from panels import tag

    verts, faces = [], []
    for row in range(-2, 3):
        for col in range(-14, 15):
            y0 = 0.057 * (col + 0.5 * (row % 2))
            if abs(y0) > 0.784:
                continue
            base = len(verts)
            for radius, d in [(1, -0.016), (0.89, -0.016), (0.89, -0.032), (1, -0.032)]:
                for k in range(6):
                    a = pi * k / 3 + pi / 6
                    y = y0 + 0.032 * radius * cos(a)
                    z = sill(y) + 0.061 + row * 0.018 + 0.0116 * radius * sin(a)
                    if winter:
                        z = lower_edge(y) + (
                            0.415 + row * 0.142 + 0.091 * radius * sin(a)
                        ) * throat(y)
                    verts.append(tuple(place(y, z, d)))
            for n in range(4):
                for k in range(6):
                    faces.append(
                        tuple(
                            base + 6 * (i % 4) + j % 6
                            for i, j in ((n, k), (n, k + 1), (n + 1, k + 1), (n + 1, k))
                        )
                    )
    tag(mesh("Intake cells", verts, faces), "steel", "")
    if winter:
        # Raised horizontal separator below the single row of larger cells.
        patch(
            "Intake slat",
            "steel",
            112,
            10,
            lambda u, v: mouth(0.033 + 0.934 * u, 0.801 + 0.046 * v, -0.016 + 0.009 * sin(pi * v)),
        )
        for side in (-1, 1):
            # Outer ultrasonic sensor and flush bezel on the lower grille.
            def sensor(u, v):
                a = 2 * pi * u
                radius = 0.014 * v
                y = side * (0.741 + radius * cos(a))
                return place(
                    y,
                    lower_edge(0.741) + 0.47 * throat(0.741) + radius * sin(a),
                    -0.010 + 0.003 * sin(pi * v) ** 2,
                )

            patch("Park sensor", "seals", 32, 8, lambda u, v: sensor(u, 0.002 + 0.998 * v))
    patch(
        "Intake slat",
        "steel",
        112,
        8,
        lambda u, v: mouth(
            0.03 + 0.94 * u, 0.89 + 0.077 * v, (-0.016 if winter else -0.007) + 0.005 * sin(pi * v)
        ),
    )

    patch(
        "Apron trim",
        "seals",
        108,
        20,
        lambda u, v: place(
            (0.82 + 0.042 * v) * (2 * u - 1),
            0.289 + (0.143 if winter else 0.15) * v + 0.036 * (2 * u - 1) ** 4,
            0.003,
        ),
    )

    def shield(u, v, d):
        a = 2 * u - 1
        return place(
            (0.815 - 0.034 * v**5) * a,
            0.303 + (0.105 if winter else 0.116) * v + 0.029 * a**4,
            0.006 + 0.02 * sin(pi * v) ** 0.56 + d,
        )

    patch("Skid plate", "chrome", 100, 20, lambda u, v: shield(u, v, 0))
    for i in (-1, 0, 1):

        def slot(u, v, d):
            return shield(
                0.5 + i * 0.258 + (u - 0.5) * (0.232 - 0.026 * v - 0.009 * (2 * v - 1) ** 6),
                0.31 + 0.434 * v,
                d,
            )

        patch("Cooling slot", "duct", 32, 12, lambda u, v: slot(u, v, 0.002))
        for edge in (0, 1):
            patch(
                "Slot lip",
                "steel",
                32,
                5,
                lambda u, v: slot(u, edge + (v - 0.5) * 0.18, 0.003 + 0.004 * sin(pi * v)),
            )

    for side in (-1, 1):

        def fog(u, v, d):
            y = side * (0.567 + 0.275 * u + 0.047 * (1 - u) * v - 0.01 * (2 * v - 1) ** 6)
            return place(y, 0.735 + 0.032 * u + (0.03 + 0.054 * u) * (v - 0.5), d)

        patch("Auxiliary lamp surround", "seals", 32, 12, lambda u, v: fog(u, v, 0.005))
        patch(
            "Auxiliary lens",
            "headlamp lens",
            32,
            12,
            lambda u, v: fog(
                0.375 + 0.565 * u, 0.12 + 0.76 * v, 0.007 + 0.006 * sin(pi * u) * sin(pi * v)
            ),
        )


def hatch_width(z):
    return 0.648 + 0.24 * (z - 0.94) - 0.38 * max(0, z - 1.14)


def tail(on, hatch, width=hatch_width, mk6=None):
    """Divide a camera trace into two independent lenses at the hatch seam."""
    from functools import lru_cache

    @lru_cache(None)
    def seam(v):
        lo, hi = 0, 1
        for _ in range(16):
            mid = (lo + hi) / 2
            p = on(mid, v, 0)
            if abs(p.y) < width(p.z):
                lo = mid
            else:
                hi = mid
        return (lo + hi) * 0.5

    pts = []
    for inner in [True, False]:
        joint = hatch if inner else ""

        def light(u, v, d):
            cut = seam(v)
            if inner:
                t = u * (cut - 0.029)
            else:
                t = cut + 0.013 + (1 - cut - 0.013) * u
            return on(t, v, d)

        part = patch(
            "Gate light" if inner else "Corner light",
            "stop light",
            36,
            18,
            lambda u, v: light(u, v, 0.005),
            joint,
        )
        if part.data.polygons[330].center.dot(part.data.polygons[330].normal) < 0:
            part.data.flip_normals()
        for edge in (0, 1):
            patch(
                "Lens return", "seals", 36, 3, lambda u, v: light(u, edge, 0.005 - 0.007 * v), joint
            )
            patch(
                "Lens return", "seals", 18, 3, lambda u, v: light(edge, u, 0.005 - 0.007 * v), joint
            )
        if mk6:
            patch(
                "Reverse lens",
                "chrome",
                42,
                10,
                lambda u, v: light(
                    0.026 + 0.948 * u, 0.712 + 0.219 * v, 0.007 + 0.002 * sin(pi * v)
                ),
                joint,
            )
            if not inner:
                mk6.outer(light, joint)
        else:
            patch(
                "Reverse lens",
                "chrome",
                32,
                10,
                lambda u, v: light(
                    0.051 + 0.89 * u if inner else 0.014 + (0.743 - 0.139 * v) * u,
                    0.396 + 0.319 * v,
                    0.007 + 0.001 * sin(v * pi),
                ),
                joint,
            )
            patch(
                "Light guide",
                "indicator",
                32,
                5,
                lambda u, v: light(
                    0.031 + 0.924 * u, 0.256 + 0.067 * v, 0.007 + 0.002 * sin(v * pi)
                ),
                joint,
            )
        pts.append(list(light(0 if inner else 1, 0, 0.005)))
        pts.append(list(light(0 if mk6 and inner else 1, 1, 0.005)))
    return [pts[i] for i in [0, 2, 1, 3]]


def valance(surface, hatch, winter=False):
    def pt(y, z, d):
        p = surface(y, z, 0)
        p.x -= d
        return p

    patch(
        "Hatch reveal",
        "seals",
        72,
        8,
        lambda u, v: pt(
            (u - 0.5) * 0.85, (1.013 if winter else 1.004) + (0.021 if winter else 0.03) * v, 0.004
        ),
        hatch,
    )
    patch(
        "Reflector channel",
        "duct",
        80,
        8,
        lambda u, v: pt((1.67 if winter else 1.65) * (u - 0.5), 0.642 + 0.046 * v, 0.005),
    )
    for s in [-1, 1]:
        patch(
            "Rear reflector",
            "stop light",
            24,
            12,
            lambda u, v: pt(
                s * ((0.612 if winter else 0.622) + ((0.217 if winter else 0.200) + 0.015 * v) * u),
                0.650 + 0.040 * v,
                0.007 + 0.003 * sin(pi * v),
            ),
        )
    patch(
        "Valance",
        "seals",
        100,
        22,
        lambda u, v: pt(
            (u - 0.5) * (1.635 + 0.082 * v), 0.294 + (0.246 if winter else 0.252) * v, 0.005
        ),
    )

    def lower(u, v, depth):
        a = 2 * u - 1
        if winter:
            return pt(
                a * (0.801 - 0.034 * v - 0.049 * v**6),
                0.297 + 0.124 * v + 0.008 * a * a,
                0.009 + 0.016 * sin(pi * v) ** 0.65 + depth,
            )
        return pt(
            a * (0.825 - 0.037 * v - 0.025 * v**6),
            0.296 + 0.116 * v + 0.012 * a * a,
            0.009 + 0.021 * sin(pi * v) ** 0.65 + depth,
        )

    if winter:
        # Three pressed recesses. Adjacent patches use the same border
        # samples, with no flat skid plate spanning the pocket floors.
        def stations(h):
            v = max(0, min(1, (h - 0.295) / 0.401))
            width = 0.801 - 0.034 * h - 0.049 * h**6
            c = 0.590 + 0.017 * v
            a = 0.056 + 0.028 * v
            b = 0.361 - 0.052 * v
            return [0, *[0.5 + 0.5 * y / width for y in (-c - a, -c + a, -b, b, c - a, c + a)], 1]

        for band, (lo, hi, rows) in enumerate([(0, 0.295, 9), (0.295, 0.696, 12), (0.696, 1, 9)]):
            for i, n in enumerate([10, 22, 14, 72, 14, 22, 10]):
                pocket = band == 1 and i % 2

                def panel(u, v):
                    h = lo + (hi - lo) * v
                    l, r = stations(h)[i : i + 2]
                    depth = 0
                    if pocket:
                        t = min(1, min(u, 1 - u) * n / 3, min(v, 1 - v) * 4)
                        depth = -0.014 * t * t * (3 - 2 * t)
                    return lower(l + (r - l) * u, h, depth)

                patch(
                    "Outlet" if pocket else "Skid plate",
                    "duct" if pocket else "chrome",
                    n,
                    rows,
                    panel,
                )
        return

    patch("Skid plate", "chrome", 112, 28, lambda u, v: lower(u, v, 0))
    for s in [-1, 0, 1]:

        def cutout(u, v, r):
            t = (
                0.5
                + s * (0.322 + 0.026 * v)
                + (u - 0.5) * ((0.14 + 0.05 * v) if s else (0.414 - 0.069 * v))
            )
            return lower(t, 0.176 + 0.517 * v, r)

        patch("Outlet", "duct", 36, 10, lambda u, v: cutout(u, v, 0.002))
        for e in [0, 1]:
            patch(
                "Outlet bevel",
                "steel",
                36,
                6,
                lambda u, v: cutout(u, e + 0.117 * (v - 0.5), 0.003 + 0.004 * sin(pi * v)),
            )


def mirror(c, s, joint, winter=False):
    if winter or c.key in ("golf", "octavia"):
        from mirror_fit import build

        return build(s, joint, c.key)
    from math import cos, copysign
    from trim import tube

    b, _, z = c.front[1]
    b -= 0.138
    cy, radius = 0.975, 0.108
    tube(
        "Mirror arm",
        "seals",
        (b - 0.207, s * (c.w - 0.16), z - 0.008),
        (b - 0.198, s * (c.w + 0.003), z + 0.051),
        0.022,
        joint,
    )

    def section(u, v):
        a = 2 * pi * u

        def signed(x):
            return copysign(abs(x) ** 0.65, x)

        y = signed(cos(a))
        h = signed(sin(a))
        r = (1 - v**2) ** 0.46
        return (
            b - 0.251 + 0.137 * v - 0.018 * y * r,
            s * (cy + radius * y * r),
            z + 0.083 + 0.069 * h * r - 0.019 * y * r,
        )

    patch("Mirror shell", "enamel", 64, 26, lambda u, v: section(u, v * 0.99999), joint)

    def glass(u, v):
        x, y, h = section(u, 0)
        return (
            x + 0.004 * v + 0.018 * (s * y - cy) / radius * v,
            y + (s * cy - y) * v,
            h + (z + 0.083 - h) * v,
        )

    patch("Mirror rim", "seals", 64, 5, lambda u, v: glass(u, v * 0.112), joint)
    patch("Mirror glass", "chrome", 64, 6, lambda u, v: glass(u, 0.112 + 0.8879 * v), joint)

    def repeater(u, v):
        angle = pi * u
        return (
            b - 0.251 + 0.14 * sin(angle) - 0.018 * cos(angle),
            s * (cy + (radius - 0.002) * cos(angle)),
            z + 0.046 + 0.009 * v - 0.019 * cos(angle),
        )

    patch("Mirror repeater", "chrome", 36, 4, repeater, joint)


def parked(tree, hatch, height=1.218, direction=1):
    from trim import oval, tube
    from mathutils import Vector

    def at(y, z, r):
        p, n, *_ = tree.ray_cast(Vector((-3, direction * y, z + height - 1.218)), Vector((1, 0, 0)))
        return p + n * r

    def arm(u, v):
        return at(
            0.238 * u,
            1.214 + 0.004 * u + (0.041 - 0.025 * u) * (v - 0.5),
            0.021 + 0.011 * sin(pi * v),
        )

    def blade(u, v):
        return at(0.034 + 0.405 * u, 1.208 + 0.004 * u + 0.012 * v, 0.003 + 0.006 * sin(pi * v))

    oval("Rear spindle", "seals", at(0, 1.218, 0.018), (0.031, 0.027, 0.023), hatch)
    patch("Rear wiper", "seals", 44, 10, arm, hatch)
    patch("Hatch blade", "seals", 58, 8, blade, hatch)
    tube("Wiper link", "seals", arm(1, 0.5), blade(0.5, 0.5), 0.007, hatch)


def medallion(surface, sign, z, joint):
    from math import cos

    # Conform to the curved bonnet instead of sinking a sphere into the shut line.
    def disk(u, r, depth):
        a = u * 2 * pi
        p = surface(0.049 * r * cos(a), z + 0.043 * r * sin(a), 0)
        p.x += depth * sign
        return p

    patch(
        "Badge rim",
        "chrome",
        64,
        12,
        lambda u, v: disk(u, 0.79 + 0.21 * v, 0.006 + 0.006 * sin(pi * v)),
        joint,
    )
    patch(
        "Badge face",
        "steel",
        64,
        12,
        lambda u, v: disk(u, 0.79 * (1 - 0.999 * v), 0.006 + 0.004 * sin(0.5 * pi * v)),
        joint,
    )
    patch("Badge edge", "seals", 64, 4, lambda u, v: disk(u, 1, 0.006 * v), joint)


def rail(tree, s, c):
    from math import cos
    from mathutils import Vector

    def section(u, v):
        a = 2 * pi * v
        x = -1.743 + 1.94 * u
        y = s * (0.532 + 0.022 * cos(a))
        pt = tree.ray_cast(Vector((x, y, 2)), Vector((0, 0, -1)))[0]
        end = min(1, u / 0.083, (1 - u) / 0.083)
        z = pt.z + (c.H - 0.018 - 0.032 * (2 * u - 1) ** 2 - pt.z) * sin(pi * end / 2)
        return (x, y, z + 0.018 * sin(a))

    patch("Longitudinal rail", "chrome", 86, 22, section)


def lamp(on, winter=False):
    # Visible optical relief on the inner panel. The projected footprint stays
    # fixed. Bound each part inside the housing in the original UV domain.
    from math import cos, copysign

    modules = (
        ((0.214, 0.084), (0.388, 0.079), (0.547, 0.068), (0.756, 0.125))
        if winter
        else ((0.224, 0.148), (0.561, 0.159), (0.817, 0.082))
    )
    for centre, rad in modules:

        def sample(u, r, d):
            a = 2 * pi * u
            x = copysign(abs(cos(a)) ** 0.59, cos(a))
            y = copysign(abs(sin(a)) ** 0.67, sin(a))
            if winter:
                # Swept dividers, three small scallops and the outer projector.
                h = 0.219 if centre < 0.7 else 0.25
                return on(
                    centre + rad * r * x - 0.041 * r * y, 0.371 + h * r * y - 0.022 * r * x, d
                )
            return on(centre + rad * r * x, 0.394 + 0.236 * r * y - 0.027 * r * x, d)

        patch(
            "Optic bezel",
            "seals",
            52,
            7,
            lambda u, v: sample(u, 0.929 + 0.071 * v, 0.006 + 0.002 * sin(pi * v)),
        )
        patch(
            "Projector",
            "chrome",
            52,
            12,
            lambda u, v: sample(u, 0.929 * (1 - 0.999 * v), 0.006 + 0.006 * sin(0.5 * pi * v)),
        )
        if winter and centre < 0.7:
            patch(
                "Reflector cheek",
                "chrome",
                24,
                6,
                lambda u, v: sample(0.30 + 0.40 * u, 0.63 + 0.25 * v, 0.012 + 0.003 * sin(v * pi)),
            )
    patch(
        "LED guide",
        "chrome",
        60,
        8,
        lambda u, v: on(
            0.039 + 0.925 * u, 0.88 - 0.097 * v - 0.49 * u**14, 0.006 + 0.003 * sin(pi * v)
        ),
    )
    patch(
        "Indicator",
        "indicator",
        42,
        5,
        lambda u, v: on(
            0.078 + (0.731 if winter else 0.785) * u, 0.694 + 0.039 * v, 0.006 + 0.002 * sin(pi * v)
        ),
    )
