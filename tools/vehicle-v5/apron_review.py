"""Measure the visible bumper bands on the full export, at width 920."""

import numpy as np, ctypes, json, sys, review
from pathlib import Path
from PIL import Image

# y from crop row 315. Edge of shelf, return of lower face, painted bottom.
# Exclude the left shadow, wheel overlap, exhaust and hard-to-see corners.
targets = {
    2: (
        [160, 220, 280, 340, 380],
        [[84, 140, 162], [96, 154, 181], [105, 165, 196], [110, 172, 207], [108, 174, 206]],
    ),
    4: (
        [160, 220, 280, 340, 380],
        [[88, 143, 167], [104, 161, 188], [116, 178, 205], [120, 185, 217], [117, 185, 213]],
    ),
    6: (
        [140, 200, 260, 320, 380, 440],
        [
            [97, 157, 186],
            [109, 172, 205],
            [122, 185, 220],
            [131, 194, 233],
            [138, 201, 241],
            [141, 206, 245],
        ],
    ),
    0: (
        [160, 220, 280, 340, 400],
        [[94, 151, 177], [103, 165, 193], [113, 176, 208], [120, 184, 219], [124, 188, 225]],
    ),
}


def measure(d, red):
    review.draw = ctypes.CDLL(str(d / "draw.so")).draw
    g = review.load(
        d / "fabia-finish.glb", dimensions=False, classify=lambda n, x: int(n == "Body enamel")
    )
    rows = json.loads((d / "fabia.json").read_text())
    report = {}
    crops = []
    for i, (xs, marks) in targets.items():
        P = np.array(rows[i - 1]["P"] if i else red)
        if i in (2, 6):
            P[:, 1] *= -1
        buf = review.render(P, 600, g)
        im = review.shade(buf, "clay").crop((0, 315, 570, 580)).convert("RGB")
        crops.append(im)
        points = []
        for x in xs:
            z = buf[315:, x, 2]
            m = buf[315:, x, 4] == 1
            b = int(np.nonzero(m)[0][-1])
            # Descending normal crossings bracket the upright fascia.
            upper = np.flatnonzero((z[:-1] >= 0.4) & (z[1:] < 0.4) & m[:-1])
            upper = upper[(upper > b - 165) & (upper < b - 48)]
            if not len(upper):
                raise ValueError((i, x, "missing shelf"))
            u = int(upper[-1])
            low = np.flatnonzero((z[:-1] >= -0.19) & (z[1:] < -0.19) & m[:-1])
            low = low[(low > u) & (low <= b)]
            if not len(low):
                raise ValueError((i, x, "missing lower return"))
            points.append([u, int(low[0]), b])
        err = np.array(points) - marks
        mean = np.abs(err).mean(axis=0).round(2)
        print(d, i, mean)
        report[i] = dict(
            x=xs,
            observed=marks,
            predicted=points,
            mean_abs_px=mean.tolist(),
            mean_depth_from_ledge_px=np.abs(err[:, 1:] - err[:, :1]).mean(0).tolist(),
            signed_px=err.tolist(),
        )
    return crops, report


def run(old, new, out):
    red = json.loads((out / "report.json").read_text())["views"][1]["P"]
    board = Image.new("RGB", (1140, 1060))
    reports = {}
    for j, d in enumerate([old, new]):
        crops, report = measure(d, red)
        reports[["baseline", "trial"][j]] = report
        for r, im in enumerate(crops):
            board.paste(im, (570 * j, 265 * r))
    board.save(out / "apron.jpg", quality=95)
    (out / "bands.json").write_text(json.dumps(reports, indent=1) + "\n")


if __name__ == "__main__":
    run(*map(Path, sys.argv[1:]))
