import json, sys, ctypes
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
from specs import cars
from fit import project, camera


def load(path, opened=False, parts=None, *, dimensions=True, classify=None):
    b = path.read_bytes()
    off = 20 + int.from_bytes(b[12:16], "little")
    data = json.loads(b[20:off])

    def get(j):
        d = data["accessors"][j]
        v = data["bufferViews"][d["bufferView"]]
        n = 3 if d["type"] == "VEC3" else 1
        assert "byteStride" not in v
        return np.frombuffer(
            b,
            dtype={5126: "f", 5123: "H", 5125: "I"}[d["componentType"]],
            offset=off + 8 + v.get("byteOffset", 0) + d.get("byteOffset", 0),
            count=n * d["count"],
        ).reshape(-1, n)

    vs = []
    fs = []
    k = 0
    bounds = []
    for node in data["nodes"]:
        if "mesh" not in node:
            continue
        assert not {"translation", "rotation", "scale"}.intersection(node)
        assert opened or "matrix" not in node
        for p in data["meshes"][node["mesh"]]["primitives"]:
            X, N = [
                get(p["attributes"][i])[:, [0, 2, 1]] * [1, -1, 1] for i in ["POSITION", "NORMAL"]
            ]
            if "matrix" in node:
                m = np.array(node["matrix"]).reshape(4, 4).T
                B = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]])
                R = B @ m[:3, :3] @ B.T
                X = X @ R.T + B @ m[:3, 3]
                N = N @ R.T
            if not any(
                s in node["name"].lower()
                for s in ("mirror", "aerial", "repeater", "handle", "bracket")
            ):
                bounds.extend([X.min(0), X.max(0)])
            if parts is not None:
                parts.setdefault(node["name"].split(".")[0], []).append(X)
            mat = data["materials"][p["material"]]["name"]
            code = {
                "safety glass": 1,
                "seals": 2,
                "tyres": 3,
                "duct": 4,
                "steel": 5,
                "stop light": 6,
                "headlamp lens": 7,
            }.get(mat, 0)
            if classify is not None:
                code = classify(node["name"].split(".")[0], X)
            fs.append(get(p["indices"]).astype("i") + k)
            vs.append(np.c_[X, N, np.full(len(X), code)])
            k += len(X)
    if not opened and dimensions:
        size = np.ptp(bounds, axis=0)
        print(path.stem, "body envelope", size.round(4))
        path.with_suffix(".dimensions.json").write_text(json.dumps(size.tolist()))
    return np.vstack(vs), np.ascontiguousarray(np.vstack(fs), "i")


def render(P, h, geo, scale=1):
    v, f = geo
    t = v[:, :3] @ P[:, :3].T + P[:, 3]
    t[:, :2] *= scale / t[:, 2:]
    points = np.ascontiguousarray(np.c_[t, v[:, 3:]], "f")
    out = np.zeros((round(h * scale), round(920 * scale), 5), "f")
    assert (
        f.size % 3 == 0
        and f.min() >= 0
        and f.max() < len(points)
        and np.isfinite(points).all()
        and (t[:, 2] > 0).all()
    )
    draw(
        out.shape[1], len(out), f.size, *[ctypes.c_void_p(a.ctypes.data) for a in (f, points, out)]
    )
    forward = P[2, :3]
    out[:, :, :3] *= np.where((out[:, :, :3] @ forward) > 0, -1, 1)[:, :, None]
    return out


def shade(buf, mode="clay"):
    x, y, z, d, m = buf.transpose(2, 0, 1)
    ok = d > 0
    c = 158 + 69 * z + 27 * x - 11 * y
    for size, power in [(1, 52), (5, 64)]:
        avg = gaussian_filter(d, size) / np.maximum(gaussian_filter(ok.astype("f"), size), 0.0001)
        c -= np.clip((d - avg) * 2100 / size, -12, power)
    if mode == "parts":
        c *= np.choose(m.astype(int), [1, 0.48, 0.36, 0.4, 0.22, 0.53, 0.63, 0.84])
    if mode == "stripe":
        c = 135 + 100 * np.tanh(4 * np.sin(26 * (z + 0.22 * x + 0.11 * y)))
    return Image.fromarray(np.where(ok, np.clip(c, 16, 250), 31).astype("uint8"))


def run(name, folder):
    geo = load(folder / (name + "-finish.glb"))
    views = json.loads((folder / (name + ".json")).read_text())
    outputs = []
    scores = []
    if name == "fabia":
        d = np.load(folder / "revision.npz")
    else:
        pts = np.load(folder / (name + "-points.npy"))
    for i, row in enumerate(views):
        P = np.array(row["P"], dtype=float)
        if name == "fabia":
            marks = np.vstack([d["side"], d["front" if row["s"] == 1 else "rear"]])
        else:
            j = 2 if row["s"] == 1 else 7
            marks = pts[j : j + 5]
            if len(row["marks"]) == 7:
                marks = np.vstack([pts[:2], marks])
        pix = project(P, marks)
        err = np.linalg.norm(pix - row["marks"], axis=1)
        scores.append(err.round(2).tolist())
        print(i + 1, round(err.mean(), 2), err.round(1))
        actual = P.copy()
        if (name == "fabia" and i in (1, 5) and (folder / "dealer.json").exists()) or (
            name == "golf" and row["s"] < 0
        ):
            actual[:, 1] *= -1
        buf = render(actual, row["h"], geo)
        im = shade(buf, "parts")
        im.save(folder / f"{name}-{i}.png")
        # Report the native screen distance. Never magnify vector lengths.
        overlay = im.convert("RGB")
        ink = ImageDraw.Draw(overlay)
        for (u, v), (x, y) in zip(row["marks"], pix):
            ink.line((x, y, u, v), fill="#ffb43e", width=3)
            ink.ellipse((u - 7, v - 7, u + 7, v + 7), outline="#ffb43e", width=3)
            ink.ellipse((x - 4, y - 4, x + 4, y + 4), fill="#39daff")
        overlay.save(folder / f"{name}-{i}-vectors.png")
        source = folder / f"{name}{i+1}.jpg"
        if source.exists():
            ref = Image.open(source).convert("RGB")
            pair = Image.new("RGB", (1840, row["h"]))
            pair.paste(ref)
            pair.paste(im, (920, 0))
            outputs.append(pair)
    (folder / (name + "-errors.json")).write_text(json.dumps(scores))
    if outputs:
        sheet = Image.new("RGB", (1840, sum(o.height for o in outputs)))
        y = 0
        for o in outputs:
            sheet.paste(o, (0, y))
            y += o.height
        sheet.resize((920, y // 2), Image.Resampling.LANCZOS).save(
            folder / (name + "-compare.jpg"), quality=94
        )
    import os

    if os.getenv("QUICK"):
        return
    for mode in ("clay", "stripe"):
        sheet = Image.new("L", (1380, 4 * 288), 31)
        for i in range(12):
            yaw = 30 * i
            a = np.radians(yaw)
            r = cars[name].L * 1.86
            b = [8, 14, 4, 10, 22, 7, 9, 28, 6, 22, 5, 32][i]
            pose = [
                -r * np.sin(a),
                0.76 + r * np.tan(np.radians(b)),
                r * np.cos(a),
                yaw,
                -b,
                21.4,
                0,
                0,
            ]
            P = camera(pose, 576, False)
            tile = shade(render(P, 576, geo, 0.5), mode).resize(
                (460, 288), Image.Resampling.LANCZOS
            )
            sheet.paste(tile, (460 * (i % 3), 288 * (i // 3)))
        sheet.save(folder / f"{name}-{mode}.jpg", quality=94)


if __name__ == "__main__":
    folder = Path(sys.argv[1]).resolve()
    draw = ctypes.CDLL(str(folder / "draw.so")).draw
    for name in sys.argv[2:]:
        run(name, folder)
