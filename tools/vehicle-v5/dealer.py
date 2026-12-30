"""Transfer a two-view fit to Fabia showroom fittings and adjoining surfaces."""

from math import sin, cos, atan
import bpy
import numpy as np
from mathutils import Vector

from contours import split
from panels import tag
from body import mesh
from registration import cameras


def prepare(t, q):
    t[:6] += q[:6]
    t[6:12] += q[6:12]
    t[12:14] += q[[16, 19]]
    t[14:16] += q[[17, 20]]
    t[16:18] += q[[15, 18]]


def port(o):
    # Right-hand rear quarter, measured on the yellow car from its lamp-side lip.
    # Remove the old traced ring on the opposite side from the original review.
    bpy.data.objects.remove(bpy.data.objects["Filler lid perimeter"], do_unlink=True)
    cam = cameras(o)[1]
    p, _ = cam.locate(467, 275)
    print("Fuel lid centre", tuple(p))
    obj = bpy.data.objects["Body enamel"]
    verts = [
        tuple(v.co) + tuple(obj.data.vertex_normals[v.index].vector) for v in obj.data.vertices
    ]
    faces = [[verts[i] for i in f.vertices] for f in obj.data.polygons]

    def field(x, y, z):
        return min(-y - 0.56, 0.079 - ((x - p.x - 0.016) ** 2 + (z - p.z) ** 2) ** 0.5)

    opening, outer = split(faces, field)
    lid, seam = split(opening, lambda *v: field(*v) - 0.004)
    if not lid:
        raise ValueError("No fuel lid")

    def make(name, polys, mat):
        ids = {}
        fs = []
        for f in polys:
            loop = list(dict.fromkeys(ids.setdefault(v, len(ids)) for v in f))
            if len(loop) >= 3:
                fs.append(loop)
        m = mesh(name, [(v[0], v[1], v[2]) for v in ids], fs)
        tag(m, mat, "")
        m.data.normals_split_custom_set_from_vertices([Vector(v[3:]).normalized() for v in ids])

    bpy.data.objects.remove(obj, do_unlink=True)
    make("Body enamel", outer, "enamel")
    make("Filler perimeter", seam, "seals")
    make("Fuel lid", lid, "enamel")


def transfer(o, q, delta):
    port(o)
    for ob in bpy.context.scene.objects:
        if ob.type != "MESH" or ob.hide_render:
            continue
        name = ob.name.split(".")[0]
        if name in (
            "Display plate",
            "Plate surround",
            "Keyline",
            "Model designation",
            "Plate backing",
        ):
            rear = ob.data.vertices[0].co.x < 0
            dx, dz, w, h, slope = q[26:31] if rear else q[21:26]
            x, z = (-1.812, 0.779) if rear else (1.996 + delta[0], 0.488 + delta[1])
            theta = atan(slope / (0.055 + h))
            for v in ob.data.vertices:
                a, y, b = v.co
                u = a - x
                r = (b - z) * (1 + h / 0.055)
                v.co = (
                    x + dx + cos(theta) * u + sin(theta) * r,
                    y * (1 + w / 0.26),
                    z + dz + cos(theta) * r - sin(theta) * u,
                )
        if name == "Plate well":
            for v in ob.data.vertices:
                x, y, z = v.co
                f = min(1, max(0, (0.493 - abs(y)) / 0.139)) * min(
                    1, max(0, (0.141 - abs(z - 0.798)) / 0.055)
                )
                v.co.y *= 1 + 0.104 * f
                v.co.z += 0.007 * f * min(1, max(0, (0.866 - z) / 0.029))
                v.co.x += f * (0.002 + 0.10 * (z - 0.779))
        if name in ("Mirror housing", "Mirror glass", "Mirror bezel"):
            for v in ob.data.vertices:
                v.co += Vector((q[12], np.sign(v.co.y) * q[13], q[14]))
        if name in (
            "Pull handle",
            "Handle foot",
            "Handle dish",
            "Front doors enamel",
            "Rear doors enamel",
            "Opening return",
            "Body enamel",
            "Body seals",
            "Folded door edge",
            "Front doors seals",
            "Rear doors seals",
        ):
            sculpt(ob.data, q)


def sculpt(data, q):
    # Keep mirror symmetry. Carry the assembly across the door reveal and
    # transform the original shading normals by the inverse transpose.
    points = np.empty(3 * len(data.vertices), "f")
    data.vertices.foreach_get("co", points)
    points = points.reshape(-1, 3).astype(float)

    def move(p):
        x, y, z = p.T
        out = p.copy()

        def smooth(u):
            t = np.clip(u, 0, 1)
            return t * t * (3 - 2 * t)

        for j, (cx, cz) in enumerate([(-0.154, 0.865), (-1.081, 0.909)]):
            r = ((x - cx) / 0.365) ** 2 + ((z - cz) / 0.196) ** 2
            out[:, 1] += (
                np.sign(y) * smooth((abs(y) - 0.666) / 0.097) * q[31 + j] * smooth((1 - r) / 0.85)
            )
        # Fold the lower rear apron inward and carry the upper shoulder
        # around the corner. Keep the hatch opening and wheel wells fixed.
        w = smooth((-x - 1.657) / 0.212)
        level = z - 0.038 * (y / 0.82) ** 2
        out[:, 0] += w * (
            0.041 * smooth((0.408 - level) / 0.103)
            - 0.012 * np.exp(-(((level - 0.568) / 0.043) ** 2))
        )
        return out

    if data.has_custom_normals:
        n = np.array([tuple(v.vector) for v in data.vertex_normals])
        eps = 1e-4
        jac = np.stack(
            [(move(points + d) - move(points - d)) / (2 * eps) for d in eps * np.eye(3)], 1
        )
        n = np.linalg.solve(jac, n[:, :, None])[:, :, 0]
        n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-10)
    data.vertices.foreach_set("co", np.ascontiguousarray(move(points), "f").ravel())
    data.update()
    if data.has_custom_normals:
        data.normals_split_custom_set_from_vertices(n.tolist())
