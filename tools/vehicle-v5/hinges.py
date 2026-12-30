"""Joint pivots in world rig coordinates."""


def pivot(key, c):
    fields = key.split(":")
    if len(fields) < 6:
        return key
    label, axis, theta, x, y, z = fields
    s = 1 if float(z) > 0 else -1
    if label == "Front doors":
        x = c.front[1][0] + 0.016
        z = s * (c.w - 0.014)
    if label == "Rear doors":
        x = c.mid + 0.047
        z = s * (c.w - 0.012)
    if label == "Bonnet":
        x = c.front[1][0] - 0.02
        y = c.front[1][2] + 0.046
    if label == "Hatch":
        if c.key == "fabia":
            return "Hatch:z:-1.41:-1.284:1.467:0"
        x = c.back[0][0] + 0.208
        y = c.H - 0.02
    return ":".join(map(str, [label, axis, theta, x, y, z]))
