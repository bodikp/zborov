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
        x = c.front[1][0] + (-0.02 if c.key == "fabia" else 0.052)
        y = c.front[1][2] + (0.046 if c.key == "fabia" else 0.069)
    if label == "Hatch":
        if c.key == "fabia":
            return "Hatch:z:-1.41:-1.307:1.464:0"
        if c.key == "golf":
            return "Hatch:z:-1.28:-1.596:1.423:0"
        x = c.back[0][0] + 0.063
        y = c.back[0][2] + 0.058
    return ":".join(map(str, [label, axis, theta, x, y, z]))
