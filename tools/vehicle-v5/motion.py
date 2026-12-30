"""Discrete intersection audit of exported GLB parts in the runtime's frame."""

import sys, json
from pathlib import Path
from collections import defaultdict, Counter
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Matrix


def audit(path):
    b = path.read_bytes()
    end = 20 + int.from_bytes(b[12:16], "little")
    data = json.loads(b[20:end])

    def get(j):
        d = data["accessors"][j]
        v = data["bufferViews"][d["bufferView"]]
        n = 3 if d["type"] == "VEC3" else 1
        assert "byteStride" not in v
        return np.frombuffer(
            b,
            dtype={5126: "f", 5123: "H", 5125: "I"}[d["componentType"]],
            offset=end + 8 + v.get("byteOffset", 0) + d.get("byteOffset", 0),
            count=n * d["count"],
        ).reshape(-1, n)

    parts = defaultdict(list)
    for node in data["nodes"]:
        if "mesh" not in node:
            continue
        assert not {"translation", "matrix", "rotation", "scale"}.intersection(node)
        key = node.get("extras", {}).get("joint", "")
        if key.startswith("wheel:"):
            key = ""
        for p in data["meshes"][node["mesh"]]["primitives"]:
            vs = get(p["attributes"]["POSITION"])
            fs = get(p["indices"]).reshape(-1, 3)
            parts[key].append((node["name"].split(".")[0], vs, fs))

    if "--apron" in sys.argv:
        surfaces = [
            (v, f) for group in parts.values() for name, v, f in group if name == "Body enamel"
        ]
        assert len(surfaces) == 1
        v, f = surfaces[0]
        vertices, ids = np.unique(v, axis=0, return_inverse=True)
        faces = ids.ravel()[f]
        tree = BVHTree.FromPolygons(vertices.tolist(), faces.tolist(), all_triangles=True)
        # GLB Y is height. Report non-neighbours if either triangle touches the trial region.
        region = np.any((vertices[faces, 0] < -1.59) & (vertices[faces, 1] < 0.72), axis=1)
        pairs = [
            (i, j)
            for i, j in tree.overlap(tree)
            if i < j and (region[i] or region[j]) and set(faces[i]).isdisjoint(faces[j])
        ]
        report = dict(region_triangles=int(region.sum()), nonadjacent_contacts=len(pairs))
        print(path, report)
        path.with_suffix(".apron.json").write_text(json.dumps(report, indent=1) + "\n")
        return
    if "--wheels" in sys.argv:
        sys.path.insert(0, str(Path(__file__).resolve().parent))
        from wheel_audit import wheels

        report = wheels(parts)
        expected = {
            "fabia": 6 if report[0]["part"] == "Pressed wheel cover" else 5,
            "golf": 15,
            "octavia": 6,
            "kodiaq": 15,
        }
        assert report[0]["through_openings_excluding_axle"] == expected[path.stem.split("-")[0]]
        path.with_suffix(".wheels.json").write_text(json.dumps(report, indent=1) + "\n")
        print(path.stem, report)
        assert all(
            not (r["bad_edges"] or r["nonadjacent_contacts"])
            and r["minimum_area_mm2"] > 0
            and r["signed_volume_m3"] > 0
            for r in report
        )
        return
    if "--rear" in sys.argv:
        # Classify shared borders separately without removing any raw contacts.
        meshes = defaultdict(list)
        for group in parts.values():
            for name, vs, fs in group:
                if name in (
                    "Skid plate",
                    "Outlet",
                    "Cargo deck",
                    "Cargo lining",
                    "Wheel wells",
                    "Liftgate",
                    "Door arch lip",
                    "Door pressing",
                ):
                    meshes[name].append(
                        (BVHTree.FromPolygons(vs.tolist(), fs.tolist(), all_triangles=True), vs, fs)
                    )
        report = {}
        for a, b in [("Outlet", "Skid plate"), ("Door arch lip", "Door pressing")] + [
            (a, b) for a in ("Cargo deck", "Cargo lining") for b in ("Wheel wells", "Liftgate")
        ]:
            assert meshes[a] and meshes[b]
            counts = [0, 0, 0, 0]
            for m, v, f in meshes[a]:
                for n, w, g in meshes[b]:
                    for i, j in m.overlap(n):
                        shared = sum(np.any(np.all(w[g[j]] == x, axis=1)) for x in v[f[i]])
                        counts[shared] += 1
            report[a + " / " + b] = counts
        path.with_suffix(".rear.json").write_text(json.dumps(report, indent=1) + "\n")
        print(path.stem, report)
        return

    if "--plates" in sys.argv:
        # Distinguish front and rear instances despite shared base names.
        lookup = {}
        bosses = []
        for group in parts.values():
            for name, vs, fs in group:
                if name == "Carrier boss":
                    bosses.append(
                        BVHTree.FromPolygons(vs.tolist(), fs.tolist(), all_triangles=True)
                    )
                if name in (
                    "Plinth",
                    "Display plate",
                    "Fixed panels",
                    "Plate recess",
                    "Liftgate",
                    "Intake",
                    "Hatch reveal",
                ):
                    if name in ("Plinth", "Display plate"):
                        name = ("front " if vs[:, 0].mean() > 0 else "rear ") + name
                    assert name not in lookup
                    lookup[name] = BVHTree.FromPolygons(
                        vs.tolist(), fs.tolist(), all_triangles=True
                    )
        report = {}
        for end in ("front ", "rear "):
            display = lookup[end + "Display plate"]
            mount = lookup[end + "Plinth"]
            shell = [
                lookup[n]
                for n in ("Fixed panels", "Plate recess", "Liftgate", "Intake", "Hatch reveal")
                if n in lookup
            ]
            assert shell
            report[end.strip()] = {
                "plate_body": sum(len(display.overlap(s)) for s in shell),
                "mount_body": sum(len(mount.overlap(s)) for s in shell),
                "plate_mount": len(display.overlap(mount)),
            }
        if bosses:
            report["front"]["boss_pairs"] = [
                dict(
                    body=len(b.overlap(lookup["Fixed panels"])),
                    plinth=len(b.overlap(lookup["front Plinth"])),
                )
                for b in bosses
            ]
        path.with_suffix(".plates.json").write_text(json.dumps(report, indent=2) + "\n")
        print(path.parent, report)
        return

    if "--mounts" in sys.argv:
        # Verify both attachments on each moving leaf, independently of the
        # grouped intersection counts in the closed position.
        report = {}
        for key, nodes in parts.items():
            if not key.startswith("Front doors:"):
                continue
            lookup = {}
            for name, vs, fs in nodes:
                if name in ("Door pressing", "Mirror shell", "Mirror arm"):
                    assert name not in lookup
                    lookup[name] = BVHTree.FromPolygons(
                        vs.tolist(), fs.tolist(), all_triangles=True
                    )
            arm = lookup["Mirror arm"]
            report[key] = {
                n: len(arm.overlap(lookup[n])) for n in ("Door pressing", "Mirror shell")
            }
        path.with_suffix(".mounts.json").write_text(json.dumps(report, indent=2) + "\n")
        print(path.stem, report)
        assert len(report) == 2 and all(min(v.values()) > 0 for v in report.values())
        return

    def combine(groups, t=0):
        V = []
        F = []
        names = []
        n = 0
        for key in groups:
            for obj, vs, fs in parts[key]:
                if key and t:
                    name, axis, theta, *pos = key.split(":")
                    pivot = np.array(pos[:3], float)
                    rot = np.array(Matrix.Rotation(t * float(theta), 3, axis.upper()))
                    vs = (vs - pivot) @ rot.T + pivot
                V.append(vs)
                F.append(fs.astype(int) + n)
                n += len(vs)
                names.extend([obj] * len(fs))
        return (
            BVHTree.FromPolygons(np.vstack(V).tolist(), np.vstack(F).tolist(), all_triangles=True),
            names,
        )

    if "--combined" in sys.argv:
        # Sweep every rigid joint together. Compare moving parts with each
        # other as well as the stationary group. Screen wipers remain parked.
        moving = sorted(k for k in parts if k and not k.startswith("Wipers:"))
        parked = combine(sorted(set(parts) - set(moving)))
        report = {}
        for t in [0.01, 0.025] + [i / 20 for i in range(1, 21)]:
            seen = [("Parked", parked)]
            counts = Counter()
            for k in moving:
                obj, names = combine([k], t)
                label = k.split(":")[0]
                for other, (tree, labels) in seen:
                    counts.update(
                        f"{label} {names[i]} / {other} {labels[j]}" for i, j in obj.overlap(tree)
                    )
                seen.append((label, (obj, names)))
            report[t] = dict(counts.most_common())
        path.with_suffix(".combined.json").write_text(json.dumps(report, indent=1) + "\n")
        print(path.stem, "simultaneous", [sum(v.values()) for v in report.values()], flush=True)
        return

    # Closed position. Keep the complete candidate list, including intended
    # interfaces such as tyre/bead and mounting feet. Do not imply clearance
    # from successful motion alone. Names here are grouped by Blender base name.
    rest, names = combine(parts)
    pairs = Counter(
        " / ".join(sorted([names[i], names[j]]))
        for i, j in rest.overlap(rest)
        if i < j and names[i] != names[j]
    )
    path.with_suffix(".interfaces.json").write_text(json.dumps(dict(pairs.most_common()), indent=1))
    del rest, names
    report = {}
    groups = defaultdict(list)
    for key in parts:
        if key:
            groups[key.split(":")[0]].append(key)
    for label, joints in groups.items():
        if label == "Wipers":
            continue
        still, n = combine(set(parts) - set(joints))
        steps = {}
        for t in [0.05, 0.25, 0.5, 0.75, 1]:
            obj, m = combine(joints, t)
            counts = Counter(m[i] + " / " + n[j] for i, j in obj.overlap(still))
            steps[t] = dict(counts.most_common())
        report[label] = steps
        print(
            path.stem,
            label,
            [sum(q.values()) for q in steps.values()],
            sum([Counter(q) for q in steps.values()], Counter()).most_common(4),
            flush=True,
        )
    path.with_suffix(".motion.json").write_text(json.dumps(report, indent=1))


for p in sys.argv[sys.argv.index("--") + 1 :]:
    if p not in ("--combined", "--apron", "--mounts", "--plates", "--rear", "--wheels"):
        audit(Path(p))
