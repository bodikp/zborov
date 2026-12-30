"""Compare exported Fabia wheels at identical cameras. Keep source photos local."""

from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import json, ctypes, sys
import review


def compare(old, pressed, alloy):
    frames = [(1, 490, 471), (4, 508, 495), (2, 510, 482), (3, 546, 510)]
    photos = all((old / f"fabia{i}.jpg").exists() for i, _, _ in frames)
    shift = 300 if photos else 0
    out = Image.new("RGB", (600 + shift, 4 * 360 + 36), "#161719")
    draw = ImageDraw.Draw(out)
    font = ImageFont.truetype("DejaVuSans.ttf", 19)
    for col, title in enumerate(
        ["Photo", "Previous", "Revised"] if photos else ["Previous", "Revised"]
    ):
        draw.text((col * 300 + 150, 18), title, font=font, anchor="mm")
    cameras = json.loads((old / "fabia.json").read_text())
    for j, d in enumerate((old, pressed, alloy)):
        review.draw = ctypes.CDLL(str(d / "draw.so")).draw
        g = review.load(d / "fabia-finish.glb", dimensions=False)
        current = json.loads((d / "fabia.json").read_text())
        for row, (i, x, y) in enumerate(frames):
            if j != 0 and (row < 2) != (j == 1):
                continue
            P = np.array(cameras[i - 1]["P"])
            np.testing.assert_array_equal(P, current[i - 1]["P"])
            if i == 2:
                P[:, 1] *= -1
            x0 = x - 75
            y0 = y - 90
            M = np.array([[2, 0, -x0 * 2], [0, 2, -y0 * 2], [0, 0, 1]]) @ P
            pic = review.shade(review.render(M, 360, g, scale=1), "parts").crop((0, 0, 300, 360))
            top = 36 + 360 * row
            out.paste(pic, (shift + (0 if j == 0 else 300), top))
            if j == 0 and photos:
                with Image.open(old / f"fabia{i}.jpg") as src:
                    out.paste(src.crop((x0, y0, x0 + 150, y0 + 180)).resize((300, 360)), (0, top))
    out.crop((shift, 0, out.width, out.height)).save(alloy / "fabia-wheels.jpg", quality=95)
    if photos:
        out.save(alloy / "fabia-wheel-photos.jpg", quality=95)


if __name__ == "__main__":
    compare(*map(Path, sys.argv[1:]))
