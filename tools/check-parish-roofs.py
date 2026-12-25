"""Recheck two 2026 roofs against the local MP-167 sheet. Never write release data."""

import argparse
import base64
import hashlib
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image
from pyproj import Transformer
import shapely as sh

WORLD = Path(__file__).resolve().parents[1] / "packages" / "world"
RELEASE = WORLD / "geo" / "release"
SHEET = "BARDEJOV_2-3"
# Minimum height in the scene datum. Excludes churchyard metalwork and paving.
ROOFS = {"51103422": -142, "51103425": -143}


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def projection(record, minimum):
    """Mirror the survey's polygon projection and four-decimal grid precision."""
    faces = []
    for material, _, high, ring in record["faces"]:
        if high < minimum or material not in ("metal", "tile", "slate", "ceramic"):
            continue
        face = sh.Polygon(ring).convex_hull
        if face.area > .008:
            faces.append(face)
    roof = sh.union_all(faces).buffer(.012).buffer(-.012).simplify(.012)
    outer = max((p for p in sh.get_parts(roof) if p.geom_type == "Polygon"), key=lambda p: p.area)
    coords = sh.orient_polygons(outer, exterior_cw=True).exterior.coords
    return np.round(np.asarray(coords)[:-1], 4)


def mosaic(folder):
    step, a, b, dy, east, north = map(float, (folder / (SHEET + ".tfw")).read_text().split())
    if (step, a, b, dy) != (.15, 0, 0, -.15):
        raise ValueError("Expected the original 15 cm north-up world file")
    x, y = Transformer.from_crs(5514, 8353, always_xy=True).transform(east, north)
    origin = np.array([x + 255840, -1167770 - y])
    # World files locate the centre of the first pixel. Preserve the source grid.
    x0, y0 = np.floor(([64, -349] - origin) / step).astype(int)
    path = folder / (SHEET + ".tif")
    if digest(path) != "04021422f7c1c781e472262dceda0f64e699b96834ecd5cdb0d37b0a91d6c3d0":
        raise ValueError("Expected the original MP-167 RGB sheet")
    Image.MAX_IMAGE_PIXELS = 230_000_000
    with Image.open(path) as image:
        crop = np.asarray(image.crop((x0, y0, x0 + 415, y0 + 334)))
    return crop, origin + step * np.array([x0, y0]), step


def scan(ring, phase, tile):
    """Sample cross-sections normal to eaves at two offsets along each segment."""
    rgb, offset, step = tile
    delta = np.roll(ring, -1, axis=0) - ring
    length = np.linalg.norm(delta, axis=1)
    use = length > .08
    length, start, delta = length[use], ring[use], delta[use]
    count = np.ceil(length / .48).astype(int)
    index = np.repeat(np.arange(len(length)), count)
    t = (np.arange(len(index)) - np.repeat(np.cumsum(count) - count, count) + phase) / count[index]
    points = start[index] + t[:, None] * delta[index]
    normal = delta[index, ::-1] * [-1, 1] / length[index, None]
    distances = np.arange(-12, 13) * step
    where = points[:, None, :] + normal[:, None, :] * distances[None, :, None]
    x, y = np.rint((where - offset) / step).astype(int).transpose(2, 0, 1)
    if x.min() < 0 or y.min() < 0 or x.max() >= rgb.shape[1] or y.max() >= rgb.shape[0]:
        raise ValueError("Projected roof lies outside the parish crop")
    samples = rgb[y, x].astype(np.float32)
    contrast = np.linalg.norm(samples[:, 4:] - samples[:, :-4], axis=-1)
    r, g, b = samples[:, 2:-2].transpose(2, 0, 1)
    green = (g > 1.07 * r + 3) & (g > 1.04 * b)
    distances = distances[2:-2]
    score = contrast * np.exp(-.5 * (distances / 1.02) ** 2) * (1 - .73 * green)
    good = score.max(axis=1) > 47
    shift = np.abs(distances[score.argmax(axis=1)])
    flags = np.where(~good, 0, np.where(shift <= .61, 2, 1)).astype(np.uint8)
    level = np.mean(flags == 2)
    metrics = [2 if level >= .65 else 1 if level >= .4 else 0, len(flags),
               round(float(level), 3), round(float(np.median(shift[good])), 3)]
    # The primary audit stores four two-bit results per byte.
    encoded = np.pad(flags, (0, -len(flags) % 4)).reshape(-1, 4) @ np.array([1, 4, 16, 64], np.uint8)
    counts = [int(sum(flags == 2)), int(sum(flags == 0)), int(sum(green[:, 8:13].mean(axis=1) > .5))]
    return metrics, base64.b64encode(encoded.tobytes()).decode(), counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="Folder containing BARDEJOV_2-3.tif and .tfw")
    tile = mosaic(parser.parse_args().folder)
    audit = json.loads((RELEASE / "audit.json").read_text())
    review = json.loads((RELEASE / "review.json").read_text())
    if review["audit"] != digest(RELEASE / "audit.json"):
        raise ValueError("Review is from a different audit")
    with TemporaryDirectory() as out:
        subprocess.run(["node", "geo/project.mjs", out], cwd=WORLD, check=True)
        path = Path(out) / "emitted.json"
        current = digest(path) == audit["files"]["emitted.json"]
        poses = json.loads(path.read_text())["poses"]
    for key, minimum in ROOFS.items():
        previous = audit["buildings"][key]
        ring = projection(poses[key], minimum)
        metrics, signal, counts = scan(ring, .27, tile)
        repeat = scan(ring, .915, tile)[2]
        print(f"{key} matched {counts[0]}/{metrics[1]}, repeat {repeat[0]}/{metrics[1]}")
        current &= (previous["p"] == ring.tolist() and previous["v"] == metrics
                    and previous["signal"] == signal and review["features"]["b" + key][:3] == repeat)
    if not current:
        raise SystemExit("Geometry or image checks differ from the recorded release")


if __name__ == "__main__":
    main()
