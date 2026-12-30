"""Continuous radial wheel casting. Dimensions in metres, angles in radians."""

from math import pi, sin, cos, atan2
import bmesh
from body import mesh
from panels import tag


def casting(point, joint, bead, w, pcd, count, phase, scout):
    # 120 stations gives whole sectors for five studs and 5, 6 or 15 spokes.
    N = 120
    step = N // count
    span = step // 4
    front = 0.67 * w
    back = 0.038
    inner = 0.071 if count == 5 else 0.079
    outer = bead - 0.006
    verts = []
    faces = []

    def add(p):
        verts.append(p)
        return len(verts) - 1

    def bridge(a, b, closed=True):
        for j in range(0 if closed else 1, len(a)):
            faces.append((a[j - 1], a[j], b[j], b[j - 1]))

    def theta(j):
        return phase + 2 * pi * j / N

    def ring(r, h):
        return [add(point(r, theta(i), h)) for i in range(N)]

    def turn(start, section):
        for r, h in section:
            row = ring(r, h)
            bridge(start, row)
            start = row
        return start

    # Each gap in the outer and inner cylinders is filled by a spoke.
    def rim(r):
        a = ring(r, back if r == inner else 0.73 * w)
        b = ring(r, front if r == inner else 0.896 * w)
        for i in range(count):
            indices = [j % N for j in range(i * step + span, (i + 1) * step - span + 1)]
            bridge([a[j] for j in indices], [b[j] for j in indices], False)
        return a, b

    foot, top = rim(inner)
    base, lip = rim(outer)
    flange = turn(
        lip,
        [
            (outer + 0.003, 0.915 * w),
            (bead + 0.002, 0.916 * w),
            (bead + 0.003, 0.9 * w),
            (bead, 0.855 * w),
            (bead, -0.82 * w),
            (bead - 0.003, -0.839 * w),
            (outer, -0.839 * w),
        ],
    )
    bridge(flange, base)
    # Five annular sectors flow into circular countersinks. Each has a
    # floor for the separate hexagonal stud, with no buried sheet.
    core = ring(0.032, front)
    offset = 12 if count == 5 else 0
    seams = [add(point(pcd / 2, theta(24 * k + offset - 12), front)) for k in range(5)]
    for k in range(5):
        m = 24 * k + offset
        indices = [i % N for i in range(m - 12, m + 13)]
        edge = (
            [top[j] for j in indices]
            + [seams[(k + 1) % 5]]
            + [core[j] for j in indices[::-1]]
            + [seams[k]]
        )
        angles = [
            atan2(r * sin(theta(j) - theta(m)), r * cos(theta(j) - theta(m)) - pcd / 2)
            for r, seq in [
                (inner, indices),
                (pcd / 2, [indices[-1]]),
                (0.032, indices[::-1]),
                (pcd / 2, [indices[0]]),
            ]
            for j in seq
        ]
        for radius, depth in [
            (0.017 if count == 5 else 0.018, 0),
            (0.016, 0.002),
            (0.015, 0.014),
            (0.014, 0.016),
        ]:
            row = [add(point(pcd / 2 + radius * cos(a), theta(m), front - depth)) for a in angles]
            for idx, a in zip(row, angles):
                # Offset in the tangent direction, retaining a true circle.
                p = verts[idx]
                v = radius * sin(a)
                verts[idx] = (p[0] - v * sin(theta(m)), p[1], p[2] + v * cos(theta(m)))
            bridge(edge, row)
            edge = row
        pivot = add(point(pcd / 2, theta(m), front - 0.016))
        for i in range(len(edge)):
            faces.append((pivot, edge[i - 1], edge[i]))
    axle = turn(
        core,
        [
            (0.031, front + 0.002),
            (0.030, front + 0.002),
            (0.030, front - 0.003),
            (0.024, front - 0.003),
            (0.024, back),
        ],
    )
    bridge(axle, foot)

    # Sides and rear close every blade. The angular taper differs between
    # the five narrow ribs at the lug centres and their ten flanking ribs.
    for i in range(count):
        narrow = scout and i % 3 == 0

        def blade(u, v):
            r = inner + (outer - inner) * u
            half = (
                (0.093 - 0.057 * u + 0.006 * u**6 if narrow else 0.142 - 0.084 * u + 0.012 * u**6)
                if scout
                else (
                    0.156 - 0.090 * u + 0.032 * u**5
                    if count == 15
                    else 0.301 - 0.153 * u + 0.076 * u**6
                )
            )
            if count == 5:
                half = 0.407 - 0.234 * u + 0.186 * u**6
            blend = min(1, u * 12, (1 - u) * 18)
            angle = theta(i * step) + v * (pi * 2 * span / N * (1 - blend) + half * blend)
            crown = sin(pi * u)
            h = front + (0.896 * w - front) * u + 0.012 * crown
            if count == 5:
                angle += 0.090 * crown
                h -= blend * (0.004 * abs(v) ** 4 + 0.005 * v * crown)
            elif scout and not narrow:
                # Two adjoining chamfers lean toward the single straight rib.
                hand = 1 if i % 3 == 1 else -1
                h -= blend * (0.003 * abs(v) ** 4 + 0.014 * max(0, hand * v + 0.32) * crown)
            else:
                h -= blend * (0.005 if scout else 0.002) * abs(v) ** 4
            return r, angle, h, back + (0.73 * w - back) * u + 0.011 * crown

        ends = [j % N for j in range(i * step - span, i * step + span + 1)]
        a = [top[j] for j in ends]
        b = [foot[j] for j in ends]
        for j in range(1, 21):
            if j == 20:
                c = [lip[t] for t in ends]
                d = [base[t] for t in ends]
            else:
                grid = [blade(j / 20, k / span) for k in range(-span, span + 1)]
                c = [add(point(r, t, h)) for r, t, h, _ in grid]
                d = [add(point(r, t, h)) for r, t, _, h in grid]
            bridge(a, c, False)
            bridge(b, d, False)
            for k in (0, -1):
                faces.append((a[k], b[k], d[k], c[k]))
            a, b = c, d
    finish_shell("Wheel casting", verts, faces, joint)
    return front


def finish_shell(label, verts, faces, joint, mat="wheel alloy"):
    obj = tag(mesh(label, verts, faces), mat, joint)
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    assert all(e.is_manifold for e in bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    for e in bm.edges:
        e.smooth = e.calc_face_angle() < 0.58
    bm.to_mesh(obj.data)
    bm.free()
