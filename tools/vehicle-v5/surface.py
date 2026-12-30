"""One connected subdivision cage. Widthwise rows run from apron to roof to valance.
Reverse both corners into longitudinal door sections with shared vertices."""

import bpy, bmesh
from math import pi, cos, sin, exp
from body import mesh


def master(c):
    golf = c.key == "golf"
    suv = c.key == "kodiaq"
    sedan = c.key == "octavia"
    F, W, H = c.F, c.w - (0.010 if suv else 0.008), c.H - (0.035 if suv else 0)
    (a, ay, az), (b, by, bz) = c.front
    (d, dy, dz), (e, ey, ez) = c.back
    f = c.lip
    rear = ez - (0.076 if sedan else 0.065)
    # centreline, height, longitudinal sweep at shoulder, half crown,
    # shoulder height, side offset, depth of drip rail
    rows = []

    def row(x, z, s, w, h, n=0, r=0):
        rows.append((x, z, s, w, h, n, r))

    if suv:
        # Front edge drops back from the proud licence plinth into the wings.
        row(F - 0.128, f, -0.450, W * 0.62, f - 0.012, -0.022)
        row(F - 0.152, f + 0.034, -0.437, W * 0.63, f - 0.001, -0.011)
        row(F - 0.263, f + 0.078, -0.359, W * 0.67, f + 0.018, -0.002)
    elif sedan:
        row(F - 0.105, f, -0.364, W * 0.62, f - 0.047, -0.032)
        row(F - 0.148, f + 0.024, -0.339, W * 0.63, f - 0.026, -0.019)
        row(F - 0.286, f + 0.058, -0.257, W * 0.67, f + 0.021, -0.006)
    else:
        row(F - 0.083, f, -0.272, W * 0.62, f - 0.054, -0.022)
        row(F - 0.122, f + 0.036, -0.253, W * 0.63, f - 0.036, -0.011)
        row(F - 0.207, f + 0.092, -0.227, W * 0.67, f + 0.036, -0.002)
    row(c.A + 0.13, bz - 0.063, -0.03, W * 0.74, bz - 0.116, 0)
    row(b + 0.296, bz - 0.019, -0.132, by, bz - 0.066, -0.002)
    row(b + 0.152, bz + 0.012, -0.107, by, bz - 0.028, -0.004)
    row(b + 0.124, bz + 0.036, -0.116, by, bz - 0.014, -0.004, 0.19)
    row(
        (a + b) * 0.5 + 0.115,
        (az + bz) * 0.5 + 0.028,
        -0.121,
        (ay + by) * 0.5 + 0.007,
        bz + 0.001,
        -0.004,
        1,
    )
    row(a + 0.122, az + 0.012, -0.113, ay + 0.028, bz + 0.017, -0.003, 1)
    row(a + 0.036, H - 0.021, -0.08, ay + 0.044, bz + 0.023, -0.002, 1)
    row(a - 0.136, H - 0.001, -0.032, ay + 0.051, bz + 0.03, -0.001, 1)
    row((a + d) * 0.5, H + 0.004, 0, ay + 0.062, (bz + ez) * 0.5 + 0.015, 0, 1)
    row(d + 0.385, H - 0.008, 0.013, dy + 0.044, ez - 0.004, 0, 1)
    row(d + 0.217, H - 0.03, 0.025, dy + 0.038, ez + 0.003, 0, 1)
    row(d + 0.105, dz + (0.113 if golf else 0.072), 0.049, dy + 0.026, ez + 0.008, 0, 1)
    row(d - 0.001, dz + (0.068 if golf else 0.025), 0.055, dy + 0.014, ez + 0.009, 0, 1)
    row(
        (d + e) * 0.5 - 0.085,
        (dz + ez) * 0.5 + 0.023,
        0.087,
        (dy + ey) * 0.5 + 0.015,
        ez + 0.008,
        -0.002,
        1,
    )
    row(e - 0.098 if sedan else -F + 0.201, ez + 0.045, 0.112, ey + 0.001, ez - 0.006, -0.004, 0.3)
    row(e - 0.119 if sedan else -F + 0.166, ez + 0.01, 0.111, ey, ez - 0.022, -0.006)
    if sedan:
        row(-F + 0.211, ez + 0.002, 0.163, W * 0.726, ez - 0.031, -0.008)
    row(-F + 0.129, rear + 0.074, 0.195 if sedan else 0.136, W * 0.714, rear + 0.007, -0.012)
    row(-F + 0.081, rear + 0.033, 0.225 if sedan else 0.15, W * 0.68, rear - 0.018, -0.021)
    row(-F + 0.075, rear, 0.222 if sedan else 0.146, W * 0.65, rear - 0.037, -0.026)
    vs = []
    fs = []
    ids = {}

    def add(x, y, z):
        p = tuple(round(t, 7) for t in (x, y, z))
        if p not in ids:
            ids[p] = len(vs)
            vs.append(p)
        return ids[p]

    def grid(g):
        for A, B in zip(g, g[1:]):
            for a, b, d, h in zip(A, A[1:], B, B[1:]):
                fs.append(list(dict.fromkeys([a, b, h, d])))

    # Edge loops tighten toward rain gutter and belt fold.
    us = [
        0,
        0.24,
        0.45,
        0.59,
        0.68,
        0.747,
        0.797,
        0.829,
        0.846,
        0.866,
        0.903,
        0.943,
        0.964,
        0.975,
        0.985,
        0.995,
        1,
    ]
    top = []
    for x, z, s, w, h, n, r in rows:
        if suv and x < d + 0.217:
            # Carry the sweep through the rear pillar rather than folding
            # the corner of the hatch back through the quarter glass.
            s = 0.025 + 0.540 * (d + 0.217 - x)
        if sedan and x < b + 0.1:
            if d - 0.002 <= x <= a + 0.122:
                z -= 0.031 * (x + 0.394) ** 2
            # Let the luggage deck rise independently of the side glass.
            h = 0.931 - 0.012 * x + 0.021 * max(0, min(1, (-x - 1.64) / 0.38))
        if golf and d + 0.1 < x <= a + 0.122:
            z -= 0.016 * (x + 0.58) ** 2
            h = 0.951 - 0.037 * x
        strip = []
        for j, u in enumerate(us):
            # smooth corners of planform at ends, maintain full width near axles
            t = u / 0.846 if j < 9 else 1
            v = [
                0,
                0.22,
                0.45,
                0.59,
                0.68,
                0.74,
                0.78,
                0.809,
                0.835,
                0.865,
                0.903,
                0.939,
                0.962,
                0.979,
                0.992,
                0.999,
                1,
            ][j]
            y = v * (W + n)
            q = max(0, min(1, (u - 0.846) / 0.154))
            Y = (
                w * t
                if j <= 8
                else w + (W + n - w) * [0.071, 0.30, 0.527, 0.585, 0.645, 0.835, 0.964, 1][j - 9]
            )
            y = y * (1 - r) + Y * r
            Z = z - (z - h) * (v**4 * 0.75 + 0.25 * v**12)
            if x > b + 0.13:
                Z += 0.012 * exp(-(((v - 0.59) / 0.115) ** 2)) - 0.008 * exp(
                    -(((v - 0.74) / 0.065) ** 2)
                )
            roof = (
                z - 0.036 * t**2
                if j <= 8
                else z
                - 0.036
                - (z - 0.036 - h) * [0.043, 0.44, 0.872, 0.906, 0.932, 0.956, 0.974, 1][j - 9]
            )
            Z = Z * (1 - r) + roof * r
            sweep = 0.36 * v * v + 0.64 * v**8
            if sedan and x > c.A + 0.13:
                sweep = 0.88 * v**2.56 + 0.12 * v**8
            if (suv or golf) and x > c.A + 0.13:
                sweep = v**2.85
            if suv and x < d + 0.217:
                sweep = v**4
            if r:
                sweep = sweep * (1 - r) + r * (0.96 * t * t + 0.04 * q)
            if suv and x < d + 0.217:
                sweep += r * (v**4 - sweep) * min(1, (d + 0.217 - x) / 0.40)
            strip.append(add(x + s * sweep, y, Z))
        top.append(strip)
    grid(top)
    # Offset from top perimeter to each support loop of both fascias.
    rings = [
        (0, 0, 0, 0),
        (0.033, 0.006, 0.006, 0.004),
        (0.085, 0.007, 0.013, 0.006),
        (0.17, -0.008, 0.014, -0.006),
        (0.25, -0.012, 0.016, -0.002),
        (0.34, 0.002, 0.012, 0.001),
        (0.421, 0.004, 0.012, 0.001),
        (0.456, 0.005, 0.013, 0),
        (0.495, 0.017, 0.064, -0.002),
        (0.541, 0.023, 0.072, -0.004),
        (0.61, 0.026, 0.075, -0.007),
        (0.775, 0.016, 0.069, -0.029),
        (0.86, 0.001, 0.057, -0.032),
        (0.90, -0.007, 0.043, -0.033),
        (0.95, -0.014, 0.032, -0.027),
        (1, -0.031, 0.012, -0.032),
    ]

    if suv:
        # Narrow shoulder crease and the two breaks in the lower inset.
        rings.extend(
            [
                (0.066, 0.007, 0.012, 0.003),
                (0.098, 0.005, 0.013, 0.006),
                (0.136, -0.005, 0.014, -0.011),
                (0.692, 0.022, 0.073, -0.016),
                (0.728, 0.019, 0.071, -0.014),
                (0.814, 0.009, 0.062, -0.049),
                (0.84, 0.004, 0.059, -0.047),
                (0.874, 0.001, 0.051, -0.029),
            ]
        )
        rings.sort()

    if golf:
        rings.extend(
            [
                (0.527, 0.021, 0.071, -0.004),
                (0.571, 0.025, 0.074, -0.006),
                (0.746, 0.019, 0.071, -0.023),
                (0.801, 0.012, 0.065, -0.031),
            ]
        )
        rings.sort()

    def lower(i, j, k):
        x, y, z = vs[top[i][j]]
        t, front, tail, side = rings[k]
        v = y / W
        start = vs[top[0][-1]][0]
        end = vs[top[-1][-1]][0]
        a = max(0, min(1, 1 + (x - start) / 0.48))
        b = max(0, min(1, 1 + (end - x) / 0.48))
        low = c.lower + 0.028 * a + (0.019 if suv else 0.11) * b
        if golf:
            front += 0.058 * min(1, max(0, (t - 0.19) * 6.5))
            low += 0.023 * a
            side -= (a + b) * 0.034 * max(0, (t - 0.75) / 0.25) ** 2
            x += (0.047 * b - 0.031 * a) * max(0, (t - 0.77) / 0.23) ** 2
            tail -= 0.031 * max(0, min(1, (t - 0.048) * 21, (0.43 - t) * 10)) * max(0, 1 - v**4)
            tail -= (
                0.073
                * max(0, min(1, (t - 0.501) * 22, (0.839 - t) * 21))
                * max(0, min(1, (0.465 - v) * 9))
            )
            tail += 0.012 * min(1, t / 0.61) * min(1, v / 0.45) ** 2 * min(1, (1 - t) * 6)
        if sedan:
            low += 0.036 * a + 0.031 * b
            side -= (a + b) * 0.046 * max(0, (t - 0.75) / 0.25) ** 2
            x += (0.051 * b - 0.045 * a) * max(0, (t - 0.78) / 0.22) ** 2
        if suv and 0.68 < t < 0.88:
            t -= (
                0.019
                * min(1, max(0, 1 - x))
                * max(0, 1 - abs(2.4 * t - 1.88) * 4)
                * max(0, 1 - abs(x) * 0.77)
            )
        # Tail and nose follow their own bumper radii across the corner.
        blend = 1 - 0.95 * v**6
        if sedan:
            front += 0.068 * min(1, t / 0.34)
            x += a * 0.069 * v**6 * min(1, t / 0.34)
            # Cavity for the rear plate, over the proud upper bumper.
            tail -= 0.014 * min(1, max(0, (t - 0.36) * 8))
            tail -= (
                0.072
                * max(0, min(1, (t - 0.006) * 29, (0.394 - t) * 24))
                * max(0, min(1, (0.501 - v) * 8))
            )
        if suv and a:
            rise = min(1, t / 0.48)
            front += 0.088 * rise + 0.052 * min(1, t / 0.25) * v**2
            x += a * 0.196 * rise * v**5
        if suv and b:
            tail -= 0.040 * max(0, min(1, (t - 0.07) * 22, (0.33 - t) * 20)) * max(0, 1 - v**4)
            # Tight lower wrap. Carry the rear apron round towards the wheel,
            # with a smaller departure angle than the hatch above.
            x -= b * min(1, t / 0.61) * 0.092 * v**5
            x += b * min(1, max(0, (t - 0.36) / 0.52)) * (0.012 + 0.16 * v**3)
        if suv:
            # Tuck both lower corners behind the wheel arch trim.
            turn = max(0, min(1, (t - 0.73) / 0.27)) ** 1.35
            side -= (a + b) * 0.022 * turn
            x += (0.026 * b - 0.017 * a) * turn * v**3
        if suv and t > 0.61:
            side = 0.5 * side - 0.021 * (t - 0.61)
        return add(x + (front * a - tail * b) * blend, y + side * v, z * (1 - t) + low * t)

    for i in (0, -1):
        grid([[lower(i, j, k) for j in range(len(us))] for k in range(len(rings))])
    grid([[lower(i, -1, k) for i in range(len(top))] for k in range(len(rings))])
    # close sill & floor
    bottom = (
        [lower(0, j, -1) for j in range(len(us) - 1)]
        + [lower(i, -1, -1) for i in range(len(top))]
        + [lower(-1, j, -1) for j in reversed(range(len(us) - 1))]
    )
    grid(
        [
            bottom,
            [add(vs[i][0] * 0.993, vs[i][1] * 0.986, vs[i][2] - 0.006) for i in bottom],
            [add(vs[i][0] * 0.972, vs[i][1] * 0.935, vs[i][2] - 0.006) for i in bottom],
        ]
    )
    bottom = [add(vs[i][0] * 0.972, vs[i][1] * 0.935, vs[i][2] - 0.006) for i in bottom]
    if suv:
        # Vary the corner radius through the lamp band, on the joined half.
        # A shared spatial map keeps pillar, end and side rows in register.
        def taper(p):
            x, y, z = p
            front = x > 0
            u = max(0, min(1, (abs(x) - 1.15) / 0.79))
            v = max(0, min(1, (z - 0.52) / 0.465))
            band = u * u * (3 - 2 * u) * v * v * (3 - 2 * v)
            inset = (0.078 if front else 0.090) * band * (y / W) ** 5
            return x - (0.85 if front else -1.14) * inset, y - inset, z

        vs = [taper(p) for p in vs]
    if golf:
        # Return the front bumper more tightly above the two duct corners.
        vs = [
            (
                x
                - 0.037
                * exp(
                    -(((x - 1.955) / 0.19) ** 2)
                    - ((y - 0.644) / 0.151) ** 2
                    - ((z - 0.396) / 0.101) ** 2
                ),
                y,
                z,
            )
            for x, y, z in vs
        ]
    if sedan:
        # Carry the shoulder into the recessed plate well below the rear badge.
        vs = [
            (
                x
                + 0.042
                * exp(
                    -(((x + 2.189) / 0.177) ** 2) - (y / 0.405) ** 4 - ((z - 1.012) / 0.106) ** 2
                ),
                y,
                z,
            )
            for x, y, z in vs
        ]
    old = list(vs)
    # After shaping, the original coordinate cache no longer identifies centre vertices.
    rev = [i if y == 0 else add(x, -y, z) for i, (x, y, z) in enumerate(old)]
    fs.extend([[rev[i] for i in reversed(face)] for face in list(fs)])
    grid([bottom, [rev[i] for i in bottom]])
    fs = [face for face in fs if len(face) >= 3]
    o = mesh(c.key + " master", vs, fs)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    assert all(e.is_manifold for e in bm.edges)
    bm.to_mesh(o.data)
    bm.free()
    mod = o.modifiers.new("Section continuity", "SUBSURF")
    mod.levels = mod.render_levels = 2
    for x in (c.A, c.D):
        for side in (-1, 1):
            r = c.R + 0.058
            pts = (
                [(x + r, 0.08)]
                + [
                    (x + r * cos(i * pi / 64), c.R + 0.008 + r * sin(i * pi / 64))
                    for i in range(65)
                ]
                + [(x - r, 0.08)]
            )
            n = len(pts)
            v = [(a, y, b) for y in sorted([side * 0.46, side * 1.12]) for a, b in pts]
            f = [list(range(n)), list(reversed(range(n, 2 * n)))]
            for i in range(n):
                j = (i + 1) % n
                f.append((i, j, n + j, n + i))
            cutter = mesh("Wheel envelope", v, f)
            cutter.hide_render = True
            cutter.display_type = "WIRE"
            mod = o.modifiers.new("Arch", "BOOLEAN")
            mod.operation = "DIFFERENCE"
            mod.object = cutter
    return o
