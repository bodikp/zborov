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


def cut(faces, field, gap=0.005, relief_cut=None):
    inside, outside = split(faces, field)
    leaf, line = split(inside, lambda *p: field(*p) - gap)
    if relief_cut:
        line = relief_cut(line)
        outside = relief_cut(outside)
    part("Shut line", line, "seals", "", 0.006)
    return leaf, outside


def pane(faces, field, joint):
    inside, outside = split(faces, field)
    glass, rubber = split(inside, lambda *p: field(*p) - 0.015)
    part("Reveal", rubber, "seals", joint, 0.004)
    part("Glazing", glass, "safety glass", joint, 0.013)
    return outside


def build(name, folder, winter=False):
    c = cars[name]
    fit = None
    if winter:
        from correction import Shape

        fit = Shape(np.load(folder / "winter.npz"))
    if fit:
        from copy import copy

        c = copy(c)
        c.mid = -0.113
        c.end = -1.222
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

    if suv:
        # Fixed rear quarter, a swept C-post and rising daylight opening.
        belt = lambda x: 1.141 - 0.019 * x
        end = (
            lambda z: c.end
            + 0.50 * (1 - smooth((z - 0.35) / (ez - 0.39)))
            + 0.031 * smooth((z - ez) / 0.4)
        )
        centre = lambda z: c.mid - 0.053 * max(0, z - 1.05) / 0.55
    if fit:
        belt = lambda x: 1.155 - 0.047 * x
        start = lambda z: b - 0.041 - (b - a) * max(0, (z - bz) / (az - bz))
        end = (
            lambda z: c.end
            + 0.368 * (1 - smooth((z - 0.35) / 0.756))
            + 0.099 * smooth((z - ez) / 0.4)
        )
        centre = lambda z: c.mid - 0.071 * max(0, z - 1.05) / 0.55
        top = (
            lambda x: 1.586
            - 0.014 * (x + 0.54) ** 2
            - 0.176 * max(0, x - 0.01) ** 2
            - 0.159 * max(0, -x - 1.26) ** 2
        )
    if sedan:
        import liftback

        top = liftback.top_line
        end = liftback.end_line
        belt = liftback.belt_line
        centre = lambda z: c.mid - 0.169 * max(0, z - 0.94) / 0.45

    golf = name == "golf"
    if golf:
        import liftback
        import golf as mk6

        end = mk6.end_line
        top = mk6.top_line
        centre = lambda z: c.mid - 0.123 * max(0, z - 0.977) / 0.445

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
                if golf:
                    return mk6.side_window(x, y, z, centre, start)
                if sedan:
                    return liftback.side_window(x, y, z, centre, start)
                back = end(max(ez, z)) + 0.048
                r = 0.058
                return min(
                    z - belt(x) - 0.012,
                    top(x) - z - 0.016,
                    start(z) - 0.063 - x,
                    abs(x - centre(z)) - 0.027,
                    x - back,
                    r - hypot(max(0, r - x + back), max(0, r - z + belt(x))),
                )

            if fit:
                from correction import trim_window

                leaf = trim_window(leaf, joint, part, belt, top, start, end, centre, False)
            else:
                leaf = pane(leaf, window, joint)
            part("Door pressing", leaf, "enamel", joint)
            hx, _, hz = views[0]["parts"][i]
            if fit:
                hx, _, hz = fit.Y[i]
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
            if i and (sedan or golf):

                def divider(u, v):
                    z = 0.984 + 0.314 * u
                    x = -0.906 - 0.025 * v - 0.064 * u
                    if golf:
                        z = 1.017 + 0.378 * u
                        x = -1.045 - 0.024 * v - 0.095 * u
                    p, n, *_ = tree.ray_cast(Vector((x, 1.2 * s, z)), Vector((0, -s, 0)))
                    return p + n * 0.001

                patch("Quarter light post", "seals", 28, 5, divider, joint)
            if not i:
                from scout import mirror

                mirror(c, s, joint, winter=winter)
    if fit:
        skin = trim_window(skin, "", part, belt, top, start, end, centre, True)
    elif suv:
        skin = pane(
            skin,
            lambda x, y, z: min(
                abs(y) - 0.611,
                end(max(ez, z)) - 0.018 - x,
                x - e - 0.283 - 0.68 * (z - ez),
                z - belt(x) - 0.012,
                top(x) - z - 0.017,
            ),
            "",
        )
    hatch = f"Hatch:z:-1.28:{d+.086}:{dz+.038}:0"
    hood = f"Bonnet:z:1.00:{b+.092}:{bz}:0"
    from scout import hatch_width

    if golf:
        hatch_width = mk6.hatch_width
    if sedan:
        # Support rows keep the seal from spanning the inside corners.
        from contours import split as subdivide

        surround, skin = subdivide(skin, lambda x, y, z: min(-x - 1.95, 0.746 - z, z - 0.625))
        for level in (0.667, 0.671, 0.674, 0.678, 0.683, 0.69, 0.7, 0.715):
            surround, lower = subdivide(surround, lambda x, y, z: z - level)
            skin.extend(lower)
        skin.extend(surround)
    lid, skin = cut(
        skin,
        lambda x, y, z: min(
            d + 0.06 - x,
            z - (0.67 if golf else 0.672 if sedan else 0.694),
            (hatch_width(z) - abs(y) if suv or golf else liftback.gate(z, ez) - abs(y)),
        ),
        relief_cut=mk6.hinge_slots if golf else None,
    )
    lid = pane(
        lid,
        lambda x, y, z: min(
            d - x,
            z - ez - (0.029 if golf else 0.036 if suv else 0),
            x - e + 0.096 - 0.1 * (y / ey) ** 2 if sedan else 1,
            dz - z + (0.012 if golf else 0.023 if suv else 0),
            ey + (dy - ey) * (z - ez) / (dz - ez) - abs(y) + (0.014 if golf else 0),
        ),
        hatch,
    )
    if winter:
        from contours import split as subdivide

        zone, lid = subdivide(lid, lambda x, y, z: min(0.45 - abs(y), z - 0.765, 1.083 - z))
        for axis, stops in [
            (1, [-0.39, -0.354, -0.329, -0.303, -0.284, 0.284, 0.303, 0.329, 0.354, 0.39]),
            (
                2,
                [
                    0.803,
                    0.821,
                    0.835,
                    0.849,
                    0.865,
                    0.88,
                    0.895,
                    0.965,
                    0.99,
                    1.0,
                    1.006,
                    1.011,
                    1.016,
                    1.021,
                    1.026,
                    1.032,
                    1.041,
                ],
            ),
        ]:
            pieces = []
            for t in stops:
                zone, lower = subdivide(zone, lambda *p: p[axis] - t)
                pieces.extend(lower)
            zone += pieces
        lid += zone
    part("Liftgate", lid, "enamel", hatch)
    scuttle = lambda y: b + 0.139 - 0.128 * (y / by) ** 2
    cover, skin = cut(
        skin,
        lambda x, y, z: min(
            x - scuttle(y),
            by - (0.025 if suv else 0.097) * (x - b) - abs(y),
            # On the liftback the bonnet carries the upper grille.
            max(
                min(
                    z
                    - c.lip
                    - (0.003 if suv else 0.013)
                    + (0.061 * (1 - smooth((abs(y) - 0.055) / 0.063)) if suv else 0),
                    c.F - 0.066 - 0.30 * (y / by) ** 4 - x,
                ),
                min(x - 1.887, z - 0.605, 0.348 + 0.369 * (z - 0.605) - abs(y)) if sedan else -1,
            ),
        ),
    )
    part("Bonnet", cover, "enamel", hood)
    skin = pane(
        skin,
        lambda x, y, z: (
            liftback.screen(x, y, z, a, b, ay, by, bz, scuttle)
            if sedan or golf
            else min(
                scuttle(y) - x,
                x - a - 0.09 + 0.102 * (y / ay) ** 2,
                ay + (by - ay) * (x - a) / (b - a) - abs(y),
                z - bz + 0.049,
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
    if suv:
        from golf import duct
        from scout import opening, upper_cut, winter_opening

        skin = duct(skin, winter_opening if winter else opening, 0.038 if winter else 0.052)
        skin = duct(skin, upper_cut, 0.047, "Grille")
    if golf:
        skin = mk6.duct(skin)
        skin = mk6.pressing(skin, part)
    if sedan:
        from contours import fuel_door

        skin = liftback.bumper(skin, part)
        skin = fuel_door(skin, part, (-1.435, 0.888), (0.091, 0.064), power=4)
    part("Fixed panels", skin, "enamel")
    from details import faces

    for i, view in enumerate(views[:2]):
        landmarks.extend(faces(c, view, tree, hatch, hood, winter))

    if suv:
        for s in (1, -1):
            from scout import rail

            rail(tree, s, c)
    for s in (1, -1):

        def flank(x, z, offset):
            p, n, *_ = tree.ray_cast(Vector((x, s * 1.3, z)), Vector((0, -s, 0)))
            if p is None:
                raise ValueError(("flank", x, z))
            return p + n * offset

        # Return the sheet around each rolled arch, running down to the sill.
        for x in (c.A, c.D):

            extended = winter and x == c.D
            width = 0.099 if extended else 0.057 if suv else 0.015 if name == "golf" else 0.032

            def arch(u, v):
                # Include both straight returns on the same sheet, before cutting the door gap.
                step = u * 96 - 6 if extended else u * 84
                t = max(0, min(84, step)) * pi / 84
                drop = max(-step, step - 84, 0) * (0.086 / 6)
                r = c.R + 0.060 + width * v
                return flank(
                    x + r * cos(t),
                    c.R + 0.008 + r * sin(t) - drop,
                    (0.005 if extended else 0.002) + 0.008 * (1 - v) ** 0.55,
                )

            finish = "seals" if suv else "enamel"
            lip = patch("Arch lip", finish, 96 if extended else 84, 6, arch)
            if x == c.D:
                # A rear door carries the forward portion of its wheel arch.
                # Share the door field and the 5 mm gap with the skin.
                vertices = [tuple(v.co) + tuple(v.normal) for v in lip.data.vertices]
                faces = [[vertices[i] for i in f.vertices] for f in lip.data.polygons]
                bpy.data.objects.remove(lip, do_unlink=True)
                inside, fixed = split(faces, sides)
                leaf, _ = split(inside, lambda *p: sides(*p) - 0.005)
                joint = f"Rear doors:y:{-s*1.03}:{c.mid}:0:{-s*(c.w-.072)}"
                part("Arch lip", fixed, finish)
                part("Door arch lip", leaf, finish, joint)
        x1 = c.D + c.R + (0.162 if winter else 0.063)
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
        if golf:
            mk6.visor(tree, hatch)
        else:
            from golf import visor
            from scout import parked

            visor(tree, hatch, scout=True, winter=winter)
            parked(tree, hatch, direction=-1 if winter else 1)
        if golf:
            from scout import parked

            parked(tree, hatch, height=ez + 0.074, direction=-1)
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

    structure(c, tree, hatch, hood, winter=winter)
    from running_gear import alloy

    if sedan:
        alloy(c, 0.2032, 0.205, spokes=6)
    elif suv:
        alloy(c, 0.2413, 0.235, spokes=10 if winter else None)
    else:
        alloy(c, 0.1905, 0.195, spokes=15)
    from hinges import pivot

    for obj in bpy.context.scene.objects:
        if "joint" in obj:
            obj["joint"] = pivot(obj["joint"], c)
    o.hide_render = True
    o.hide_set(True)
    if fit:
        landmarks = fit.apply(bpy.context.scene, landmarks)
        # Seat the plate carrier on two bosses above the duct, on the
        # evaluated bumper after the winter displacement field.
        bpy.context.view_layer.update()
        face = BVHTree.FromObject(
            bpy.data.objects["Fixed panels"], bpy.context.evaluated_depsgraph_get()
        )
        px, _, pz = landmarks[6]
        for y in (-0.161, 0.161):
            z = pz + 0.027
            foot = face.ray_cast(Vector((3, y, z)), Vector((-1, 0, 0)))[0]
            assert foot and px - 0.013 > foot.x
            tube("Carrier boss", "seals", foot, (px - 0.012, y, z), 0.012)

    np.save(folder / (name + "-points.npy"), landmarks)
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
    build("kodiaq" if key == "winter" else key, Path(folder).resolve(), key == "winter")
