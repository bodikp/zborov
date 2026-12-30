"""Fabia II pre-facelift. Pressed hub covers, optical inserts and hatch hardware."""

import bpy
from math import sin, cos, pi, copysign
from mathutils import Vector
import fixtures
from fixtures import patch, face, bezier
from trim import tube
from registration import cameras
from panels import hatch


def signed(x, p):
    return copysign(abs(x) ** p, x)


def insert(cam, s):
    at = face(cam, s, fixtures.head)
    # The silver reference has a broad rectangular reflector below a
    # fluted upper lens. The yellow projector variant is a different insert.
    for i, (cx, rx) in enumerate(((0.35, 0.279), (0.794, 0.115))):

        def xy(a, r):
            x = signed(cos(a), 0.59)
            y = signed(sin(a), 0.63)
            return cx + rx * r * x, 0.619 + 0.263 * r * y - 0.02 * x * r

        def reflector(u, v):
            a = 2 * pi * u
            x, y = xy(a, 0.09 + 0.91 * v)
            return at(x, y, -0.036 + 0.034 * v**1.55 + 0.0012 * sin(28 * a) * v * (1 - v))

        patch("Reflector cup", "optic bright", 112, 22, reflector)

        def bead(u, v):
            x, y = xy(2 * pi * u, 1 + 0.061 * v)
            return at(x, y, -0.002 + 0.004 * sin(pi * v))

        patch("Reflector lip", "chrome", 112, 9, bead)

        def boss(u, v):
            x, y = xy(2 * pi * u, 0.09 + 0.117 * v)
            return at(x, y, -0.036 + 0.024 * v)

        patch("Bulb socket", "beam shade", 72, 7, boss)

        def tip(u, v):
            x, y = xy(2 * pi * u, 0.207 * (1 - 0.9999 * v))
            return at(x, y, -0.012 + 0.005 * sin(v * pi / 2))

        patch("Bulb shield", "reflector", 72, 10, tip)

    def upper(u, v):
        x = 0.064 + 0.863 * u
        y = 0.091 + (0.218 + 0.021 * sin(pi * u) - 0.022 * u) * v
        return at(x, y, -0.003 + 0.001 * cos(78 * pi * u) + 0.002 * sin(v * pi))

    patch("Upper reflector", "crystal", 200, 16, upper)
    patch(
        "Dividing bar",
        "chrome",
        90,
        7,
        lambda u, v: at(
            0.061 + 0.864 * u,
            0.303 + 0.024 * v + 0.024 * sin(pi * u) - 0.022 * u,
            0.002 + 0.002 * sin(v * pi),
        ),
    )
    patch(
        "Vertical septum",
        "chrome",
        10,
        26,
        lambda u, v: at(0.644 + 0.017 * u, 0.342 + 0.515 * v, 0.002 + 0.001 * sin(pi * u)),
    )
    for i in range(4):
        patch(
            "Indicator vane",
            "indicator",
            6,
            14,
            lambda u, v: at(
                0.736 + 0.023 * i + 0.013 * u, 0.111 + 0.143 * v, 0.001 + 0.001 * sin(pi * u)
            ),
        )


def cover(x, T, s, joint):
    # Seven radiused openings between pressed ribs, narrowing toward the hub.
    for i in range(7):

        def cap(u, v):
            r = 0.086 + 0.077 * u
            gap = 0.219 * max(0.0001, 1 - abs(2 * u - 1) ** 3) ** 0.44 * (0.82 + 0.18 * u)
            a = (i + 0.5) * 2 * pi / 7 + (2 * v - 1) * (pi / 7 - gap)
            depth = (
                0.079
                + 0.004 * cos(pi * u)
                + 0.005 * sin(pi * u)
                - 0.007 * (2 * v - 1) ** 10 * sin(pi * u) ** 0.4
            )
            return Vector((x + r * cos(a), s * (T + depth), 0.293 + r * sin(a)))

        patch("Pressed wheel cover", "wheel alloy", 30, 20, cap, joint)
        for side in (0, 1):
            patch(
                "Cover return",
                "steel",
                30,
                4,
                lambda u, v: cap(u, side) + Vector((0, -s * 0.013 * v, 0)),
                joint,
            )


def housings(s, joint):
    # The reflective face and shell use a common contour.
    def edge(u):
        a = 2 * pi * u
        w = signed(cos(a), 0.72)
        z = signed(sin(a), 0.69)
        return Vector(
            (
                0.526 - 0.013 * w,
                s * (0.856 + 0.117 * w),
                1.074 + (0.075 if z > 0 else 0.044) * z - 0.008 * w,
            )
        )

    centre = Vector((0.526, s * 0.856, 1.074))

    def bowl(u, v):
        q = edge(u)
        p = centre.lerp(q, (1 - v**2) ** 0.46)
        p.x += 0.119 * v
        return p

    for i, mat in enumerate(("enamel", "seals")):
        patch("Mirror housing", mat, 48, 26, lambda u, v: bowl(0.5 * (u + i), v * 0.99999), joint)

    def rear(u, v):
        p = edge(u).lerp(centre, v)
        p.x -= 0.004 * sin(pi * v)
        return p

    patch("Mirror bezel", "seals", 96, 5, lambda u, v: rear(u, 0.084 * v), joint)
    patch("Mirror glass", "chrome", 96, 18, lambda u, v: rear(u, 0.084 + 0.91599 * v), joint)


def setup(t):
    # Handle, side-strip, repeater and grille changes based on the two
    # development views. Keep the split strip ends at the door shut line.
    t[:2] += [0.009, -0.004]
    t[6:8] += [0.004, 0.007]
    t[2:5] += [0.009, 0, -0.017]
    t[8:11] += [-0.003, -0.001, 0.002]
    t[5] -= 0.005
    t[11] += 0.006
    t[12:18] += [0.007, 0.001, 0.001, 0, 0.015, 0]
    # Cut and build the same aperture, including the rolled outside ends.
    fixtures.head = bezier(
        [(213, 355), (252, 323), (339, 309), (387, 321)],
        [(185, 409), (246, 409), (309, 408), (356, 372)],
        [(213, 355), (199, 367), (188, 388), (185, 409)],
        [(387, 321), (383, 342), (371, 361), (356, 372)],
    )
    import panels

    # Bring the bonnet down to the upper radiator at the shoulder.
    def hood(x, y, z):
        return min(
            x - 0.975 + 0.144 * (y / 0.66) ** 2,
            1.943 - x - 0.34 * (abs(y) / 0.64) ** 5,
            0.644 - 0.085 * (x - 0.84) - abs(y),
            z - 0.788 + 0.048 * min(1, (y / 0.329) ** 2),
        )

    panels.hood = hood

    def rear_lid(x, y, z):
        # Follow the inner edge of the lens, then turn into the D-pillar.
        w = (
            0.555
            + 0.035 * panels.smooth((z - 0.749) / 0.206)
            + 0.076 * max(0, min(1, (z - 0.9) / 0.135)) ** 2.62
        )
        w -= 0.047 * panels.smooth((z - 1.08) / 0.32)
        low = max(0, 0.725 - z)
        return min(-x - 1.314, z - 0.646, w - abs(y) - 0.103 * (low / 0.079) ** 3.25)

    panels.rear_lid = rear_lid


def rear_inserts(cam, s):
    rear = face(cam, s, fixtures.tail)
    for i, (lo, hi, w) in enumerate(((0.416, 0.599, 0.425), (0.744, 0.837, 0.291))):

        def stripe(u, v):
            x = (0.039 if not i else 0.138) + u * w - 0.019 * u**8 * (2 * v - 1) ** 4
            y = lo + (hi - lo) * v - 0.013 * sin(pi * u)
            return rear(
                x,
                y,
                0.007
                + 0.011 * sin(pi * x) * sin(pi * y)
                + 0.00038 * cos(48 * pi * u)
                + 0.0003 * sin(16 * pi * v),
            )

        patch("Clear signal", "reflector", 112, 22, stripe)
    for i in range(3):

        def ridge(u, v):
            x = 0.529 + 0.416 * u
            y = 0.219 + 0.233 * i + 0.025 * sin(pi * u) + 0.031 * v
            return rear(x, y, 0.005 + 0.011 * sin(pi * x) * sin(pi * y) + 0.0015 * sin(pi * v))

        patch("Tail reflector", "stop light", 42, 6, ridge)


def revise(o):
    cam, back = cameras(o)
    erase = {
        "Reflector cup",
        "Reflector lip",
        "Upper reflector",
        "Bulb",
        "Bulb rim",
        "Bulb tip",
        "Dividing bar",
        "Angled lamp separator",
        "Prism",
        "Mirror facet",
        "Hub cap spoke",
        "Mirror housing",
        "Mirror glass",
        "Clear signal",
        "Clear dividing prism",
        "Wiper arm",
        "Wiper blade",
        "Hatch blade",
        "Hatch arm",
        "Wiper spindle",
        "Red optics",
        "Tail reflector",
    }
    wheels = set()
    for obj in list(bpy.context.scene.objects):
        name = obj.name.split(".")[0]
        if name == "Hub cap spoke":
            wheels.add(obj["joint"])
        if name in erase:
            bpy.data.objects.remove(obj, do_unlink=True)
            continue
        if name in ("Plate light", "Hatch release"):
            for v in obj.data.vertices:
                v.co.z += 0.025
    for joint in sorted(wheels):
        _, x, _, y = joint.split(":")
        cover(float(x), abs(float(y)), 1 if float(y) < 0 else -1, joint)
    from panels import door
    from trim import oval

    for s in (-1, 1):
        rear_inserts(back, s)
        insert(cam, s)
        housings(s, door(s, False))

    # Ray-cast the blade against the same curved master as the hatch.
    # Glazing is recessed 6 mm. Offset the spring bow along the local normal.
    def seated(y, z, offset):
        # The yellow and grey rear frames show the right-hand flank.
        y = -y
        pt, n, *_ = back.bvh.ray_cast(Vector((-3, y, z)), Vector((1, 0, 0)))
        return pt + n * offset

    def blade(u, v):
        return seated(0.022 + 0.376 * u, 1.096 + 0.011 * u + 0.018 * v, 0.002 + 0.006 * sin(pi * v))

    def arm(u, v):
        return seated(
            0.210 * u,
            1.119 + 0.002 * u + (v - 0.5) * (0.032 - 0.018 * u),
            0.019 + 0.008 * sin(pi * v) + 0.005 * sin(pi * u),
        )

    pin = seated(0, 1.119, 0.012)
    oval("Wiper spindle", "seals", pin, (0.023, 0.026, 0.021), hatch)
    patch("Hatch arm", "seals", 48, 10, arm, hatch)
    patch("Hatch blade", "seals", 80, 9, blade, hatch)
    tube("Hatch coupling", "seals", arm(1, 0.5), blade(0.5, 0.5), 0.007, hatch)


def relief_with_lamps(o, relief):
    # The V3 skin cut omits fixed seals. Trim the seam before extruding its
    # second wall so it cannot bridge the lamp bucket or the upper prism.
    cam, _ = cameras(o)

    def clip(faces, depth, joint):
        if joint or depth != 0.006:
            return relief(faces, depth, joint)
        near = []
        far = []
        for face in faces:
            (near if min(v[0] for v in face) > 1.35 else far).append(face)
        if near:
            near = fixtures.punch(near, cam)
        return relief(far + near, depth, joint)

    return clip


def screen_blades(o):
    cam, _ = cameras(o)
    for i, (start, end) in enumerate([(-0.535, 0.068), (-0.041, 0.553)]):

        def contact(u, v):
            y = start + (end - start) * u
            x = 0.835 - 0.139 * (y / 0.66) ** 2 - 0.031 * u - 0.017 * v - 0.051 * i
            p, n, *_ = cam.bvh.ray_cast(Vector((x, y, 2)), Vector((0, 0, -1)))
            return p + n * (0.002 + 0.005 * sin(pi * v))

        pin = contact(0, 0)
        joint = f"Wipers:screen:1.01:{pin.x}:{pin.z}:{-pin.y}"
        tube(
            "Screen spindle",
            "seals",
            pin - Vector((0, 0, 0.016)),
            pin + Vector((0, 0, 0.013)),
            0.01,
        )
        patch("Wiper blade", "seals", 64, 7, contact, joint)

        def arm(u, v):
            p = contact(0.569 * u, 0.5 + 0.38 * (2 * v - 1))
            return p + Vector((0.018 * sin(pi * u), 0, 0.007 + 0.007 * sin(pi * v)))

        patch("Wiper arm", "steel", 32, 7, arm, joint)
        tube("Wiper coupling", "steel", contact(0.569, 0.5), arm(1, 0.5), 0.008, joint)
