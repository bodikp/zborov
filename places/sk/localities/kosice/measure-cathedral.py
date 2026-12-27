"""Read matching 1 m EPSG:8353/Bpv DMR and DMP windows. No resampling."""
import argparse
import json
from pathlib import Path
import subprocess
from hashlib import sha256
import numpy as np
from osgeo import gdal, osr

gdal.UseExceptions()
gdal.SetConfigOption("GTIFF_SRS_SOURCE", "EPSG")
SQUARE = -262882, -1239490, 217, 216
STREET = -262935, -1239585, 106, 80


def read(path, window):
    east, north, width, height = window
    src = gdal.Open(path)
    crs = src.GetSpatialRef()
    if crs is None or crs.GetAuthorityCode("PROJCS") != "8353":
        raise ValueError("Expected EPSG:8353")
    e, dx, a, n, b, dy = src.GetGeoTransform()
    if not np.allclose([dx, a, b, dy], [1, 0, 0, -1], atol=1e-6, rtol=0):
        raise ValueError("Expected unrotated 1 m grid")
    u, v = east - e, n - north
    if max(abs(u-round(u)), abs(v-round(v))) > .001:
        raise ValueError("Grid phase differs from survey")
    band = src.GetRasterBand(1)
    data = band.ReadAsArray(round(u), round(v), width, height)
    if not np.isfinite(data).all() or np.any(data == band.GetNoDataValue()) or np.any(data <= 0):
        raise ValueError("Missing or invalid height")
    print(sha256(data.astype('<f4').tobytes()).hexdigest())
    return data


def local_frame(window):
    e, n, width, height = window
    row, column = np.indices((height, width)) + .5
    east, north = e + column, n - row
    here, grid = osr.SpatialReference(), osr.SpatialReference()
    here.ImportFromEPSG(4326)
    here.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    grid.ImportFromEPSG(8353)
    project = osr.CoordinateTransformation(here, grid)

    def at(x, z):
        return np.array(project.TransformPoint(21.2576+x/73583, 48.7202-z/111204)[:2])

    origin = at(0, 0)
    basis = np.column_stack([at(100, 0)-origin, at(0, 100)-origin])/100
    print("Origin", origin, "basis", basis)
    return np.einsum('ij,jkl->ikl', np.linalg.inv(basis), [east-origin[0], north-origin[1]])


def compare(x, z, height):
    # The extra margin also tests for high cells outside the projected model.
    m = (x >= 12) & (x < 76) & (z >= -30) & (z < 15)
    points = np.column_stack([x[m], z[m]])
    cmd = ["node", str(Path(__file__).with_name("roof-surface.mjs"))]
    hits = json.loads(subprocess.check_output(cmd, text=True, input=json.dumps(points.tolist())))
    predicted = np.array([hit["y"] if hit else np.nan for hit in hits])
    parts = np.array([hit["id"] if hit else "" for hit in hits])
    error = predicted - height[m]
    print("Projected part | cells | median bias / median absolute error / P90 absolute error (m)")
    groups = {part: parts == part for part in sorted(set(parts) - {""})}
    # Compare like with like when part IDs split into finer assemblies.
    for suffix in (".tower.sigismund", ".roof.crossing-spire"):
        groups[suffix + " (subtree)"] = np.array([suffix in name for name in parts])
    for part, cells in groups.items():
        delta = error[cells]
        if not len(delta):
            continue
        print(f"{part} | {len(delta)} | {np.median(delta):.2f} / "
              f"{np.median(abs(delta)):.2f} / {np.percentile(abs(delta),90):.2f}")
    high = height[m] >= 8
    print("DMP >= 8 m without model", (high & np.isnan(predicted)).sum(),
          "model >= 8 m with low DMP", ((predicted >= 8) & ~high).sum())
    # Fixed window. A deeper buttress can catch a different set of
    # pixels, so keep the empty cells in both sides of this comparison.
    xs, zs, heights = x[m], z[m], height[m]
    west = (xs < 16) & (zs >= -26) & (zs < -17)
    print("West tower x, z | terrain-relative survey | model (m) | top part")
    for index in np.flatnonzero(west):
        y = predicted[index]
        top = f"{y:.2f}" if np.isfinite(y) else "—"
        print(f"{xs[index]:.2f}, {zs[index]:.2f} | {heights[index]:.2f} | {top} | {parts[index]}")
    return predicted, m


def chapel(x, z, height):
    # Way 25720528. Work at the original grid centres without rotating
    # or interpolating the raster. Exclude the turret and the east hip
    # from the plane fits but retain both in the triangle comparison.
    c, s = np.cos(-.206), np.sin(-.206)
    u = c*(x-50.12) + s*(z-34.28)
    v = -s*(x-50.12) + c*(z-34.28)
    window = (abs(u-9) < 15) & (abs(v) < 10)
    points = np.column_stack([x[window], z[window]])
    cmd = ["node", str(Path(__file__).with_name("roof-surface.mjs")), "landmark.sk.kosice.ke-michael"]
    hits = json.loads(subprocess.check_output(cmd, text=True, input=json.dumps(points.tolist())))
    measured = height[window]
    model = np.array([h["y"] if h else np.nan for h in hits])
    u, v = u[window], v[window]
    for side in (-1, 1):
        mask = (u > 6) & (u < 15) & (v*side > .7) & (v*side < 4.45)
        design = np.column_stack([np.ones(mask.sum()), v[mask]*side, u[mask]-10])
        beta = np.linalg.lstsq(design, measured[mask], rcond=None)[0]
        delta = model[mask] - measured[mask]
        print("Chapel side", side, mask.sum(), "ridge, cross, along", beta.round(3),
              "median and P90 absolute error", np.percentile(abs(delta), [50, 90]).round(3))
    for part in sorted({h["id"] for h in hits if h}):
        mask = np.array([bool(h and h["id"] == part) for h in hits])
        print(part, mask.sum(), np.percentile(abs(model[mask]-measured[mask]), [50, 90]).round(2))
    print("Chapel local high cell", measured.max(), "m. Model misses", ((measured >= 8) &
          ~np.isfinite(model)).sum(), "high cells in the window including nearby crowns.")


def canopy(x, z, height, centres):
    # Survey surface near a mapped centre. A return can include neighbouring
    # crowns, walls and paving. Never assign a tree height automatically.
    for cx, cz in centres:
        radius = np.hypot(x - cx, z - cz)
        if (not np.isfinite([cx, cz]).all() or cx < x.min() or cx > x.max() or cz < z.min() or cz > z.max()
                or np.min(radius) >= 1):
            raise ValueError(f"Centre {cx}, {cz} outside survey")
        print(f"Surface near ({cx:.2f}, {cz:.2f}) | cells | P10 / median / P90 / max (m)")
        for distance in [1, 2, 3]:
            mask = radius < distance
            r, c = np.nonzero(mask)
            if r.min() == 0 or c.min() == 0 or r.max() == x.shape[0]-1 or c.max() == x.shape[1]-1:
                raise ValueError("Survey margin too small")
            samples = height[mask]
            values = " / ".join(f"{v:.2f}" for v in np.percentile(samples, [10, 50, 90, 100]))
            print(f"r < {distance} m | {len(samples)} | {values}")


def street(x, z, height):
    points = np.column_stack([x.ravel(), z.ravel()])
    cmd = ["node", str(Path(__file__).with_name("street-surface.mjs"))]
    model = json.loads(subprocess.check_output(cmd, text=True, input=json.dumps(points.tolist())))
    pred = np.array(model['heights'], dtype=float).reshape(height.shape)
    errors = []
    print("First endpoint | cells | pitch slope | eave | median absolute residual | model absolute error median / P90")
    for (a, b), (c, d) in model['lines']:
        w = np.hypot(c-a, d-b)
        u = ((x-a)*(c-a)+(z-b)*(d-b))/w
        depth = ((x-a)*(d-b)-(z-b)*(c-a))/w
        m = (u >= .75) & (u < w-.75) & (depth >= 1) & (depth < 4.5)
        if not np.isfinite(pred[m]).all():
            raise ValueError(f"Missing roof over {a}, {b}")
        fit = np.polyfit(depth[m], height[m], 1)
        residual = np.median(abs(np.polyval(fit, depth[m])-height[m]))
        delta = abs(pred[m]-height[m])
        errors.extend(delta)
        print(f"{a}, {b} | {m.sum()} | {fit[0]:.2f} | {fit[1]:.2f} | {residual:.2f} | "
              f"{np.median(delta):.2f} / {np.percentile(delta,90):.2f}")
    print(f"All strips | {len(errors)} | {np.median(errors):.2f} / {np.percentile(errors,90):.2f}")


def approaches(x, z, ground, height):
    # The apron starts outside each projection. The east axis reaches
    # the walkway behind the apse and has no door. All offsets are local.
    paths = [('West', 16-x, z+9.5), ('North', -25.4-z, x-38.6),
             ('South', z-11.9, x-38.6), ('East', x-73, z+9.5)]
    print("Approach | distance | cells | low surface | DMR all median | DMR low min / median / max | DMP low median (m)")
    for name, along, across in paths:
        for start in [2, 5, 8, 11, 14]:
            area = (np.abs(across) < 2) & (along >= start) & (along < start+3)
            # Retain gaps due to buildings and vegetation in the denominator.
            clear = area & (np.abs(height) <= .25)
            if not area.any():
                raise ValueError(f"No survey cells on the {name} approach")
            values = ground[clear]
            row = f"{name} | {start}–{start+3} | {area.sum()} | {len(values)} | {np.median(ground[area]):.2f}"
            if len(values):
                limits = ' / '.join(f'{v:.2f}' for v in np.percentile(values, [0, 50, 100]))
                print(f"{row} | {limits} | {np.median(values+height[clear]):.2f}")
            else:
                print(f"{row} | — | —")

    # MP-180 way 917207771. Stay away from the ends of the stair and
    # from its risers. Use the two mapped edges separately. Read across
    # the long, nearly straight reach, with 1 m clearance on each side.
    print("South stair x | cells clear/total above and below | DMR medians | DMR drop | DMP drop (m)")
    upper = np.interp(x, [24.01, 44.65, 52.73], [17.55, 16.77, 16.47])
    lower = np.interp(x, [24.83, 45.17, 53.74], [19.15, 18.28, 17.91])
    for left in range(26, 51, 4):
        strip = (x >= left) & (x < min(left+4, 52))
        counts, terrain, surface = [], [], []
        for distance in (upper-z, z-lower):
            mask = strip & (distance >= 1) & (distance < 3)
            low = mask & (np.abs(height) <= .25)
            if not low.any():
                raise ValueError(f"No low cells at south stair x = {left}")
            counts.append(f"{low.sum()}/{mask.sum()}")
            terrain.append(np.median(ground[low]))
            surface.append(np.median(ground[low]+height[low]))
        print(f"{left}–{min(left+4, 52)} | {' and '.join(counts)} | "
              f"{terrain[0]:.2f} / {terrain[1]:.2f} | "
              f"{terrain[0]-terrain[1]:.2f} | {surface[0]-surface[1]:.2f}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("terrain")
    parser.add_argument("surface")
    parser.add_argument("--compare", action="store_true", help="Intersect current model over the survey grid")
    parser.add_argument("--chapel", action="store_true", help="Measure the chapel masking the south aisle")
    parser.add_argument("--canopy", action="append", nargs=2, type=float, metavar=("X", "Z"),
                        help="Check survey heights near a mapped tree or sightline in local metres")
    parser.add_argument("--approaches", action="store_true", help="Read the grade of the four approach strips")
    parser.add_argument("--street", action="store_true", help="Check the separate Alžbetina window")
    args = parser.parse_args()
    if args.street and (args.compare or args.chapel or args.canopy or args.approaches):
        parser.error("--street uses its own window and cannot be combined with square measurements")
    window = STREET if args.street else SQUARE
    ground = read(args.terrain, window)
    height = read(args.surface, window) - ground
    x, z = local_frame(window)
    if args.street:
        return street(x, z, height)
    if args.approaches:
        approaches(x, z, ground, height)
    if args.canopy:
        canopy(x, z, height, args.canopy)
    if args.chapel:
        chapel(x, z, height)
    if args.compare:
        predicted, m = compare(x, z, height)
        print("Tower | inner radius (m) | cells | DMP minus DMR median and model median (m)")
        for name, cx, cz in [("Žigmund", 20, -21.8), ("Crossing", 38.7, -9.5)]:
            radius = np.hypot(x-cx, z-cz)
            for r in np.arange(0, 5, .5):
                ring = (radius >= r) & (radius < r + .5)
                if not ring.any():
                    continue
                print(f"{name} | {r} | {ring.sum()} | {np.median(height[ring]):.2f} / "
                      f"{np.nanmedian(predicted[ring[m]]):.2f}")
        # A new spout can change which part wins the vertical ray.
        # Compare the same survey cells across revisions, including every
        # neighbouring part. Fail if the roof has a hole inside the cut.
        radius = np.hypot(x[m]-38.7, z[m]+9.5)
        print("Crossing disk | cells | median bias / median absolute error / P90 (m)")
        for r in (1.5, 2, 2.5, 3):
            delta = (predicted-height[m])[radius < r]
            if not np.isfinite(delta).all():
                raise ValueError("Missing surface under crossing")
            print(f"{r:g} | {len(delta)} | {np.median(delta):.2f} / "
                  f"{np.median(abs(delta)):.2f} / {np.percentile(abs(delta),90):.2f}")
    print("Region | cells | ground median | relative P05 / median / P95 / max | peak x,z")
    for name, left, right, top, bottom in [
        ('Žigmund', 15, 25, -27, -17), ('Matthias', 16, 24, -1, 7),
        ('Crossing', 37, 41, -12, -7), ('West ridge', 25, 33, -10, -9),
        ('East ridge', 46, 59, -10, -9), ('Choir', 60, 72, -10, -9),
        ('Porch', 37, 40, 7, 11), ('North arm', 37, 40, -25, -16),
        ('Lower south', 26, 32, 7, 10), ('Lower north', 46, 51, -24, -20),
        ('West street', 9, 13, -13, -6), ('East street', 76, 80, -13, -6)
    ]:
        m = (x >= left) & (x < right) & (z >= top) & (z < bottom)
        peak = np.argmax(np.where(m, height, -np.inf))
        values = ' / '.join(f'{h:.1f}' for h in np.percentile(height[m], [5, 50, 95, 100]))
        print(f'{name} | {m.sum()} | {np.median(ground[m]):.1f} | {values} | {x.flat[peak]:.1f}, {z.flat[peak]:.1f}')
    # Fit both slopes independently, leaving out eaves and the one-metre ridge strip.
    for left, right in [(25, 33), (46, 59)]:
        for side in [-1, 1]:
            depth = side * (z + 9.5)
            m = (x >= left) & (x < right) & (depth >= 1) & (depth < 4.7)
            design = np.column_stack((np.ones(m.sum()), x[m] - (left+right)/2, depth[m]))
            beta = np.linalg.lstsq(design, height[m], rcond=None)[0]
            rms = np.mean((design @ beta - height[m])**2)**.5
            print(f'x {left}–{right} side {side:+} n={m.sum()} ridge intercept, longitudinal, outward',
                  beta.round(2), f'RMS {rms:.2f} m')


if __name__ == '__main__':
    main()
