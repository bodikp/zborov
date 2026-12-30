"""Occlusion-aware section checks at fixed columns on the winter Scout."""

import ctypes, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
import review

# Oriented camera pixels at width 920. Omit upper observations behind the plate.
# Frame 18 is a diagnostic check, excluded from surface construction.
sections = {
    11: [
        (105, 386, 425),
        (145, 394, 438),
        (175, 397, 443),
        (225, None, 446),
        (265, None, 448),
        (305, None, 449),
        (345, 403, 448),
        (385, 397, 446),
        (425, 396, 442),
        (465, 395, 437),
        (485, 395, 436),
    ],
    17: [
        (105, 421, 449),
        (145, None, 460),
        (185, None, 465),
        (225, 432, 467),
        (265, 431, 466),
        (305, 428, 462),
        (325, 426, 460),
        (345, 424, 458),
    ],
    18: [
        (105, 389, 413),
        (145, None, 429),
        (185, None, 436),
        (225, 401, 440),
        (265, 400, 438),
        (305, 397, 434),
        (325, 396, 431),
        (345, 395, 429),
    ],
}


def run(roots):
    board = Image.new("RGB", (920, 3 * 156), "#14171b")
    out = {}
    for j, root in enumerate(roots):
        review.draw = ctypes.CDLL(str(root / "draw.so")).draw
        geo = review.load(
            root / "kodiaq-finish.glb",
            dimensions=False,
            classify=lambda n, x: int(
                n in ("Intake", "Intake cells", "Intake slat", "Park sensor")
            ),
        )
        reg = np.load(root / "winter.npz")
        for k, (i, points) in enumerate(sections.items()):
            if not np.array_equal(reg[str(i)], np.load(roots[0] / "winter.npz")[str(i)]):
                raise ValueError("Camera changed")
            mask = review.render(reg[str(i)], 613, geo, scale=3)[:, :, 4] == 1
            x0 = 65
            y0 = 350
            crop = mask[3 * y0 : 3 * (y0 + 130), 3 * x0 : 3 * (x0 + 450)]
            im = (
                Image.fromarray(np.where(crop, 117, 37).astype("uint8"))
                .resize((450, 130))
                .convert("RGB")
            )
            draw = ImageDraw.Draw(im)
            residual = []
            samples = []
            for x, top, bottom in points:
                rows = np.flatnonzero(mask[:, 3 * x + 1])
                pred = [rows.min() / 3, (rows.max() + 1) / 3]
                signed = []
                for ref, v in zip((top, bottom), pred):
                    if ref is None:
                        signed.append(None)
                        continue
                    signed.append(round(float(v - ref), 2))
                    residual.append(abs(v - ref))
                    draw.line((x - x0, ref - y0, x - x0, v - y0), fill="white")
                    for y, c, r in [(ref, "#ffb13f", 3), (v, "#63eaff", 2)]:
                        draw.ellipse(
                            (x - x0 - r, y - y0 - r, x - x0 + r, y - y0 + r), outline=c, width=2
                        )
                samples.append([x, *signed])
            label = ["Earlier", "Revised"][j]
            mean = round(float(np.mean(residual)), 2)
            worst = round(float(max(residual)), 2)
            out.setdefault(i, {})[label] = dict(mae_px=mean, max_px=worst, x_top_bottom_px=samples)
            board.paste(im, (j * 460, k * 156 + 25))
            ImageDraw.Draw(board).text(
                (j * 460 + 8, k * 156 + 2),
                f"{label}    {i}    |    mean {mean} px    |    worst {worst} px",
                font_size=16,
            )
            print(i, label, mean, worst, samples)
    board.save(roots[1] / "intake.png")
    (roots[1] / "intake.json").write_text(json.dumps(out, indent=1) + "\n")


if __name__ == "__main__":
    run([Path(p) for p in sys.argv[1:]])
