"""Compare registered diagnostic renders without bundling source photographs."""

from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont
import json
import numpy as np


def compare(base, current, key):
    frames = [json.loads((root / f"{key}.json").read_text()) for root in (base, current)]
    if len(frames[0]) != len(frames[1]):
        raise ValueError("Different camera counts")
    scores = [json.loads((root / f"{key}-errors.json").read_text()) for root in (base, current)]
    for a, b in zip(*frames):
        if not np.allclose(a["P"], b["P"], rtol=0, atol=1e-6) or a["marks"] != b["marks"]:
            raise ValueError("Camera or observations changed")
    H = sum(r["h"] + 54 for r in frames[0])
    board = Image.new("RGB", (1848, H), "#161a20")
    draw = ImageDraw.Draw(board)
    font = ImageFont.truetype("DejaVuSans.ttf", 26)
    y = 0
    for i, view in enumerate(frames[0]):
        for j, root in enumerate((base, current)):
            title = ["Earlier", "Revised"][j]
            mean = np.mean(scores[j][i])
            draw.text(
                (928 * j + 18, y + 10),
                f"{title}    /    {key.title()} {i+1}    /    {mean:.2f} px",
                fill="#eef4fa",
                font=font,
            )
            board.paste(Image.open(root / f"{key}-{i}.png"), (928 * j, y + 54))
        y += view["h"] + 54
    board.save(current / f"{key}-progress.jpg", quality=94)


if __name__ == "__main__":
    compare(Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3])
