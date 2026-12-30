"""Cut spanning edges against nonlinear constraints using a shared root."""


def split(faces, field):
    inner, outer = [], []
    cuts = {}

    def root(a, b, u):
        key = (a, b) if u < 0 else (b, a)
        if key not in cuts:
            p, q = key
            lo, hi = 0.0, 1.0
            for _ in range(22):
                t = (lo + hi) * 0.5
                x, y, z = (v + (w - v) * t for v, w in zip(p[:3], q[:3]))
                if field(x, y, z) < 0:
                    lo = t
                else:
                    hi = t
            cuts[key] = tuple(v + (w - v) * hi for v, w in zip(p, q))
        return cuts[key]

    for face in faces:
        d = [field(*v[:3]) for v in face]
        if min(d) >= 0:
            inner.append(face)
            continue
        if max(d) <= 0:
            outer.append(face)
            continue
        left, right = [], []
        for j, b in enumerate(face):
            u, v = d[j - 1], d[j]
            if u * v < 0:
                cut = root(face[j - 1], b, u)
                left.append(cut)
                right.append(cut)
            if v >= 0:
                left.append(b)
            if v <= 0:
                right.append(b)
        if len(left) >= 3:
            inner.append(left)
        if len(right) >= 3:
            outer.append(right)
    return inner, outer


def fuel_door(skin, part, centre, radii, power=2):
    """Split the right quarter panel using a circular or rounded rectangular field."""
    cx, cz = centre
    rx, rz = radii

    def field(x, y, z):
        radius = (abs((x - cx) / rx) ** power + abs((z - cz) / rz) ** power) ** (1 / power)
        return min(-y - 0.64, rz * (1 - radius))

    if power > 2:
        # Give the tight corners matching support on both sides of the seam.
        zone, skin = split(
            skin, lambda x, y, z: min(-y - 0.64, rx + 0.04 - abs(x - cx), rz + 0.04 - abs(z - cz))
        )
        for axis, c, r in [(0, cx, rx), (2, cz, rz)]:
            finished = []
            for t in (-0.95, -0.8, -0.6, -0.4, 0, 0.4, 0.6, 0.8, 0.95):
                zone, lower = split(zone, lambda *p: p[axis] - c - t * r)
                finished.extend(lower)
            zone += finished
        skin += zone
    port, skin = split(skin, field)
    lid, seam = split(port, lambda *p: field(*p) - 0.0035)
    if not lid or not seam:
        raise ValueError("Missing fuel door or perimeter")
    part("Fuel door", lid, "enamel")
    part("Fuel seal", seam, "seals")
    return skin
