"""Compare fixed poses and badge/hub registrations on the exact export."""

import ctypes, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import review


def draw(out, roots):
    board = Image.new("RGB", (960, 4 * 253), "#171d21")
    font = ImageFont.truetype("DejaVuSans.ttf", 17)
    pen = ImageDraw.Draw(board)
    for j, ((name, i, box), d) in enumerate(
        zip(
            [
                ("fabia", 6, (107, 181)),
                ("golf", 3, (40, 118)),
                ("octavia", 3, (0, 325)),
                ("kodiaq", 4, (433, 183)),
            ],
            roots,
            strict=True,
        )
    ):
        view = json.loads((d / f"{name}.json").read_text())[i - 1]
        report = json.loads((out / f"{name}.json").read_text())[i - 1]
        assert not report["fit"]
        review.draw = ctypes.CDLL(str(d / "draw.so")).draw
        geo = review.load(d / f"{name}-finish.glb", dimensions=False)
        for k, (method, title) in enumerate((("original", "Original"), ("pins", "Adjusted"))):
            row = report[method]
            P = np.array(row["matrix"])
            if name in ("fabia", "golf"):
                P[:, 1] *= -1
            tile = review.shade(review.render(P, view["h"], geo, 1), "parts").convert("RGB")
            marks = ImageDraw.Draw(tile)
            for (x, y), (dx, dy) in zip(view["marks"], row["delta"], strict=True):
                u, v = x + dx, y + dy
                marks.line((x, y, u, v), fill="white", width=1)
                marks.ellipse((x - 5, y - 5, x + 5, y + 5), outline="#ffac31", width=2)
                marks.ellipse((u - 2, v - 2, u + 2, v + 2), fill="#39e3ff")
            x, y = box
            board.paste(tile.crop((x, y, x + 476, y + 218)), (2 + 480 * k, 31 + j * 253))
            pen.text(
                (9 + 480 * k, 5 + j * 253),
                f"{name.title()} {i}    {title}    {row['mean']:.2f} px",
                font=font,
            )
    board.save(out / "registration.png")


if __name__ == "__main__":
    folder, *sources = map(Path, sys.argv[1:])
    draw(folder, sources)
