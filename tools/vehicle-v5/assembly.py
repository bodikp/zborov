"""Generate moving panels from a single subdivided surface, in world metres."""

import sys, bpy, json
from pathlib import Path
from math import pi, cos, sin, hypot
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

here = Path(__file__).resolve().parent
sys.path[:0] = [str(here), str(here.parent / "vehicle-v4")]
from build import relief
import panels, fixtures
from panels import tag, material, split, smooth
from trim import box, oval, tube
from body import mesh
from fixtures import patch
from specs import cars
from surface import master


def part(name, faces, mat, joint="", depth=0):
    if not faces:
        return
    if depth:
        faces = relief(faces, depth, joint)
    ids = {}
    fs = []
    for face in faces:
        loop = list(dict.fromkeys(ids.setdefault(q, len(ids)) for q in face))
        if len(loop) >= 3:
            fs.append(loop)
    o = tag(mesh(name, [q[:3] for q in ids], fs), mat, joint)
    o.data.normals_split_custom_set_from_vertices([Vector(q[3:]).normalized() for q in ids])
    return o


def cut(faces, field, gap=0.005):
    inside, outside = split(faces, field)
    leaf, line = split(inside, lambda *p: field(*p) - gap)
    part("Shut line", line, "seals", "", 0.006)
    return leaf, outside


def pane(faces, field, joint):
    inside, outside = split(faces, field)
    glass, rubber = split(inside, lambda *p: field(*p) - 0.015)
    part("Reveal", rubber, "seals", joint, 0.004)
    part("Glazing", glass, "safety glass", joint, 0.013)
    return outside


def spokes(c):
    """Ruled faces with folded sidewalls. Profiles are normalized to tyre radius."""
    for X, T in ((c.A, c.T), (c.D, c.U)):
        for s in (1, -1):
            joint = f"wheel:{X}:{c.R}:{-s*T}"
            suv = c.key == "kodiaq"
            count = 5 if suv else 10 if c.key == "golf" else 6
            for i in range(count):
                for sign in ((1, -1) if suv else (1,)):

                    def face(u, v):
                        # The Scout spoke bifurcates, then tapers into the outer rim.
                        r = 0.212 + 0.385 * u
                        if suv:
                            centre = sign * (0.135 + 0.182 * smooth(u * 1.28)) - 0.064 * sin(pi * u)
                            half = 0.124 - 0.065 * u + 0.043 * u**8
                        elif c.key == "golf":
                            centre = 0.025 * sin(pi * u)
                            half = 0.156 - 0.089 * u + 0.037 * u**9
                        else:
                            centre = -0.031 * sin(pi * u)
                            half = 0.349 - 0.185 * u + 0.108 * u**8
                        a = 2 * pi * i / count + centre + half * (2 * v - 1)
                        depth = 0.277 + 0.032 * sin(pi * u) - 0.023 * (2 * v - 1) ** 6
                        if suv:
                            depth -= 0.028 * (1 - u) ** 4 + 0.023 * max(0, (2 * v - 1) * sign)
                        return (X + c.R * r * cos(a), s * (T + c.R * depth), c.R * (1 + r * sin(a)))

                    patch("Cast spoke", "wheel alloy", 16, 8, face, joint)
                    for edge in (0, 1):

                        def wall(u, v):
                            x, y, z = face(u, edge)
                            return (x, y - s * 0.034 * v, z)

                        patch("Spoke return", "steel", 16, 2, wall, joint)
            for j in range(5):
                a = 2 * pi * (j + 0.5) / 5
                oval(
                    "Hub recess",
                    "seals",
                    (X + 0.135 * c.R * cos(a), s * (T + 0.282 * c.R), c.R * (1 + 0.135 * sin(a))),
                    (0.011, 0.004, 0.011),
                    joint,
                )


def wheels(c):
    before = set(bpy.context.scene.objects)
    panels.wheels(c.key != "octavia")
    for o in set(bpy.context.scene.objects) - before:
        if o.name.startswith("Hub cap spoke"):
            bpy.data.objects.remove(o, do_unlink=True)
            continue
        _, x, r, y = o["joint"].split(":")
        x = float(x)
        y = -float(y)
        X, T = (c.A, c.T) if x > 0 else (c.D, c.U)
        Y = T if y > 0 else -T
        o["joint"] = f"wheel:{X}:{c.R}:{-Y}"
        for v in o.data.vertices:
            v.co = Vector((X, Y, c.R)) + (v.co - Vector((x, y, 0.293))) * (c.R / 0.293)


def build(name, folder):
    c = cars[name]
    views = json.loads((folder / (name + ".json")).read_text())
    bpy.ops.wm.read_factory_settings(use_empty=True)
    panels.materials()
    fixtures.finishes()
    material("emblem", (0.5, 0.5, 0.5))
    o = master(c)
    dg = bpy.context.evaluated_depsgraph_get()
    g = o.evaluated_get(dg).data
    tree = BVHTree.FromObject(o, dg)
    g.calc_loop_triangles()
    points = [tuple(v.co) + tuple(v.normal) for v in g.vertices]
    skin = []
    wells = []
    for tri in g.loop_triangles:
        face = [points[i] for i in tri.vertices]
        (
            wells
            if (
                max(v[2] for v in face) < c.lower + 0.01
                or (
                    min(abs(v[1]) for v in face) < 0.461
                    and max(v[2] for v in face) < 2 * c.R + 0.07
                    and any(abs(face[0][0] - x) < c.R + 0.067 for x in (c.A, c.D))
                )
            )
            else skin
        ).append(face)
    part("Wheel wells", wells, "seals")
    (a, ay, az), (b, by, bz) = c.front
    (d, dy, dz), (e, ey, ez) = c.back
    suv = name == "kodiaq"
    sedan = name == "octavia"
    belt = lambda x: bz + (ez - bz) * (b - x) / (b - e)
    start = lambda z: b - 0.065 - (b - a) * max(0, (z - bz) / (az - bz))
    centre = lambda z: c.mid - 0.04 * smooth((z - bz) / 0.4)
    end = (
        lambda z: c.end
        + (0.064 if not suv else 0)
        + 0.5 * (1 - smooth((z - 0.35) / (ez - 0.39)))
        + (0.24 if sedan else 0.027) * smooth((z - ez) / 0.36)
    )
    top = (
        lambda x: az
        + 0.019
        - 0.041 * max(0, (d + 0.45 - x) / 0.51) ** 2
        - 0.035 * max(0, (x - a + 0.33) / 0.44) ** 2
    )

    if sedan:
        import liftback

        top = liftback.top_line
        end = liftback.end_line
        belt = liftback.belt_line
        centre = lambda z: c.mid - 0.169 * max(0, z - 0.94) / 0.45

    def sides(x, y, z):
        return min(
            abs(y) - (0.57 if not suv else 0.613),
            z - c.lower - 0.063,
            top(x) - z,
            start(z) - x,
            x - end(z),
        )

    doors, skin = cut(skin, sides)
    landmarks = []
    for s in (1, -1):
        side = [f for f in doors if f[0][1] * s > 0]
        for i, leaf in enumerate(cut(side, lambda x, y, z: x - centre(z))):
            joint = (
                "Rear" if i else "Front"
            ) + f" doors:y:{-s*1.03}:{c.mid if i else b-.048}:0:{-s*(c.w-.072)}"

            def window(x, y, z):
                if sedan:
                    return liftback.side_window(x, y, z, centre, start)
                back = end(max(ez, z)) + 0.044
                r = 0.09
                return min(
                    z - belt(x) - 0.012,
                    top(x) - z - 0.016,
                    start(z) - 0.063 - x,
                    abs(x - centre(z)) - 0.038,
                    x - back,
                    r - hypot(max(0, r - x + back), max(0, r - z + belt(x))),
                )

            leaf = pane(leaf, window, joint)
            part("Door pressing", leaf, "enamel", joint)
            hx, _, hz = views[0]["parts"][i]
            p = tree.ray_cast(Vector((hx, s * 2, hz)), Vector((0, -s, 0)))[0]
            p.y += s * 0.018
            if s == 1:
                landmarks.append(list(p))
            oval("Pull handle", "enamel", p, (0.081, 0.022, 0.019), joint)
            for k in (-1, 1):
                oval(
                    "Handle foot",
                    "enamel",
                    (hx + 0.058 * k, p.y - s * 0.016, hz),
                    (0.021, 0.021, 0.016),
                    joint,
                )
            if i and sedan:

                def divider(u, v):
                    z = 0.984 + 0.314 * u
                    x = -0.906 - 0.025 * v - 0.064 * u
                    p, n, *_ = tree.ray_cast(Vector((x, 1.2 * s, z)), Vector((0, -s, 0)))
                    return p + n * 0.001

                patch("Quarter light post", "seals", 28, 5, divider, joint)
            if not i and (suv or sedan):
                from scout import mirror

                mirror(c, s, joint)
            elif not i:
                tube(
                    "Mirror arm",
                    "seals",
                    (b - 0.207, s * (c.w - 0.16), bz + 0.043),
                    (b - 0.199, s * (c.w + 0.036), bz + 0.087),
                    0.023,
                    joint,
                )
                oval(
                    "Mirror shell",
                    "enamel",
                    (b - 0.189, s * (c.w + 0.048), bz + 0.091),
                    (0.078, 0.115, 0.057),
                    joint,
                )
                oval(
                    "Mirror glass",
                    "chrome",
                    (b - 0.242, s * (c.w + 0.051), bz + 0.09),
                    (0.026, 0.089, 0.043),
                    joint,
                )
    if suv:
        skin = pane(
            skin,
            lambda x, y, z: min(
                abs(y) - 0.611,
                c.end - 0.018 - x,
                x - e - 0.156 - 0.52 * (z - ez),
                z - belt(x) - 0.012,
                top(x) - z - 0.017,
            ),
            "",
        )
    hatch = f"Hatch:z:-1.28:{d+.086}:{dz+.038}:0"
    hood = f"Bonnet:z:1.00:{b+.092}:{bz}:0"
    from scout import hatch_width

    lid, skin = cut(
        skin,
        lambda x, y, z: min(
            d + 0.06 - x,
            z - (0.64 if not suv else 0.694),
            (
                hatch_width(z) - abs(y)
                if suv
                else (
                    (
                        0.507
                        + 0.059 * smooth((z - 0.739) / 0.282)
                        + 0.062 * smooth((z - 1.035) / 0.06)
                        - abs(y)
                        - 0.060 * smooth((z - ez) / 0.31)
                    )
                    if sedan
                    else 0.616
                    + 0.101 * smooth((z - ez + 0.18) / 0.18)
                    - abs(y)
                    - 0.077 * smooth((z - ez) / 0.41)
                )
            ),
        ),
    )
    lid = pane(
        lid,
        lambda x, y, z: min(
            d - x,
            z - ez,
            x - e + 0.096 - 0.1 * (y / ey) ** 2 if sedan else 1,
            dz - z,
            ey + (dy - ey) * (z - ez) / (dz - ez) - abs(y),
        ),
        hatch,
    )
    part("Liftgate", lid, "enamel", hatch)
    scuttle = lambda y: b + 0.139 - 0.128 * (y / by) ** 2
    cover, skin = cut(
        skin,
        lambda x, y, z: min(
            x - scuttle(y),
            by - 0.097 * (x - b) - abs(y),
            z - c.lip - 0.013,
            c.F - 0.066 - 0.30 * (y / by) ** 4 - x,
        ),
    )
    part("Bonnet", cover, "enamel", hood)
    skin = pane(
        skin,
        lambda x, y, z: (
            liftback.screen(x, y, z, a, b, ay, by, bz, scuttle)
            if sedan
            else min(
                scuttle(y) - x,
                x - a - 0.09 + 0.102 * (y / ay) ** 2,
                ay + (by - ay) * (x - a) / (b - a) - abs(y),
                z - bz,
            )
        ),
        "",
    )
    for i, (lo, hi) in enumerate([(-0.558, 0.057), (-0.042, 0.567)]):

        def blade(t, v):
            y = lo + (hi - lo) * t
            x = scuttle(y) - 0.087 - 0.029 * t - 0.014 * v - 0.04 * i
            p, n, *_ = tree.ray_cast(Vector((x, y, 2)), Vector((0, 0, -1)))
            return p + n * 0.007

        pin = blade(0, 0)
        wiper = f"Wipers:screen:1.01:{pin.x}:{pin.z}:{-pin.y}"
        patch("Wiper blade", "seals", 44, 4, blade, wiper)
        tube("Wiper arm", "seals", pin, blade(0.55, 0.5), 0.005, wiper)
    part("Fixed panels", skin, "enamel")
    from details import faces

    for i, view in enumerate(views[:2]):
        landmarks.extend(faces(c, view, tree, hatch))
    np.save(folder / (name + "-points.npy"), landmarks)
    if suv:
        for s in (1, -1):
            patch(
                "Longitudinal rail",
                "chrome",
                60,
                16,
                lambda u, v: (
                    d + 0.15 + (a - d - 0.32) * u,
                    s * (0.533 + 0.022 * cos(2 * pi * v)),
                    c.H - 0.068 + 0.05 * sin(pi * u) ** 0.33 + 0.018 * sin(2 * pi * v),
                ),
            )
    for s in (1, -1):

        def flank(x, z, offset):
            p, n, *_ = tree.ray_cast(Vector((x, s * 1.3, z)), Vector((0, -s, 0)))
            if p is None:
                raise ValueError(("flank", x, z))
            return p + n * offset

        # Return the sheet around each rolled arch, running down to the sill.
        for x in (c.A, c.D):

            def arch(u, v):
                t = u * pi
                r = c.R + 0.060 + (0.057 if suv else 0.015 if name == "golf" else 0.032) * v
                return flank(
                    x + r * cos(t), c.R + 0.008 + r * sin(t), 0.002 + 0.008 * (1 - v) ** 0.55
                )

            patch("Arch lip", "seals" if suv else "enamel", 84, 6, arch)
        x1 = c.D + c.R + 0.063
        x2 = c.A - c.R - 0.063
        patch(
            "Sill step",
            "seals" if suv else "enamel",
            80,
            7,
            lambda u, v: flank(
                x1 + (x2 - x1) * u, c.lower + 0.018 + 0.036 * v, 0.005 + 0.009 * sin(v * pi)
            ),
        )
        if sedan:
            for i, (lo, hi) in enumerate([(c.mid + 0.008, b - 0.079), (-0.82, c.mid - 0.008)]):
                joint = (
                    "Rear" if i else "Front"
                ) + f" doors:y:{-s*1.03}:{c.mid if i else b-.048}:0:{-s*(c.w-.072)}"
                patch(
                    "Side moulding",
                    "steel",
                    44,
                    8,
                    lambda u, v: flank(
                        lo + (hi - lo) * u,
                        0.485 - 0.027 * (lo + (hi - lo) * u) + 0.042 * v,
                        0.002 + 0.009 * sin(pi * v) ** 0.43,
                    ),
                    joint,
                )
    if sedan:
        liftback.hardware(c, tree)
    if not sedan:
        patch(
            "Spoiler",
            "enamel",
            52,
            20,
            lambda u, v: (
                d - 0.068 - 0.062 * cos(2 * pi * v) * sin(pi * u) ** 0.26,
                dy * (2 * u - 1),
                dz + 0.051 - 0.033 * (2 * u - 1) ** 2 + 0.028 * sin(2 * pi * v),
            ),
            hatch,
        )

        # Loft the underside into the actual hatch above the glass.
        def web(u, v):
            y = dy * (2 * u - 1) * 0.966
            z = dz + 0.053 - 0.031 * (y / dy) ** 2
            skin = tree.ray_cast(Vector((d + 0.008, y, 2)), Vector((0, 0, -1)))[0]
            edge = Vector((d - 0.068, y, z - 0.01))
            return edge.lerp(skin, v)

        patch("Spoiler web", "enamel", 52, 8, web, hatch)
        arm = tree.ray_cast(Vector((-3, 0, ez + 0.053)), Vector((1, 0, 0)))[0]
        if arm:
            arm.x -= 0.023
            oval("Rear spindle", "seals", arm, (0.033, 0.021, 0.021), hatch)
            tube("Rear wiper", "seals", arm, arm + Vector((0.014, 0.415, 0.02)), 0.011, hatch)
    # Interior surfaces visible through moving panels
    box("Floor pan", "seals", (c.mid, 0, c.lower + 0.043), (2.2, 1.21, 0.06), 0.022)
    for x in (0.15, -0.79):
        for y in (-0.347, 0.347):
            if suv and x < 0:
                # Outer edge of the rear seat sits between the wheel housings.
                y *= 0.65
            box(
                "Seat base",
                "upholstery",
                (x, y, 0.435),
                (0.49, 0.448 if suv and x < 0 else 0.49, 0.167),
                0.064,
            )
            box(
                "Backrest",
                "upholstery",
                (x - 0.239, y, 0.748),
                (0.147, 0.448 if suv and x < 0 else 0.474, 0.605),
                0.066,
            )
            box("Head restraint", "upholstery", (x - 0.239, y, 1.107), (0.133, 0.282, 0.178), 0.052)
    box("Dashboard", "seals", (b - 0.138, 0, bz - 0.157), (0.414, 1.36, 0.218), 0.079)
    from structure import structure

    structure(c, tree, hatch, hood)
    if suv or sedan:
        from running_gear import alloy

        if sedan:
            alloy(c, 0.2032, 0.205, spokes=6)
        else:
            alloy(c, 0.2413, 0.235)
    else:
        wheels(c)
        spokes(c)
    from hinges import pivot

    for obj in bpy.context.scene.objects:
        if "joint" in obj:
            obj["joint"] = pivot(obj["joint"], c)
    o.hide_render = True
    o.hide_set(True)
    for partobj in bpy.context.scene.objects:
        partobj.select_set(not partobj.hide_render)
    bpy.context.view_layer.objects.active = o
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(folder / (name + ".blend")))
    bpy.ops.export_scene.gltf(
        filepath=str(folder / (name + "-finish.glb")),
        use_selection=True,
        export_apply=True,
        export_extras=True,
    )


folder, *keys = sys.argv[sys.argv.index("--") + 1 :]
for key in keys:
    build(key, Path(folder).resolve())
