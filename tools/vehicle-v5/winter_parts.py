"""Independent component extents in original image orientation, width 920."""

import numpy as np
from snow import orient
from fit import project

# Mirror excludes stalk, glass includes all three openings but excludes
# the outer frame. A single box cannot assess the position of the posts.
boxes = {
    11: {
        "Clear shell": [387, 292, 519, 343],
        "Display plate": [598, 378, 731, 413],
        "Mirror shell": [232, 200, 295, 243],
        "Glazing": [129, 131, 306, 235],
        "Intake": [416, 379, 834, 448],
    },
    16: {
        "Clear shell": [786, 331, 856, 356],
        "Mirror shell": [581, 270, 619, 300],
        "Glazing": [184, 219, 632, 299],
        "Corner light": [93, 294, 165, 327],
    },
    17: {
        "Clear shell": [523, 336, 650, 379],
        "Display plate": [713, 408, 798, 439],
        "Mirror shell": [337, 254, 397, 290],
        "Glazing": [143, 192, 409, 291],
        "Intake": [560, 416, 833, 464],
    },
    20: {
        "Display plate": [722, 313, 814, 341],
        "Mirror shell": [165, 234, 195, 268],
        "Glazing": [188, 181, 543, 268],
        "Corner light": [539, 292, 642, 336],
        "Gate light": [636, 298, 698, 329],
    },
    18: {
        "Clear shell": [269, 304, 400, 346],
        "Display plate": [118, 378, 204, 410],
        "Mirror shell": [534, 219, 598, 257],
        "Glazing": [521, 157, 811, 256],
        "Intake": [86, 385, 360, 440],
    },
    19: {
        "Clear shell": [96, 337, 172, 364],
        "Mirror shell": [333, 277, 370, 309],
        "Glazing": [320, 233, 759, 307],
        "Corner light": [781, 310, 849, 338],
    },
}


def measure(i, M, parts):
    out = {}
    for name, obs in boxes[i].items():
        keep = []
        for x in parts[name]:
            a, b, z = x.mean(0)
            if name == "Glazing":
                if np.min(x[:, 0]) < -1.93 or np.min(abs(x[:, 1])) < 0.5:
                    continue
                x = x[x[:, 1] > 0.5]
                if not len(x):
                    continue
                keep.append(x)
                continue
            if name == "Display plate":
                if a * (-1 if i == 20 else 1) < 0:
                    continue
            elif name != "Intake" and b < 0.52:
                continue
            keep.append(x)
        pts = orient(i, project(M, np.vstack(keep)))
        box = np.r_[pts.min(0), pts.max(0)]
        out[name] = dict(
            delta_px=(box - obs).round(2).tolist(), worst_px=round(float(abs(box - obs).max()), 2)
        )
    return out
