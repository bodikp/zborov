"""Transfer a shared optical and plate fit onto the assembled Blender surfaces."""

import numpy as np


def smooth(x):
    t = np.clip(x, 0, 1)
    return t * t * (3 - 2 * t)


class Shape:
    def __init__(self, data):
        self.X, self.Y = data["X"], data["Y"]
        # Pin both plate sides to the same translation. Use a smooth falloff
        # away from the end panels. No wheel or wheelwell movement.
        self.centres = np.vstack((self.X[2:], self.X[[6, 11]] + [0, 0.28, 0]))
        shifts = self.Y - self.X
        self.shifts = np.vstack((shifts[2:], shifts[[6, 11]]))
        self.span = np.array([0.343, 0.31, 0.249])
        self.weights = np.linalg.solve(self.kernel(self.centres), self.shifts)

    def kernel(self, x):
        return np.exp(-np.sum(((x[:, None, :] - self.centres) / self.span) ** 2, axis=2))

    def moved(self, x):
        p = x.copy()
        p[:, 1] = abs(p[:, 1])
        d = self.kernel(p) @ self.weights
        xx, y, z = p.T
        d[:, 1] *= smooth(y / 0.35) * np.sign(x[:, 1])
        # Transition into the fixed wheel envelope over the shoulder.
        w = smooth((abs(xx) - 1.27) / 0.43) * smooth((1.43 - z) / 0.31) * smooth((z - 0.214) / 0.28)
        r = np.hypot(xx - np.where(xx > 0, 1.4485, -1.3425), z - 0.373)
        w *= smooth((r - 0.433) / 0.13)
        # The waist pulls in ahead of the rear wheel. Move the skin, seams,
        # glazing and handle mounts together without narrowing the tyre wells.
        shoulder = smooth((1.68 - abs(xx)) / 0.51) * smooth((y - 0.59) / 0.22)
        shoulder *= smooth((z - 0.56) / 0.36) * smooth((1.28 - z) / 0.25)
        shoulder *= smooth((r - 0.442) / 0.106)
        result = x + d * w[:, None]
        result[:, 1] -= 0.022 * shoulder * np.sign(x[:, 1])
        # The undercut rises aft and fades into both wheel openings.
        flank = smooth((xx + 0.945) / 0.33) * smooth((1.016 - xx) / 0.33)
        flank *= smooth((y - 0.807) / 0.066) * smooth((z - 0.35) / 0.066)
        level = z - 0.541 + 0.046 * xx
        inset = 0.021 * np.exp(-(((level - 0.039) / 0.077) ** 2))
        ridge = 0.010 * np.exp(-(((level + 0.036) / 0.038) ** 2))
        result[:, 1] += (ridge - inset) * flank * np.sign(x[:, 1])
        # Tighten the overhang above the departure angle. Raise the
        # lower cross-sections together with their mouldings and lamp strip.
        aft = smooth((-xx - 1.68) / 0.24) * smooth((0.904 - z) / 0.185)
        result[:, 2] += aft * (
            0.037 + 0.016 * smooth((0.56 - z) / 0.16) - 0.027 * smooth((0.41 - z) / 0.11)
        )
        result[:, 0] += aft * (
            0.027 * smooth((0.515 - z) / 0.234)
            - 0.010 * smooth((0.58 - z) / 0.08) * smooth((z - 0.39) / 0.10)
        )
        # The central stamped web sits inboard of the outer corners.
        result[:, 0] += (
            aft
            * 0.046
            * smooth((0.56 - y) / 0.16)
            * smooth((0.508 - z) / 0.099)
            * smooth((z - 0.248) / 0.076)
        )
        # Carry the squared arch into the skin, its return and the moving
        # door lip. Leave the circular wheel, hub and tyre untouched.
        dx = xx + 1.3425
        dz = np.maximum(z - 0.373, 0)
        arc = np.hypot(dx, dz)
        ratio = arc / np.maximum((abs(dx) ** 2.6 + dz**2.6) ** (1 / 2.6), 0.01)
        weight = (
            smooth((y - 0.59) / 0.18) * smooth((arc - 0.28) / 0.12) * smooth((0.744 - arc) / 0.205)
        )
        weight *= smooth((1.101 - z) / 0.185) * smooth((z - 0.35) / 0.078)
        result[:, 0] += weight * dx * (ratio - 1) * 0.69
        result[:, 2] += weight * (dz * (ratio - 1) * 1.11 + 0.038 * smooth(dz / 0.24))
        return result

    def seat(self, x):
        p = self.moved(x)
        a, y, z = p.T
        # Preserve the skin around the light bar. Retain a tiny positive
        # longitudinal derivative to keep the normal transform invertible.
        w = (
            smooth((0.389 - abs(y)) / 0.101)
            * smooth((z - 0.828) / 0.063)
            * smooth((1.049 - z) / 0.020)
        )
        a += 0.998 * w * (self.Y[11, 0] + 0.021 - a)
        return p

    def apply(self, scene, landmarks):
        # Keep the base subdivision cage editable, as with the V5 skin cuts.
        for o in scene.objects:
            if o.type != "MESH" or o.hide_render or o.get("joint", "").startswith("wheel:"):
                continue
            # Winter mirrors are fitted in final world space, including their feet.
            if o.name.startswith("Mirror "):
                continue
            transform = self.seat if o.name.split(".")[0] == "Liftgate" else self.moved
            mesh = o.data
            pts = np.empty(3 * len(mesh.vertices), "f")
            mesh.vertices.foreach_get("co", pts)
            x = pts.reshape(-1, 3).astype(float)
            mask = (abs(x[:, 0]) > 1.27) | (
                (abs(x[:, 1]) > 0.59) & (x[:, 2] > 0.35) & (x[:, 2] < 1.28)
            )
            if not mask.any():
                continue
            if o.name.split(".")[0] in ("Display plate", "Plinth"):
                i = 6 if x[0, 0] > 0 else 11
                x += self.Y[i] - self.X[i]
            else:
                if mesh.has_custom_normals:
                    normals = np.array([tuple(v.vector) for v in mesh.vertex_normals])
                    eps = 1e-4
                    q = x[mask]
                    jac = np.stack(
                        [
                            (transform(q + d) - transform(q - d)) / (2 * eps)
                            for d in eps * np.eye(3)
                        ],
                        axis=1,
                    )
                    normals[mask] = np.linalg.solve(jac, normals[mask, :, None])[:, :, 0]
                    normals /= np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-10)
                x[mask] = transform(x[mask])
            mesh.vertices.foreach_set("co", np.ascontiguousarray(x, "f").ravel())
            mesh.update()
            if mesh.has_custom_normals:
                mesh.normals_split_custom_set_from_vertices(normals.tolist())
        result = self.moved(np.array(landmarks))
        for j in [6, 11]:
            result[j] = np.array(landmarks[j]) + self.Y[j] - self.X[j]
        return result


def trim_window(skin, joint, part, belt, top, start, end, centre, quarter):
    from contours import split
    from math import hypot

    def field(x, y, z):
        low = z - belt(x)
        high = top(x) - 0.003 - z
        front = start(z) - 0.015 - x
        rear = x + 1.723 - 0.80 * (z - 1.23)

        # Round upper corners using the two distances to the nearest edges.
        def corner(a, b, r):
            return r - hypot(max(0, r - a), max(0, r - b))

        return min(
            abs(y) - 0.612,
            low,
            high,
            front,
            rear,
            corner(high, front, 0.129),
            corner(high, rear, 0.061),
            corner(low, rear, 0.041),
        )

    frame, outer = split(skin, field)
    inside, bead = split(frame, lambda *p: field(*p) - 0.012)
    part("Window bead", bead, "chrome", joint)

    def glass(x, y, z):
        if quarter:
            distance = end(z) - x - 0.049
        elif joint.startswith("Front"):
            distance = x - centre(z) - 0.111 - 0.091 * max(0, 1.48 - z)
        else:
            distance = min(x - end(z) - 0.218, centre(z) - x - 0.071)
        return min(distance, field(x, y, z) - 0.025)

    pane, seals = split(inside, glass)
    if joint.startswith("Rear"):
        # The opening pane and rear fixed light share a narrow divider.
        def divider(x, y, z):
            return x + 0.801 + 0.095 * (z - 1.24)

        forward, tail = split(pane, lambda *p: divider(*p) - 0.014)
        fixed, post = split(tail, lambda *p: -divider(*p) - 0.014)
        pane = forward + fixed
        seals.extend(post)
    part("Pillar cover", seals, "seals", joint)
    part("Glazing", pane, "safety glass", joint, 0.012)
    return outer
