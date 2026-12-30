"""Fixed-camera window and mirror inspection for successive winter exports."""

import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


def sheet(old, new, sources=False):
    a, b = [json.loads((p / "winter-errors.json").read_text()) for p in (old, new)]
    n = 3 if sources else 2
    image = Image.new("RGB", (500 * n, 6 * 183), "#161b22")
    draw = ImageDraw.Draw(image)
    font = ImageFont.truetype("DejaVuSans.ttf", 18)
    for row, key in enumerate(("11", "16", "17", "20", "18", "19")):
        if a[key]["matrix"] != b[key]["matrix"]:
            raise ValueError("Different cameras")
        cx, cy = {
            "11": (695, 184),
            "16": (525, 260),
            "17": (645, 248),
            "20": (350, 230),
            "18": (665, 213),
            "19": (546, 270),
        }[key]
        left = min(920 - 490, cx - 245)
        top = cy - 72
        if sources:
            ref = Image.open(new / f"photo-{key}.jpg")
            image.paste(ref.crop((left, top, left + 490, top + 144)), (5, 183 * row + 33))
            draw.text((10, 5 + 183 * row), f"Photo {key}", font=font)
        for j, (root, data, name) in enumerate(((old, a, "Earlier"), (new, b, "Revised"))):
            offset = (n - 2 + j) * 500
            render = Image.open(root / f"winter-{key}.jpg")
            x, y = 928 + left, 49 + top
            image.paste(render.crop((x, y, x + 490, y + 144)), (offset + 5, 183 * row + 33))
            miss = data[key]["Revised"]["parts"]["Mirror shell"]["worst_px"]
            draw.text(
                (offset + 10, 5 + 183 * row),
                f"{name}   /   {key}   /   mirror worst edge   {miss:.2f} px",
                font=font,
            )
    image.save(new / ("details-photo.png" if sources else "details.png"))


if __name__ == "__main__":
    sheet(Path(sys.argv[1]), Path(sys.argv[2]), "--photos" in sys.argv)
