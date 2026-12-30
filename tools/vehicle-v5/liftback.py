"""1Z liftback. Long-lens photo constrains the deck, belt and quarter light."""

from math import sin, cos, pi, exp, hypot
from fixtures import patch
from mathutils import Vector


def end_line(z):
    if z < 1.14:
        return -1.302 + 0.506 * min(1, max(0, (1.14 - z) / 0.835)) ** 1.47
    # Reverse curve over the quarter light.
    return -1.302 + 0.568 * ((z - 1.14) / 0.247) ** 1.49


def top_line(x):
    return 1.403 - 0.036 * (x + 0.24) ** 2 - 0.14 * max(0, -x - 0.535) ** 2


def belt_line(x):
    return 0.944 - 0.011 * x


def side_window(x, y, z, centre, start):
    h = z - belt_line(x)
    back = x - end_line(z) - 0.052
    post = abs(x - centre(z)) - 0.055
    return min(
        h,
        top_line(x) - 0.029 - z,
        start(z) - 0.064 - x,
        post,
        back,
        0.092 - hypot(max(0, 0.092 - back), max(0, 0.092 - h)),
        0.043 - hypot(max(0, 0.043 - post), max(0, 0.043 - h)),
    )


def wrap(c, tree, back):
    # Radial intersections keep the moulding continuous around the corner.
    k = -1 if back else 1
    for s in [-1, 1]:

        def at(u, v):
            a = (0 if back else 0.297) + (1.194 if back else 0.780) * u
            z = (0.581 if back else 0.534) + 0.053 * (v - 0.5) * (1 - 0.31 * u**44)
            direction = Vector((k * cos(a), s * sin(a), 0))
            point, n, *_ = tree.ray_cast(Vector((k * 1.348, 0, z)) + direction * 2, -direction)
            return point + n * (0.002 + 0.009 * sin(pi * v) ** 0.36) * (1 - 0.9 * u**64)

        patch("Bumper moulding", "steel", 104, 9, at)


def tail_detail(on):
    # Two clear strips join under the curved outer return of the C-shaped lamp.
    for a in (0.356, 0.60):
        patch(
            "Prismatic band",
            "chrome",
            42,
            10,
            lambda u, v: on(
                0.026 + 0.658 * u - 0.032 * u**6 * (2 * v - 1) ** 2,
                a + 0.128 * v,
                0.006 + 0.002 * sin(pi * v),
            ),
        )
    patch(
        "Optical bridge",
        "chrome",
        12,
        12,
        lambda u, v: on(0.592 + 0.093 * u + 0.009 * sin(pi * v), 0.484 + 0.116 * v, 0.007),
    )
    for j in range(8):
        patch(
            "Lamp flute",
            "steel",
            4,
            16,
            lambda u, v: on(0.067 + j * 0.061 + 0.009 * u, 0.36 + 0.118 * v, 0.009),
        )


def optics(on):
    # Asymmetric inner reflector, cutoff between chambers and faceted signal.
    # Facets follow the housing curvature using the same map as the cover.
    for j in range(8):
        patch(
            "Optical flute",
            "steel",
            4,
            16,
            lambda u, v: on(
                0.081 + 0.046 * j + 0.009 * u, 0.084 + 0.52 * v, 0.005 + 0.002 * sin(pi * u)
            ),
        )
    patch(
        "Chamber divider",
        "chrome",
        8,
        18,
        lambda u, v: on(
            0.411 + 0.044 * u - 0.066 * v, 0.079 + 0.739 * v, 0.005 + 0.002 * sin(pi * u)
        ),
    )

    def optic(u, v):
        a = 2 * pi * u
        return on(
            0.606 + 0.181 * v * cos(a),
            0.439 + 0.345 * v * sin(a),
            0.008 + 0.005 * (1 - v * v) + 0.005 * exp(-(((v - 0.922) / 0.058) ** 2)),
        )

    patch("Dipped beam", "chrome", 56, 20, lambda u, v: optic(u, 0.001 + 0.999 * v))
    for j in range(4):
        patch(
            "Signal facet",
            "indicator",
            6,
            12,
            lambda u, v: on(
                0.821 + 0.036 * j + 0.02 * u, 0.249 + 0.525 * v, 0.006 + 0.002 * sin(pi * u)
            ),
        )


def fascia(surface, hood):
    # Raised shield surround with a lowered central badge landing.
    def at(u, v, d):
        a = 2 * u - 1
        y = a * (0.324 + 0.078 * v - 0.017 * (2 * v - 1) ** 10)
        z = 0.625 + 0.203 * v + 0.006 * a * a - 0.043 * v**3 * exp(-((y / 0.065) ** 4))
        return surface(y, z, d)

    def mounted(*args):
        return patch(*args, hood)

    mounted("Grille", "duct", 108, 30, lambda u, v: at(u, v, 0.003))
    for j in range(31):
        mounted(
            "Grille vane",
            "steel",
            32,
            5,
            lambda u, v: at(
                0.058 + 0.02945 * j + 0.009 * v, 0.066 + 0.863 * u, 0.005 + 0.007 * sin(pi * v)
            ),
        )
    for e in [0, 1]:
        mounted(
            "Shield lip",
            "chrome",
            112,
            9,
            lambda u, v: at(u, e + (1 - 2 * e) * 0.069 * v, 0.005 + 0.012 * sin(pi * v)),
        )
        mounted(
            "Shield cheek",
            "chrome",
            36,
            11,
            lambda u, v: at(e + (1 - 2 * e) * 0.038 * v, u, 0.005 + 0.011 * sin(pi * v)),
        )

    def lower(u, v, d):
        a = 2 * u - 1
        return surface(a * (0.443 + 0.008 * v), 0.316 + 0.138 * v + 0.028 * a * a, d)

    patch("Intake", "duct", 88, 22, lambda u, v: lower(u, v, 0.004))
    for i in range(3):
        patch(
            "Slat",
            "steel",
            80,
            5,
            lambda u, v: lower(u, 0.204 + 0.245 * i + 0.058 * v, 0.005 + 0.006 * sin(pi * v)),
        )
    for i in range(7):
        patch(
            "Air guide",
            "steel",
            6,
            18,
            lambda u, v: lower(0.123 + 0.124 * i + 0.008 * u, v, 0.005 + 0.003 * sin(pi * u)),
        )
    for s in [-1, 1]:

        def fog(u, v, d):
            y = s * (0.493 + 0.166 * u + 0.035 * u * v - 0.025 * (1 - v) ** 4 * u**7)
            return surface(y, 0.335 + 0.087 * v + 0.023 * u, d)

        patch("Auxiliary lamp surround", "seals", 40, 16, lambda u, v: fog(u, v, 0.004))
        patch(
            "Auxiliary lamp",
            "headlamp lens",
            40,
            16,
            lambda u, v: fog(
                0.028 + 0.926 * u, 0.067 + 0.839 * v, 0.006 + 0.005 * sin(u * pi) * sin(v * pi)
            ),
        )
        for j in range(6):
            patch(
                "Lamp rib",
                "chrome",
                4,
                18,
                lambda u, v: fog(0.133 + 0.136 * j + 0.021 * u, 0.095 + 0.746 * v, 0.012),
            )


def screen(x, y, z, a, b, ay, by, bz, scuttle):
    side = ay + (by - ay) * (x - a) / (b - a) - abs(y)
    head = x - a - 0.09 + 0.102 * (y / ay) ** 2
    foot = min(scuttle(y) - x, z - bz)
    return min(
        side,
        head,
        foot,
        0.071 - hypot(max(0, 0.071 - side), max(0, 0.071 - head)),
        0.054 - hypot(max(0, 0.054 - side), max(0, 0.054 - foot)),
    )


def hardware(c, tree):
    from trim import box, oval, tube

    seat = tree.ray_cast(Vector((-0.783, 0, 2)), Vector((0, 0, -1)))[0]
    oval("Aerial base", "seals", seat, (0.051, 0.028, 0.019))
    tube("Aerial", "seals", seat, seat + Vector((-0.159, 0, 0.226)), 0.0037)

    # Transverse can below the rising rear floor. Leave the hangers as the
    # only contact with the underbody. End both tubes inside the rear valance.
    box("Silencer", "steel", (-1.865, 0.390, 0.235), (0.166, 0.334, 0.084), 0.028)
    for x in (-1.898, -1.817):
        p = tree.ray_cast(Vector((x, 0.398, 0)), Vector((0, 0, 1)))[0]
        tube("Exhaust hanger", "steel", (x, 0.398, 0.268), p, 0.009)
    for y in (0.429, 0.492):

        def outlet(u, v, r=0.024):
            a = 2 * pi * u
            return (
                -1.937 - 0.158 * v,
                y + r * cos(a),
                0.244 + 0.044 * sin(v * pi * 0.64) + r * sin(a) - 0.019 * v**5,
            )

        patch("Tailpipe", "steel", 36, 24, outlet)
        patch("Exhaust bore", "duct", 36, 24, lambda u, v: outlet(1 - u, v, 0.021))
        patch(
            "Exhaust lip",
            "chrome",
            36,
            6,
            lambda u, v: outlet(u, 1 + 0.009 * sin(pi * v), 0.024 - 0.003 * v),
        )


def gate(z, ez):
    from panels import smooth

    # Follow the inner wall of the tail housing, with room for the return.
    t = max(0, min(1, (z - 0.75) / 0.27))
    return (
        0.532
        + 0.121 * t
        - 0.047 * t * t
        - 0.037 * (1 - smooth((z - 0.672) / 0.079))
        + 0.022 * smooth((z - 1.043) / 0.052)
        - 0.06 * smooth((z - ez) / 0.31)
    )


def bumper(skin, part):
    from contours import split

    # Continue the liftgate sill as a horizontal break to each wheel arch.
    below, rest = split(skin, lambda x, y, z: min(-x - 1.23, 0.672 - z))
    base, edge = split(below, lambda x, y, z: max(0.668 - z, 0.494 - abs(y), x + 1.26))
    part("Bumper split", edge, "seals")
    part("Rear valance", base, "enamel")
    return rest
