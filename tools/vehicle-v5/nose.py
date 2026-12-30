"""Round out both front wings on the subdivision cage, before arch and lens cuts."""

import numpy as np


def smooth(t):
    q = np.clip(t, 0, 1)
    return q * q * (3 - 2 * q)


def move(p, strength):
    x, y, z = p.T
    w = np.abs(y)
    gain = (
        smooth((x - 1.02) / 0.52)
        * (0.52 + 0.48 * smooth((z - 0.2) / 0.5))
        * smooth((w - 0.265) / 0.43)
    )
    q = p.copy()
    q[:, 0] += strength * gain * 0.139
    return q


def form(o, variant):
    deform = {"ray": trial_a, "forward": trial_b, "wrap": move}[variant]
    verts = o.data.vertices
    p = np.empty(len(verts) * 3, dtype="f")
    verts.foreach_get("co", p)
    verts.foreach_set("co", deform(p.reshape(-1, 3), 1.0).astype("f").ravel())
    o.data.update()


def trial_a(p, strength):
    x, y, z = p.T
    w = np.abs(y)
    gain = smooth((x - 1.08) / 0.49) * smooth((z - 0.355) / 0.35) * smooth((w - 0.16) / 0.51)
    gain *= 1 - smooth((w - 0.665) / 0.15)
    gain *= 1 - smooth((x - 1.8) / 0.18)
    # Approximately parallel to the silver front viewing rays.
    return (
        p
        + strength
        * gain[:, None]
        * np.column_stack([3.42 - x, (3.08 - w) * np.sign(y), 1.66 - z])
        * 0.036
    )


def trial_b(p, strength):
    x, y, z = p.T
    w = np.abs(y)
    gain = smooth((x - 1.015) / 0.455) * smooth((z - 0.415) / 0.27) * smooth((w - 0.105) / 0.58)
    q = p.copy()
    q[:, 0] += strength * gain * 0.106
    return q
