"""Inspect a lamp assembly with just the outer lens removed, in a locked camera."""

import json, sys, ctypes
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import review


def sheet(folder, old=None):
    review.draw = ctypes.CDLL(str(folder / "draw.so")).draw
    groups = []
    for root in ([old, folder] if old else [folder]):
        view = json.loads((root / "fabia.json").read_text())[0]
        P = np.array(view["P"])
        if groups and not np.allclose(P, original, atol=1e-7, rtol=0):
            raise ValueError("Different cameras")
        original = P
        v, f = review.load(root / "fabia-finish.glb")
        lens = v[f[:, 0], 6] == 7
        assert lens.any()

        def crop(faces):
            img = review.shade(review.render(P, view["h"], (v, faces), scale=2), "parts")
            return img.crop((0, 518, 842, 912))

        groups.append([crop(f), crop(f[~lens].copy())])
    result = Image.new("RGB", (842 * len(groups) + 12 * (len(groups) - 1), 896), "#161a20")
    ink = ImageDraw.Draw(result)
    for i, group in enumerate(groups):
        for j, im in enumerate(group):
            x = i * 854
            y = j * 448
            prefix = ("Earlier" if i == 0 else "Revised") + "   /   " if old else ""
            ink.text(
                (x + 18, y + 11),
                prefix + ["Closed cover", "Cover removed"][j],
                font=ImageFont.truetype("DejaVuSans.ttf", 24),
                fill="#eef4fa",
            )
            result.paste(im, (x, y + 51))
    result.save(folder / "fabia-optics.png")


if __name__ == "__main__":
    sheet(*map(Path, sys.argv[1:]))
