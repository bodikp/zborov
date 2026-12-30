"""Exposed structural envelopes for the opening test. No engine variant claims."""

from math import pi, sin, cos
from trim import tube, box, oval
from fixtures import patch
from mathutils import Vector
from hinges import pivot


def bracket(c, tree, key):
    _, _, _, x, z, _ = pivot(key, c).split(":")
    x, z = float(x), float(z)
    rear = key.startswith("Hatch")
    sign = -1 if rear else 1
    for s in (-1, 1):
        y = s * (
            0.162
            if rear and c.key == "golf"
            else 0.339 if rear else 0.504 if c.key == "fabia" else c.front[1][1] * 0.757
        )

        def axle(y):
            return Vector((x, y, z))

        tube("Hinge pin", "steel", axle(y - 0.017), axle(y + 0.017), 0.0035)
        for moving in (True, False):
            m = sign if moving else -sign
            xx = x + m * (
                0.052
                if rear and c.key == "golf" and moving
                else (
                    0.027 if rear else ((0.114 if c.key == "fabia" else 0.062) if moving else 0.017)
                )
            )
            p = tree.ray_cast(Vector((xx, y, 2)), Vector((0, 0, -1)))[0]
            joint = key if moving else ""
            if moving:
                patch(
                    "Knuckle",
                    "steel",
                    24,
                    2,
                    lambda u, v: (
                        x + 0.006 * cos(2 * pi * u),
                        y + (v - 0.5) * 0.019,
                        z + 0.006 * sin(2 * pi * u),
                    ),
                    joint,
                )
                tube(
                    "Lift arm",
                    "steel",
                    (x + m * 0.006, y, z),
                    (xx, y, p.z - (0.001 if c.key == "fabia" else 0.009)),
                    0.0021,
                    joint,
                )
            else:
                for k in [-1, 1]:
                    a = axle(y + k * 0.014)
                    tube("Hinge cheek", "steel", a, (xx, a.y, p.z - 0.006), 0.0035)


def structure(c, tree, hatch, hood, winter=False):
    bracket(c, tree, hatch)
    bracket(c, tree, hood)
    b, _, h = c.front[1]
    Z = c.lip - 0.122
    # Separate housing, trays, reservoirs and cross members sit below the bonnet.
    box("Powertrain envelope", "steel", (c.A + 0.093, 0, Z - 0.145), (0.51, 0.734, 0.292), 0.061)
    box("Acoustic cover", "seals", (c.A + 0.113, 0.078, Z + 0.037), (0.413, 0.478, 0.081), 0.036)
    for i in range(5):
        box(
            "Stiffening bead",
            "steel",
            (c.A + 0.118, 0.155 - i * 0.045, Z + 0.076),
            (0.281, 0.018, 0.014),
            0.006,
        )
    for s in (-1, 1):
        box("Wheelhouse tray", "seals", (c.A, s * 0.474, Z - 0.043), (0.652, 0.174, 0.126), 0.036)
        oval("Strut head", "steel", (c.A, s * 0.469, Z + 0.04), (0.079, 0.074, 0.033))
        tube(
            "Frame rail",
            "steel",
            (b, s * 0.365, c.lower + 0.18),
            (c.F - 0.212, s * 0.365, c.lower + 0.18),
            0.048,
        )
    box(
        "Radiator carrier",
        "seals",
        (c.F - (0.327 if c.key == "kodiaq" else 0.24), 0, Z - 0.118),
        (0.081, 0.956, 0.32),
        0.018,
    )
    box("Air cleaner", "seals", (c.A + 0.15, -0.306, Z + 0.017), (0.284, 0.223, 0.101), 0.021)
    box("Battery", "steel", (c.A - 0.144, -0.295, Z + 0.021), (0.21, 0.213, 0.142), 0.01)
    tube(
        "Intake elbow",
        "seals",
        (c.A + 0.17, -0.233, Z + 0.063),
        (c.A + 0.118, -0.121, Z + 0.054),
        0.037,
    )
    box("Cowl", "seals", (b + 0.116, 0, h - 0.156), (0.16, 1.19, 0.192), 0.04)
    # Carry the load floor over the rear wheel tubs.
    deck = 0.837 if winter else c.lower + 0.357
    box("Cargo deck", "upholstery", (-c.F + 0.506, 0, deck), (0.748, 1.04, 0.056), 0.023)
    for s in (-1, 1):
        box(
            "Cargo lining",
            "upholstery",
            (-c.F + (0.55 if winter else 0.46), 0.551 * s, deck + (0.181 if winter else 0.178)),
            (0.48 if winter else 0.54, 0.087, 0.315),
            0.04,
        )
        box("B post", "seals", (c.mid - 0.013, 0.685 * s, 0.749), (0.056, 0.051, 0.823), 0.017)
        box(
            "Sill return", "seals", (0.011, 0.704 * s, c.lower + 0.066), (1.53, 0.132, 0.069), 0.015
        )
    # Cabin orientation proxy for left-hand drive.
    centre = Vector((b - 0.466, 0.34, h - 0.128))
    tube("Column", "seals", centre, centre + Vector((0.23, 0, -0.106)), 0.031)

    def rim(u, v):
        a, t = 2 * u * pi, 2 * v * pi
        r = 0.165 + 0.017 * cos(t)
        return centre + Vector(
            (0.42 * r * cos(a) + 0.015 * sin(t), r * sin(a), 0.907 * r * cos(a) - 0.007 * sin(t))
        )

    patch("Steering rim", "seals", 48, 12, rim)
    oval("Wheel hub", "seals", centre, (0.059, 0.082, 0.055))
    for u in (0.25, 0.5, 0.75):
        tube("Steering spoke", "steel", centre, rim(u, 0.5), 0.016)
