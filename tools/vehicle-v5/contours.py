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
