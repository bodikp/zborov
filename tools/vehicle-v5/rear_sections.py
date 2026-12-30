"""Profile and three-quarter diagnostics on the actual winter GLB at locked poses."""

import ctypes, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
import review

# Outer and inner trim boundaries from the oriented 920-wide photographs.
arch = {
    16: [(620, 341, 364), (645, 329, 349), (680, 326, 345), (715, 328, 348), (744, 344, 368)],
    19: [(645, 355, 382), (670, 342, 363), (708, 338, 358), (743, 341, 360), (775, 356, 383)],
}
# Visible boxes. Only the near reflector, then the three skid panel recesses.
boxes = {
    16: {1: [794, 356, 835, 367]},
    19: {1: [819, 371, 855, 381]},
    20: {
        1: [580, 387, 658, 397],
        2: [571, 434, 870, 485],
        3: [623, 461, 672, 473],
        4: [692, 451, 814, 472],
        5: [839, 447, 856, 458],
    },
}


def identify(name, x):
    a, b, z = x.mean(0)
    if a > 0:
        return 0
    if name == "Rear reflector" and b > 0:
        return 1
    if name == "Skid plate":
        return 2
    if name == "Outlet":
        return 3 if b > 0.25 else 5 if b < -0.25 else 4
    if name in ("Arch lip", "Door arch lip") and b > 0:
        return 6
    return 0


def compare(old, new):
    report = {}
    board = Image.new("RGB", (880, 3 * 233), "#1b2024")
    for j, d in enumerate((old, new)):
        review.draw = ctypes.CDLL(str(d / "draw.so")).draw
        geo = review.load(d / "kodiaq-finish.glb", dimensions=False, classify=identify)
        reg = np.load(d / "winter.npz")
        for k, i in enumerate([16, 20, 19]):
            M = reg[str(i)]
            assert np.array_equal(M, np.load(old / "winter.npz")[str(i)])
            buf = review.render(M, 613, geo, scale=3)
            codes = buf[:, :, 4]
            im = review.shade(buf).resize((920, 613)).convert("RGB")
            pen = ImageDraw.Draw(im)
            row = {}
            for n, target in boxes[i].items():
                y, x = np.where(codes == n)
                got = np.array([x.min(), y.min(), x.max() + 1, y.max() + 1]) / 3
                pen.rectangle(target, outline="#ffad33")
                pen.rectangle(tuple(got), outline="#57ddff")
                row[["", "reflector", "skid", "near", "centre", "far"][n]] = (
                    (got - target).round(2).tolist()
                )
            if i in arch:
                row["arch"] = []
                for x, upper, lower in arch[i]:
                    ys = np.where(codes[:, 3 * x + 1] == 6)[0]
                    if not len(ys):
                        raise ValueError((i, x))
                    pair = np.array([ys.min(), ys.max() + 1]) / 3
                    row["arch"].append((pair - [upper, lower]).round(2).tolist())
                    for y, v in zip((upper, lower), pair):
                        pen.line((x, y, x, v), "white")
                        pen.ellipse((x - 3, y - 3, x + 3, y + 3), outline="#ffad33", width=2)
                        pen.ellipse((x - 1, v - 1, x + 1, v + 1), fill="#57ddff")
            title = ["Earlier", "Revised"][j]
            report.setdefault(i, {})[title] = row
            board.paste(im.crop((475, 286, 915, 496)), (440 * j, 233 * k + 23))
            ImageDraw.Draw(board).text((440 * j + 6, 233 * k + 2), f"{title}    {i}", font_size=16)
            print(i, title, row)
    # Look up at the skid panel and along the opposite corner.
    g = geo
    out = Image.new("L", (920, 660))
    for i, (yaw, elev) in enumerate([(90, -4), (57, 2)]):
        a = np.radians(yaw)
        P = review.camera(
            [
                -2.23 - 3.4 * np.sin(a),
                0.51 + 3.4 * np.tan(np.radians(elev)),
                3.4 * np.cos(a),
                yaw,
                -elev,
                15,
                0,
                0,
            ],
            330,
            False,
        )
        out.paste(review.shade(review.render(P, 330, g, 2)).resize((920, 330)), (0, 330 * i))
    out.save(new / "low.png")
    board.save(new / "rear-sections.png")
    (new / "rear-sections.json").write_text(json.dumps(report, indent=1) + "\n")


if __name__ == "__main__":
    compare(*map(Path, sys.argv[1:]))
