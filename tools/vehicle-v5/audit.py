"""Collect failures explicitly and visually check combined access poses."""

import sys, json, ctypes
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import review
import regions
from fit import camera
from specs import cars


def check(folder):
    review.draw = ctypes.CDLL(str(folder / "draw.so")).draw
    access = Image.new("L", (1104, 4 * 371), 29)
    summary = {}
    for i, (name, c) in enumerate(cars.items()):

        def get(s):
            return json.loads((folder / (name + s + ".json")).read_text())

        scores = get("-errors")
        dims = np.array(get("-finish.dimensions"))
        target = np.array([c.L, c.W, c.H])
        motion = get("-finish.motion")
        combined = get("-finish.combined")
        assert len(combined) == 22
        simultaneous = {t: sum(v.values()) for t, v in combined.items() if v}
        assert set(motion) == {"Front doors", "Rear doors", "Bonnet", "Hatch"}
        hits = {
            k: sum(sum(step.values()) for step in steps.values()) for k, steps in motion.items()
        }
        gaps = get("-gap")[name]
        gap = min(p["radialGapMm"] for p in gaps)
        errors = [round(float(np.mean(row)), 2) for row in scores]
        path = folder / ("regions.json" if name == "kodiaq" else f"{name}-regions.json")
        boxes = (
            json.loads(path.read_text())
            if path.exists()
            and path.stat().st_mtime_ns >= (folder / (name + "-finish.glb")).stat().st_mtime_ns
            else {}
        )
        worst = [
            max((b["worst_px"] for b in boxes.get(str(j + 1), {}).values()), default=None)
            for j in range(len(scores))
        ]
        expected = dict(
            fabia=regions.fabia, golf=regions.golf, octavia=regions.liftback, kodiaq=regions.regions
        )[name]
        complete = all(
            set(boxes.get(str(frame), {})) == {obs[0] for obs in observations}
            for frame, observations in expected.items()
        )
        box_pass = complete and all(value is not None and value < 5 for value in worst)
        summary[name] = dict(
            worst_box_edge_px=worst,
            sampled_boxes_pass=box_pass,
            size_mm=np.round(dims * 1000, 1).tolist(),
            target_mm=np.round(target * 1000, 1).tolist(),
            percent_error=np.round((dims / target - 1) * 100, 3).tolist(),
            clearance_mm=gap,
            contacts=hits,
            train=errors[:2],
            checks=errors[2:],
            max_landmark=[max(row) for row in scores],
            dimensions_pass=bool(np.all(np.abs(dims / target - 1) <= 0.005)),
            combined_contacts=simultaneous,
            motion_sample_pass=gap > 0 and not any(hits.values()) and not simultaneous,
            photo_pass=box_pass
            and max(errors[:2]) < 3
            and max(errors[2:]) < 5
            and max(map(max, scores)) < 5,
        )
        geo = review.load(folder / (name + "-open.glb"), opened=True)
        ImageDraw.Draw(access).text(
            (12, 371 * i + 7), name.upper(), font=ImageFont.truetype("DejaVuSans.ttf", 18), fill=221
        )
        for j, yaw in enumerate([-131, 52]):
            a = np.radians(yaw)
            r = c.L * 2.06
            pose = [-r * np.sin(a), 1.06 + r * 0.38, r * np.cos(a), yaw, -20.8, 21, 0, 0]
            P = camera(pose, 560, False)
            buf = review.render(P, 560, geo)
            tile = review.shade(buf, "parts").resize((552, 336), Image.Resampling.LANCZOS)
            access.paste(tile, (552 * j, 371 * i + 35))
    access.save(folder / "access.jpg", quality=94)
    (folder / "scorecard.json").write_text(json.dumps(summary, indent=2) + "\n")
    for key, row in summary.items():
        print(key, row)


if __name__ == "__main__":
    check(Path(sys.argv[1]).resolve())
