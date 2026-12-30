"""Separate projected component placement and extent errors on locked views."""

from pathlib import Path
import sys, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import regions, compare


def metrics(row):
    d = np.array(row["edge_delta"])
    return dict(
        centre=((d[:2] + d[2:]) / 2).round(2).tolist(),
        size=(d[2:] - d[:2]).round(2).tolist(),
        mae=round(float(abs(d).mean()), 3),
        worst=float(abs(d).max()),
    )


def run(base, current, key):
    # Reproject both exports with the same manual boxes, even if the
    # previous checkpoint predates some measurements.
    compare.compare(base, current, key)
    spec = dict(
        kodiaq=regions.regions, golf=regions.golf, octavia=regions.liftback, fabia=regions.fabia
    )[key]
    old, new = [regions.check(path, key, spec, save=False) for path in (base, current)]
    out = {}
    n = sum(map(len, spec.values()))
    board = Image.new("RGB", (844, 84 + len(spec) * 54 + n * 36), "#181e25")
    pen = ImageDraw.Draw(board)
    font = ImageFont.truetype("DejaVuSans.ttf", 20)
    strong = ImageFont.truetype("DejaVuSans-Bold.ttf", 21)

    def label(x, y, s, style=font, color="#e6edf3"):
        pen.text((x, y), s, font=style, fill=color)

    label(20, 12, key.title() + "    /    Worst edge error in pixels at 920 wide", strong)
    label(20, 48, "Part")
    label(335, 48, "Earlier")
    label(435, 48, "Revised")
    label(562, 48, "5 px limit")
    y = 82
    bound = max(
        10, max(v["worst_px"] for a in (old, new) for view in a.values() for v in view.values())
    )
    for i in spec:
        k = i
        out[k] = {}
        label(20, y + 8, "View " + str(k) + ("     Fit" if i <= 2 else "     Check"), strong, "#99cfff")
        y += 54
        for part in new[k]:
            a, b = (metrics(v[k][part]) for v in (old, new))
            out[k][part] = dict(earlier=a, revised=b)
            label(20, y, part)
            label(341, y, f"{a['worst']:.1f}")
            tint = "#75deba" if b["worst"] < 5 else "#ffb966"
            label(451, y, f"{b['worst']:.1f}", strong, tint)
            for d, offset, color in [(a, 5, "#778798"), (b, 15, tint)]:
                pen.rectangle(
                    (565, y + offset, 565 + 245 * d["worst"] / bound, y + offset + 5), fill=color
                )
            x = 565 + 245 * 5 / bound
            pen.line((x, y, x, y + 26), fill="white", width=2)
            y += 36
    board.save(current / (key + "-edges.png"))
    (current / (key + "-edges.json")).write_text(json.dumps(out, indent=2) + "\n")
    for v, parts in out.items():
        print(
            v,
            [
                round(float(np.mean([part[m]["mae"] for part in parts.values()])), 2)
                for m in ("earlier", "revised")
            ],
        )


if __name__ == "__main__":
    run(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3])
