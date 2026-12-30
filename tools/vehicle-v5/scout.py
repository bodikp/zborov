"""Scout fascia, metres. Make returns, vanes and slots follow the cage curvature."""

from math import sin, pi, exp
from fixtures import patch


def nose(surface):
    def place(y, z, depth):
        # One shared longitudinal depth direction keeps adjacent strips registered
        # at high curvature where a normal offset would curl back into the bezel.
        p = surface(y, z, 0)
        p.x += depth
        return p

    def grille(u, v, d):
        a = 2 * u - 1
        w = 0.397 + 0.146 * v - 0.023 * v**6 - 0.04 * (1 - v) ** 9
        y = a * w
        notch = 0.028 / (1 + exp(155 * (abs(y) - 0.106)))
        z = 0.742 + 0.198 * v + 0.014 * a * a - notch * v**2
        return place(y, z, d)

    def mouth(u, v, d):
        a = 2 * u - 1
        y = (0.85 - 0.016 * v - 0.014 * (2 * v - 1) ** 10) * a
        z = 0.449 + 0.113 * v + (0.069 + 0.013 * v) * a**4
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
            patch("Recess wall", "seals", 100, 2, lambda u, v: fn(u, side, 0.005 * v))
            patch("Cheek wall", "seals", 36, 2, lambda u, v: fn(side, u, 0.005 * v))

    patch("Grille", "duct", 96, 32, lambda u, v: grille(u, v, 0.003))
    rim(grille, 0.088)
    for i in range(-6, 7):

        def vane(u, v):
            return grille(
                0.5 + 0.071 * (i + (v - 0.5) * 0.64),
                0.098 + 0.80 * u,
                0.004 + 0.012 * sin(pi * v) ** 0.34,
            )

        patch("Folded vane", "steel", 32, 10, vane)
        patch(
            "Vane ridge",
            "chrome",
            32,
            3,
            lambda u, v: grille(
                0.5 + 0.071 * (i - 0.18 + 0.09 * v), 0.13 + 0.723 * u, 0.016 + 0.002 * sin(pi * v)
            ),
        )
    patch(
        "Sensor housing",
        "seals",
        26,
        14,
        lambda u, v: grille(0.399 + 0.202 * u, 0.245 + 0.533 * v, 0.019),
    )
    patch("Intake", "duct", 112, 32, lambda u, v: mouth(u, v, 0.003))
    rim(mouth, 0.04)
    for i in range(4):
        patch(
            "Intake slat",
            "steel",
            112,
            6,
            lambda u, v: mouth(
                0.012 + 0.976 * u,
                0.143 + 0.195 * i + (0.13 if i == 3 else 0.043) * v,
                0.004 + 0.005 * sin(pi * v),
            ),
        )

    def shield(u, v, d):
        a = 2 * u - 1
        return place(
            (0.804 - 0.034 * v**5) * a,
            0.336 + 0.089 * v + 0.035 * a**4,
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
            y = side * (0.578 + 0.264 * u + 0.047 * (1 - u) * v - 0.01 * (2 * v - 1) ** 6)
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


def valance(surface, hatch):
    def pt(y, z, d):
        p = surface(y, z, 0)
        p.x -= d
        return p

    patch(
        "Hatch reveal",
        "seals",
        72,
        8,
        lambda u, v: pt((u - 0.5) * 0.85, 1.004 + 0.03 * v, 0.004),
        hatch,
    )
    patch(
        "Reflector channel",
        "duct",
        80,
        8,
        lambda u, v: pt(1.65 * (u - 0.5), 0.642 + 0.046 * v, 0.005),
    )
    for s in [-1, 1]:
        patch(
            "Rear reflector",
            "stop light",
            24,
            12,
            lambda u, v: pt(
                s * (0.62 + (0.19 + 0.014 * v) * u),
                0.645 + 0.040 * v,
                0.007 + 0.003 * sin(pi * v),
            ),
        )
    patch(
        "Valance",
        "seals",
        100,
        22,
        lambda u, v: pt((u - 0.5) * (1.635 + 0.082 * v), 0.294 + 0.252 * v, 0.005),
    )

    def lower(u, v, depth):
        a = 2 * u - 1
        return pt(
            a * (0.813 - 0.037 * v - 0.025 * v**6),
            0.286 + 0.127 * v + 0.012 * a * a,
            0.009 + 0.021 * sin(pi * v) ** 0.65 + depth,
        )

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


def mirror(c, s, joint):
    from math import cos, copysign
    from trim import tube

    b, _, z = c.front[1]
    b -= 0.069 if c.key == "kodiaq" else 0.091 if c.key == "golf" else -0.035
    if c.key == "golf":
        z -= 0.046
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
            s * ((c.w + 0.054) + 0.115 * y * r),
            z + 0.083 + 0.069 * h * r - 0.019 * y * r,
        )

    patch("Mirror shell", "enamel", 64, 26, lambda u, v: section(u, v * 0.99999), joint)

    def glass(u, v):
        x, y, h = section(u, 0)
        return (
            x + 0.004 * v + 0.018 * (s * y - (c.w + 0.054)) / 0.115 * v,
            y + (s * (c.w + 0.054) - y) * v,
            h + (z + 0.083 - h) * v,
        )

    patch("Mirror rim", "seals", 64, 5, lambda u, v: glass(u, v * 0.112), joint)
    patch("Mirror glass", "chrome", 64, 6, lambda u, v: glass(u, 0.112 + 0.8879 * v), joint)

    def repeater(u, v):
        angle = pi * u
        return (
            b - 0.251 + 0.14 * sin(angle) - 0.018 * cos(angle),
            s * ((c.w + 0.054) + 0.113 * cos(angle)),
            z + 0.046 + 0.009 * v - 0.019 * cos(angle),
        )

    patch("Mirror repeater", "chrome", 36, 4, repeater, joint)
