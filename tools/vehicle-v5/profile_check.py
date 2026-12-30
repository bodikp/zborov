"""Long-lens side registration and optional locked-camera baseline for the 1Z."""

from pathlib import Path
import sys, json, ctypes
import numpy as np
from PIL import Image
from fit import cars, camera, project, least_squares
import review


def register():
    c = cars["octavia"]
    w = np.array([[c.A, c.T + 0.08, c.R], [c.D, c.U + 0.08, c.R]])
    # Canon A630, 29.2 mm on an approximately 7.2 mm wide sensor.
    prior = np.array([-8, 1.2, 25, 18, 0, 10.54, 0, 0])

    def loss(t):
        P = camera(t, 690, True)
        return np.r_[
            (t - prior) / [5, 0.4, 5, 10, 5, 0.13, 0.001, 1.2],
            (project(P, w) - [[697, 541], [397, 546]]).ravel(),
            (
                project(P, np.array([[2.16, 0.635, 0.51], [-2.202, -0.586, 0.51], [-0.36, 0, c.H]]))
                - [[759, 522], [182, 523], [457, 391]]
            ).ravel()
            / [5, 10, 6, 10, 30, 4],
        ]

    return least_squares(loss, prior).x


def run(folder, baseline=None):
    review.draw = ctypes.CDLL(str(folder / "draw.so")).draw
    pose = register()
    P = camera(pose, 690, True)
    result = {"pose": pose.tolist(), "section_estimates": []}
    # Intersections with assumed lateral planes, not triangulated points.
    for u, v, y in [
        (270, 451, 0.58),
        (296, 459, 0.78),
        (257, 489, 0.55),
        (300, 490, 0.834),
        (242, 440, 0),
        (302, 441, 0.65),
        (365, 397, 0),
        (425, 471, 0.891),
        (544, 473, 0.891),
        (219, 481, 0),
        (525, 455, 0.80),
        (648, 455, 0.73),
        (497, 403, 0.64),
        (741, 499, 0.79),
        (746, 481, 0.78),
        (647, 518, 0.87),
        (444, 514, 0.87),
        (385, 428, 0.73),
        (589, 548, 0.85),
    ]:
        x, z = least_squares(lambda q: project(P, np.array([q[0], y, q[1]])) - [u, v], [0, 1]).x
        result["section_estimates"].append([[u, v], np.round([x, y, z], 4).tolist()])
    controls = [[544, 473], [425, 471], [270, 451], [296, 459], [257, 489], [300, 490], [219, 481]]
    stack = []
    for path in [baseline, folder]:
        if not path:
            continue
        geo = review.load(path / "octavia-finish.glb", opened=True)
        image = review.shade(review.render(P, 690, geo), "parts").crop((150, 350, 780, 610))
        stack.append(image)
        pts = np.load(path / "octavia-points.npy")
        result["previous" if path == baseline else "current"] = (
            np.linalg.norm(project(P, pts[[0, 1, 7, 8, 9, 10, 11]]) - controls, axis=1)
            .round(2)
            .tolist()
        )
    board = Image.new("L", (630, 260 * len(stack)))
    for i, image in enumerate(stack):
        board.paste(image, (0, 260 * i))
    board.save(folder / "octavia-profile.png")
    if (folder / "side.jpg").exists():
        compare = Image.new("RGB", (630, 260 * (1 + len(stack))))
        compare.paste(Image.open(folder / "side.jpg").crop((150, 350, 780, 610)))
        compare.paste(board, (0, 260))
        compare.save(folder / "octavia-profile-compare.png")
    for path, key in [(baseline, "locked"), (folder, "refitted")]:
        if not path:
            continue
        views = json.loads((path / "octavia.json").read_text())
        result[key] = []
        for i, row in enumerate(views):
            xyz = np.vstack([pts[:2], pts[2:7] if row["s"] == 1 else pts[7:]])
            px = project(np.array(row["P"]), xyz)
            errors = np.linalg.norm(px - row["marks"], axis=1)
            result[key].append(round(float(errors.mean()), 2))
            if i == 3:
                changed = errors.copy()
                changed[0] = np.linalg.norm(px[0] - [797, 232])
                result[key + "_handle_recheck"] = round(float(changed.mean()), 2)
    (folder / "profile.json").write_text(json.dumps(result, indent=1) + "\n")
    print({k: v for k, v in result.items() if k != "section_estimates"})


if __name__ == "__main__":
    run(*map(Path, sys.argv[1:]))
