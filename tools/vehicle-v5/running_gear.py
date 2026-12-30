"""Separate bead, barrel, rotor and hub. Dimensions in metres."""

from math import sin, cos, pi
from body import mesh
from panels import tag
from fixtures import patch
from trim import oval


def alloy(c, bead, width, bolt_circle=0.112, spokes=None):
    R = c.R
    w = width / 2
    for x, T in ((c.A, c.T), (c.D, c.U)):
        for s in (-1, 1):
            joint = f"wheel:{x}:{R}:{-s*T}"

            def point(r, a, h):
                return (x + r * cos(a), s * (T + h), R + r * sin(a))

            def ring(label, mat, section, n=96):
                verts = []
                faces = []
                b = len(section)
                for i in range(n):
                    for j, (r, h) in enumerate(section):
                        verts.append(point(r, i * 2 * pi / n, h))
                        a = i * b + j
                        k = ((i + 1) % n) * b + j
                        if j:
                            f = (a - 1, a, k, k - 1)
                            faces.append(f if s > 0 else f[::-1])
                tag(mesh(label, verts, faces), mat, joint)

            # Tyre section runs from inside bead, over both shoulders to the outer lip.
            wall = [
                (bead + 0.001, 0.82 * w),
                (bead + 0.012, 0.89 * w),
                (bead + 0.025, 0.945 * w),
                (bead + 0.029, 0.95 * w),
                (bead + 0.03, 0.962 * w),
                (bead + 0.032, 0.962 * w),
                (bead + 0.033, 0.955 * w),
                (0.818 * R, w),
                (0.91 * R, 0.978 * w),
                (0.943 * R, 0.922 * w),
                (0.979 * R, 0.825 * w),
                (0.995 * R, 0.738 * w),
                (R, 0.665 * w),
            ]
            tread = []
            for t in (-0.48, -0.159, 0.159, 0.48):
                tread.extend(
                    [
                        (R, t * w - 0.006),
                        (R - 0.006, t * w - 0.004),
                        (R - 0.006, t * w + 0.004),
                        (R, t * w + 0.006),
                    ]
                )
            ring(
                "Sidewall and tread",
                "tyres",
                [(r, -h) for r, h in wall] + tread + wall[::-1] + [(bead + 0.001, -0.82 * w)],
            )
            if c.key == "fabia" and not spokes:
                from pressed import cover

                cover(point, ring, joint, (6 if x == c.A else 37) * pi / 180)
                continue
            if spokes:
                from casting import casting

                scout = c.key == "kodiaq"
                phase = (
                    (116 if x == c.A else 90) * pi / 180
                    if scout
                    else (pi / 6 if spokes == 6 and x == c.A else 0)
                )
                if spokes == 5:
                    phase = (22 if x == c.A else 29) * pi / 180
                face = casting(point, joint, bead, w, bolt_circle, spokes, phase, scout)
                ring(
                    "Brake disc",
                    "steel",
                    [
                        (0.029, 0.012),
                        (0.086, 0.012),
                        (0.092, 0.016),
                        (bead * 0.708, 0.016),
                        (bead * 0.708, 0.029),
                        (0.092, 0.029),
                        (0.083, 0.0379),
                        (0.029, 0.0379),
                        (0.029, 0.012),
                    ],
                )
                if spokes == 5:
                    from pressed import button

                    button(point, joint, 0.029, face - 0.002, face + 0.005, "emblem")
                else:
                    ring(
                        "Centre cap",
                        "emblem",
                        [
                            (0.0001, face - 0.002),
                            (0.029, face - 0.002),
                            (0.029, face + 0.002),
                            (0.027, face + 0.004),
                            (0.0001, face + 0.005),
                            (0.0001, face - 0.002),
                        ],
                    )
                if not scout and spokes != 5:
                    # The photographed Golf and Octavia have covered studs.
                    ring(
                        "Hub trim",
                        "wheel alloy",
                        [
                            (0.0315, face + 0.0022),
                            (0.076, face + 0.0022),
                            (0.076, face + 0.006),
                            (0.074, face + 0.007),
                            (0.070, face + 0.007),
                            (0.069, face + 0.006),
                            (0.062, face + 0.007),
                            (0.047, face + 0.006),
                            (0.035, face + 0.004),
                            (0.0315, face + 0.004),
                            (0.0315, face + 0.0022),
                        ],
                    )
                for i in range(5):
                    phi = phase + i * 2 * pi / 5 + (pi / 5 if spokes == 5 else 0)
                    verts = []
                    for h, r in [(-0.0159, 0.011), (-0.007, 0.011), (-0.005, 0.009)]:
                        for j in range(6):
                            a = phi + j * pi / 3
                            p = point(bolt_circle / 2, phi, face + h)
                            verts.append((p[0] + r * cos(a), p[1], p[2] + r * sin(a)))
                    faces = [
                        (k + j, k + (j + 1) % 6, k + 6 + (j + 1) % 6, k + 6 + j)
                        for k in (0, 6)
                        for j in range(6)
                    ]
                    faces += [tuple(range(5, -1, -1)), tuple(range(12, 18))]
                    tag(
                        mesh("Wheel bolt", verts, faces if s < 0 else [f[::-1] for f in faces]),
                        "steel",
                        joint,
                    )
                continue
            ring(
                "Rim barrel",
                "wheel alloy",
                [
                    (bead - 0.014, -0.835 * w),
                    (bead, -0.833 * w),
                    (bead, 0.837 * w),
                    (bead + 0.004, 0.881 * w),
                    (bead + 0.003, 0.914 * w),
                    (bead - 0.003, 0.916 * w),
                    (bead - 0.007, 0.889 * w),
                    (bead - 0.014, 0.882 * w),
                    (bead - 0.015, 0.71 * w),
                    (bead - 0.014, -0.835 * w),
                ],
            )
            ring(
                "Brake disc",
                "steel",
                [
                    (0.056, 0.012),
                    (bead * 0.708, 0.012),
                    (bead * 0.708, 0.031),
                    (0.056, 0.031),
                    (0.056, 0.012),
                ],
            )
            ring(
                "Wheel boss",
                "wheel alloy",
                [
                    (0.001, 0),
                    (0.055, 0),
                    (0.072, 0.035),
                    (0.077, 0.061),
                    (0.074, 0.074),
                    (0.066, 0.077),
                    (0.048, 0.071),
                    (0.04, 0.077),
                    (0.034, 0.078),
                    (0.034, 0.074),
                    (0.001, 0.074),
                ],
            )
            ring(
                "Centre cap",
                "emblem",
                [(0.034, 0.074), (0.033, 0.078), (0.016, 0.079), (0.0001, 0.079)],
            )
            for i in range(5):
                phi = 2 * pi * i / 5
                oval(
                    "Lug socket",
                    "seals",
                    point(bolt_circle / 2, phi, 0.075),
                    (0.011, 0.004, 0.011),
                    joint,
                )
                oval(
                    "Wheel bolt",
                    "steel",
                    point(bolt_circle / 2, phi, 0.079),
                    (0.006, 0.003, 0.006),
                    joint,
                )
            for i in range(5):
                phi = 2 * pi * i / 5
                for hand in (-1, 1):

                    def blade(u, v):
                        r = 0.072 + (bead - 0.085) * u
                        bend = 0.155 + 0.231 * u**1.65
                        half = 0.146 - 0.064 * sin(pi * u) + 0.011 * u**6
                        a = phi + hand * bend + (2 * v - 1) * half
                        h = (
                            0.073
                            + (0.897 * w - 0.073) * u
                            + 0.012 * sin(pi * u)
                            - 0.006 * abs(2 * v - 1) ** 3
                        )
                        h -= 0.012 * sin(pi * v) ** 2 * (0.42 + 0.58 * u)
                        h += 0.003 * hand * (2 * v - 1)
                        return r, a, h

                    patch(
                        "Forged face",
                        "wheel alloy",
                        30,
                        10,
                        lambda u, v: point(*blade(u, v)),
                        joint,
                    )
                    for e in (0, 1):

                        def lip(u, v):
                            r, a, h = blade(u, e)
                            return point(r, a, h - 0.031 * v)

                        patch("Spoke wall", "steel", 30, 3, lip, joint)
