"""Fabia II removable cover. Six tapered apertures on the silver hatchback."""

from math import pi, cos, sin
from casting import finish_shell


def cover(point, ring, joint, phase):
    # Rolled rim and recessed dish behind the cover.
    ring(
        "Steel wheel",
        "steel",
        [
            (0.023, -0.024),
            (0.132, -0.032),
            (0.168, -0.044),
            (0.171, -0.072),
            (0.177, -0.072),
            (0.177, 0.055),
            (0.173, 0.057),
            (0.168, 0.056),
            (0.162, 0.042),
            (0.143, 0.024),
            (0.095, 0.039),
            (0.074, 0.052),
            (0.023, 0.052),
            (0.023, -0.024),
        ],
    )
    verts = []
    faces = []
    shared = {}

    def vertex(r, a, h):
        p = tuple(round(x, 8) for x in point(r, a, h))
        if p not in shared:
            shared[p] = len(verts)
            verts.append(p)
        return shared[p]

    def join(a, b):
        for i in range(len(a)):
            faces.append((a[i - 1], a[i], b[i], b[i - 1]))

    def crown(r):
        return 0.089 - 0.009 * ((r - 0.06) / 0.126) ** 1.5

    # Boundary vertices are shared with both neighbouring sectors and
    # the circular centre and perimeter. Inner loops curve into the vents.
    n = 24
    for sector in range(6):
        centre = phase + sector * pi / 3
        border = []
        for j in range(n):
            t = 2 * j / n - 1
            border.append((1, t))
        border += [(1 - 2 * j / 14, 1) for j in range(14)]
        border += [(-1, 1 - 2 * j / n) for j in range(n)]
        border += [(2 * j / 14 - 1, -1) for j in range(14)]

        def band(t, drop):
            indices = []
            for u, v in border:
                norm = (abs(u) ** 2.65 + abs(v) ** 2.65) ** (1 / 2.65)
                p, q = u / norm, v / norm
                r = (0.125 + 0.055 * u) * (1 - t) + (0.139 + 0.035 * p) * t
                a = centre + v * pi / 6 * (1 - t) + (0.235 + 0.021 * p) * q * t
                indices.append(vertex(r, a, crown(r) - drop - 0.004 * max(0, p) * sin(pi * t) ** 2))
            return indices

        profile = [
            (0, 0),
            (0.28, 0),
            (0.56, 0.0003),
            (0.76, 0.001),
            (0.88, 0.003),
            (0.96, 0.006),
            (1, 0.011),
            (1, 0.019),
            (0.89, 0.019),
            (0.89, 0.012),
            (0.80, 0.008),
            (0.6, 0.005),
            (0.25, 0.0035),
            (0, 0.0035),
        ]
        last = band(*profile[0])
        for sample in profile[1:]:
            row = band(*sample)
            join(last, row)
            last = row

    def turn(profile):
        last = None
        for r, h in profile:
            row = [vertex(r, phase - pi / 6 + j * pi / (3 * n), h) for j in range(6 * n)]
            if last is not None:
                join(last, row)
            last = row

    turn(
        [
            (0.18, crown(0.18)),
            (0.185, 0.081),
            (0.187, 0.0805),
            (0.187, 0.079),
            (0.185, 0.0785),
            (0.18, crown(0.18) - 0.0035),
        ]
    )
    turn(
        [
            (0.070, crown(0.070)),
            (0.061, 0.089),
            (0.059, 0.088),
            (0.058, 0.0865),
            (0.054, 0.0865),
            (0.053, 0.088),
            (0.049, 0.089),
            (0.035, 0.091),
            (0.034, 0.09),
            (0.034, 0.086),
            (0.048, 0.085),
            (0.056, 0.083),
            (0.07, crown(0.07) - 0.0035),
        ]
    )
    finish_shell("Pressed wheel cover", verts, faces, joint)
    # A solid centre with a narrow reveal, avoiding a pole in the face shading.
    button(point, joint, 0.033, 0.086, 0.091, "wheel alloy")
    for j in range(6):
        a = phase + (j + 0.5) * pi / 3

        def pin(r, t, h):
            p = point(0.056, a, h)
            return (p[0] + r * cos(t), p[1], p[2] + r * sin(t))

        button(pin, joint, 0.0018, 0.0866, 0.088, "seals", "Cover fastener", 12)


def button(point, joint, r, base, top, mat, label="Centre cap", n=48):
    faces = []
    verts = [point(0, 0, top), point(0, 0, base)]
    for scale, z in [(0.84, top), (1, top - (top - base) * 0.35), (1, base)]:
        for j in range(n):
            verts.append(point(scale * r, 2 * pi * j / n, z))
    for j in range(n):
        a, b = 2 + j, 2 + (j + 1) % n
        faces.extend([(0, a, b), (1, b + 2 * n, a + 2 * n)])
        for k in [0, n]:
            faces.append((a + k, b + k, b + k + n, a + k + n))
    finish_shell(label, verts, faces, joint, mat)
