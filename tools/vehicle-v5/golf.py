"""5K five-door. Panel boundaries in metres, rising belt and reverse C-pillar."""

from math import sin, cos, pi, hypot
from fixtures import patch
from panels import smooth


def end_line(z):
    return (
        -1.411
        + 0.592 * max(0, (1.116 - z) / 0.876) ** 1.54
        + 0.112 * max(0, (z - 1.116) / 0.305) ** 2
    )


def top_line(x):
    return 1.444 - 0.039 * (x + 0.52) ** 2 - 0.136 * max(0, x + 0.08) ** 2


def side_window(x, y, z, centre, start):
    bottom = z - (0.984 - 0.036 * x)
    roof = top_line(x) - 0.022 - z
    pillar = x - end_line(z) - 0.038
    front = start(z) - x - 0.029
    return min(
        bottom,
        roof,
        pillar,
        front,
        abs(x - centre(z)) - 0.045,
        0.095 - hypot(max(0, 0.095 - roof), max(0, 0.095 - pillar)),
        0.189 - hypot(max(0, 0.189 - roof), max(0, 0.189 - front)),
    )


def hatch_width(z):
    return (
        0.647
        - 0.021 * smooth((z - 0.822) / 0.082) * (1 - smooth((z - 0.935) / 0.056))
        - 0.086 * (1 - min(1, max(0, (z - 0.67) / 0.123)) ** 0.52) ** 1.6
        + 0.091 * smooth((z - 0.968) / 0.094)
        - 0.121 * smooth((z - 1.057) / 0.36)
    )


def optics(on):
    for loc, rx, ry, h in [(0.262, 0.093, 0.294, 0.535), (0.73, 0.141, 0.367, 0.498)]:

        def bowl(u, v):
            a = 2 * pi * u
            r = 0.001 + 0.998 * v
            return on(
                loc + rx * r * cos(a),
                h + ry * r * sin(a),
                0.005 + 0.006 * r**3 + 0.003 * (1 - r) ** 8,
            )

        patch("Reflector bowl", "chrome", 56, 16, bowl)
        for r in (0.32, 0.94):
            patch(
                "Reflector collar",
                "steel",
                56,
                6,
                lambda u, v: on(
                    loc + rx * (r + 0.06 * v) * cos(2 * pi * u),
                    h + ry * (r + 0.06 * v) * sin(2 * pi * u),
                    0.007 + 0.005 * r**3 + 0.003 * sin(pi * v),
                ),
            )


def outer(light, joint):
    for r in (0.78, 0.95):
        patch(
            "Stop ring",
            "stop light",
            56,
            8,
            lambda u, v: light(
                0.455 + 0.32 * (r + 0.05 * v) * cos(2 * pi * u),
                0.427 + 0.252 * (r + 0.05 * v) * sin(2 * pi * u),
                0.006 + 0.003 * sin(pi * v),
            ),
            joint,
        )


def sill(y):
    return 0.276 + 0.022 * (y / 0.758) ** 2 - 0.041 * (y / 0.758) ** 8


def radius(v):
    return 0.702 + 0.038 * v - 0.078 * (2 * v - 1) ** 6


def opening(x, y, z):
    v = (z - sill(y)) / 0.111
    return min(x - 1.68, z - sill(y), sill(y) + 0.111 - z, radius(min(1, max(0, v))) - abs(y))


def duct(skin, field=opening, depth=0.036, name="Intake"):
    """Split the bumper and extrude the *actual* perimeter into the recess."""
    from panels import split, tag
    from body import mesh

    inset, skin = split(skin, field)
    ids = {}
    polygons = []
    edges = set()
    for face in inset:
        loop = [ids.setdefault(p[:3], len(ids)) for p in face]
        polygons.append(loop)
        for a, b in zip(loop, loop[1:] + loop[:1]):
            if (b, a) in edges:
                edges.remove((b, a))
            else:
                edges.add((a, b))
    n = len(ids)
    verts = [(x - depth, y, z) for x, y, z in ids] + list(ids)
    # The outer row is shared spatially with the fixed panel.
    polygons.extend((b, a, a + n, b + n) for a, b in sorted(edges))
    tag(mesh(name, verts, polygons), "duct", "")
    return skin


def fascia(surface):
    def at(y, z, d):
        p = surface(y, z, 0)
        p.x += d
        return p

    def grille(u, v, d):
        a = 2 * u - 1
        return at(
            (0.428 - 0.023 * sin(pi * v) + 0.026 * v) * a, 0.602 + 0.124 * v + 0.022 * a * a, d
        )

    def intake(u, v, d):
        a = 2 * u - 1
        y = radius(v) * a
        return at(y, sill(y) + 0.111 * v, d)

    for i in range(4):
        for lo, hi in [(-0.981, -0.641), (-0.569, 0.569), (0.641, 0.981)]:

            def fin(u, v):
                # Half-round leading edge followed by a folded return.
                a = lo + u * (hi - lo)
                h = (i + 1) / 5
                return intake(0.5 * (a + 1), h + 0.036 * cos(pi * v), -0.022 + 0.013 * sin(pi * v))

            patch("Intake slat", "steel", 54, 9, fin)
    for s in (-1, 1):
        patch(
            "Intake divider",
            "seals",
            32,
            10,
            lambda u, v: intake(
                0.5 + s * (0.286 + 0.033 * v),
                0.007 + 0.986 * u,
                -0.033 + 0.032 * sin(pi * v) ** 0.31,
            ),
        )
    patch("Grille", "duct", 100, 24, lambda u, v: grille(u, v, 0.003))
    for edge in (0, 1):
        patch(
            "Rolled lip",
            "seals",
            100,
            6,
            lambda u, v: grille(u, edge + (v - 0.5) * 0.072, 0.004 + 0.004 * sin(pi * v)),
        )
        patch(
            "Return",
            "seals",
            28,
            6,
            lambda u, v: grille(edge + (v - 0.5) * 0.008, u, 0.004 + 0.004 * sin(pi * v)),
        )
    for i in range(2):
        patch(
            "Slat",
            "steel",
            100,
            8,
            lambda u, v: grille(
                0.008 + 0.984 * u,
                (i + 1 + 0.263 * (v - 0.5)) / 3,
                0.004 + 0.007 * sin(pi * v) ** 0.5,
            ),
        )


def rear(surface):
    patch(
        "Diffuser",
        "seals",
        86,
        14,
        lambda u, v: surface(
            (2 * u - 1) * (0.653 - 0.102 * v),
            0.302 + 0.063 * v - 0.028 * (2 * u - 1) ** 6,
            0.004 + 0.008 * sin(pi * v),
        ),
    )
    for s in (-1, 1):
        patch(
            "Rear reflector",
            "stop light",
            42,
            10,
            lambda u, v: surface(
                s * (0.646 + 0.191 * u + 0.024 * (1 - 2 * u) * (1 - v) ** 2),
                0.373 + 0.035 * v + 0.012 * u,
                0.004 + 0.003 * sin(pi * v),
            ),
        )


def visor(tree, hatch, scout=False, winter=False):
    """Loft a swept spoiler directly from the top skin to a rolled trailing lip."""
    from mathutils import Vector

    def span(u, v, under=False):
        a = 2 * u - 1
        y = (0.638 if scout else 0.602) * a
        x = (-1.911 + 0.037 * a * a) if scout else -1.627 + 0.006 * a * a
        root = tree.ray_cast(Vector((x, y, 2)), Vector((0, 0, -1)))[0]
        length = 0.211 - 0.121 * a**6 if not scout else 0.168 - 0.112 * a**4
        z = root.z + 0.001 + 0.019 * sin(pi * v) - 0.016 * v * v
        if winter:
            length -= 0.049 * (1 - a**4)
            z += 0.049 * v
        if under:
            z -= (0.061 - 0.033 * a**6) * (0.41 + 0.59 * sin(0.42 * pi * v))
            if scout:
                z += (0.021 - 0.012 * a**6) * (1 - v) ** 2
        return Vector((x - length * v, y, z))

    patch("Spoiler", "enamel", 76, 20, span, hatch)
    patch("Spoiler underside", "seals", 76, 20, lambda u, v: span(u, v, True), hatch)

    def lip(u, v):
        p = span(u, 1).lerp(span(u, 1, True), v)
        p.x -= 0.009 * sin(pi * v)
        return p

    patch("Spoiler edge", "enamel", 76, 10, lip, hatch)
    patch(
        "Brake strip",
        "stop light",
        30,
        6,
        lambda u, v: lip(0.35 + 0.30 * u, 0.36 + 0.512 * v) + Vector((-0.002, 0, 0)),
        hatch,
    )
    for side in (0, 1):
        patch(
            "Spoiler cap",
            "enamel",
            20,
            10,
            lambda u, v: span(side, u).lerp(span(side, u, True), v)
            + Vector((-0.009 * sin(pi * v) * u**8, 0, 0)),
            hatch,
        )


def hinge_slots(skin):
    # Split at both side planes before trimming a slot narrower than a cage quad.
    from panels import split

    roof, keep = split(skin, lambda x, y, z: min(z - 1.38, -1.558 - x))
    for s in (-1, 1):
        strip, left = split(roof, lambda x, y, z: s * y - 0.157)
        _, right = split(strip, lambda x, y, z: 0.167 - s * y)
        roof = left + right
    return keep + roof


def pressing(skin, part):
    """Form the bumper around the display and split a right-hand fuel door."""
    from contours import split
    from math import sqrt

    # Seat front plinth on a flat landing, easing into the original nose.
    def landing(q):
        x, y, z = q[:3]
        if x < 1.93:
            return q
        w = (
            smooth((0.295 - abs(y)) / 0.077)
            * smooth((z - 0.391) / 0.052)
            * smooth((0.591 - z) / 0.014)
        )
        if not w:
            return q
        return (
            x + w * (2.0755 - x),
            y,
            z,
            *[(1 - w) * a + w * b for a, b in zip(q[3:], (1, 0, 0))],
        )

    skin = [[landing(q) for q in f] for f in skin]
    # Split in the quarter panel, leaving the adjacent lens and arch unaltered.
    port, skin = split(
        skin, lambda x, y, z: min(-y - 0.64, 0.083 - hypot((x + 1.637) * 0.907, z - 0.942))
    )
    lid, seam = split(port, lambda x, y, z: 0.0795 - hypot((x + 1.637) * 0.907, z - 0.942))
    if not lid:
        raise ValueError("Missing fuel door")
    part("Fuel door", lid, "enamel")
    part("Fuel seal", seam, "seals")
    # Only the rear face. Resample the local triangles before shaping the
    # continuous pressing so that each rolled edge has its own support rows.
    zone, fixed = split(skin, lambda x, y, z: min(-x - 1.925, 0.53 - abs(y), z - 0.357, 0.661 - z))

    def refine(faces, axis, levels):
        pieces = []
        for value in levels:
            faces, lower = split(faces, lambda *p: p[axis] - value)
            pieces.extend(lower)
        return pieces + faces

    stops = [
        0.213,
        0.243,
        0.26,
        0.272,
        0.283,
        0.294,
        0.303,
        0.311,
        0.318,
        0.325,
        0.332,
        0.342,
        0.354,
        0.375,
        0.405,
        0.447,
    ]
    zone = refine(zone, 1, [-a for a in reversed(stops)] + stops)
    zone = refine(
        zone,
        2,
        [
            0.376,
            0.39,
            0.398,
            0.404,
            0.410,
            0.416,
            0.422,
            0.428,
            0.434,
            0.44,
            0.45,
            0.461,
            0.49,
            0.52,
            0.55,
            0.568,
            0.58,
            0.586,
            0.592,
            0.598,
            0.604,
            0.61,
            0.616,
            0.627,
            0.639,
            0.65,
        ],
    )

    def shape(y, z):
        # Radius at the top is wider than the bottom. Blend into a flat
        # mounting bed just behind the plinth. No offset overlay.
        dy = abs(y) - (0.286 + 0.095 * (z - 0.51))
        dz = abs(z - 0.509) - 0.069
        edge = hypot(max(0, dy), max(0, dz)) + min(0, max(dy, dz)) - 0.03
        depth = 0.046 * smooth((0.005 - edge) / 0.029)
        outside = -2.097 + 0.047 * (y / 0.60) ** 2 + 0.013 * ((z - 0.518) / 0.131) ** 2
        return outside + (-2.0515 - outside) * depth / 0.046

    def deform(q):
        x, y, z = q[:3]
        w = (
            smooth((0.523 - abs(y)) / 0.127)
            * smooth((z - 0.358) / 0.042)
            * smooth((0.66 - z) / 0.043)
        )
        if not w:
            return q
        eps = 0.0001
        dx = shape(y, z) - x
        dy = (shape(y + eps, z) - shape(y - eps, z)) / (2 * eps)
        dz = (shape(y, z + eps) - shape(y, z - eps)) / (2 * eps)
        norm = sqrt(1 + dy**2 + dz**2)
        n = [(1 - w) * a + w * b / norm for a, b in zip(q[3:], (-1, dy, dz))]
        return (x + w * dx, y, z, *n)

    part("Plate recess", [[deform(q) for q in face] for face in zone], "enamel")
    return fixed
