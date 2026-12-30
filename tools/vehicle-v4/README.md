# Fabia geometry experiments

[Results, photo provenance and limitations](../../docs/experiments/vehicle-realism-v4/)

Run from the repository root with Blender 4.3.2, Node and the project's Three.js dependencies, Python 3.12, SciPy, Pillow and NumPy. Choose a fresh output directory. The selected build works without neural weights or the original photos.

```bash
bash tools/vehicle-v4/reproduce.sh /tmp/fabia-review --build-only
```

The build writes review.blend and review.glb. The assembly keeps the existing paint and rig. Its hidden master and cutters remain editable. Rerun the generator after changes to regenerate panel splits. The V3 loader in [scene.mjs](../vehicle-v3/scene.mjs) accepts the exported GLB. This command also builds the three initial surfaces, extracts markers, solves for controls, measures the actual revised model and runs the scene and wheel checks.

For the whole experiment, add CPU PyTorch 2.6 and DejaVu Sans to the Python environment and system fonts. Use the same command without --build-only. The report directory holds geometry-only comparison images and per-landmark scores. The scripts reuse the three generated maps and two registered neural meshes from the [input directory](../../docs/experiments/vehicle-realism-v4/input/). The maps are individual generated edits of the silver front reference with the background removed and matched framing requested. Treat them as predictions.

For a fresh neural run, set TRIPOSR_DIR to a working directory with [TripoSR](https://github.com/VAST-AI-Research/TripoSR/tree/107cefdc244c39106fa830359024f6a2f1c78871) checked out in a subdirectory named TripoSR, [model.ckpt and config.yaml](https://huggingface.co/stabilityai/TripoSR/tree/main) in the working directory and [DINO config.json](https://huggingface.co/facebook/dino-vitb16/blob/main/config.json) alongside them. Set FABIA_FRONT to the absolute path of the original silver front photo resized to 920 × 588. Include transformers 4.46.3, huggingface-hub 0.26.5, trimesh, einops, omegaconf, imageio and scikit-image. The CPU adapter uses scikit-image marching cubes, a local DINO config and the generated clay foreground mask. No network requests are needed during the benchmark. Use an isolated Python environment so its modules do not shadow Blender's bundled NumPy.

For the Blender clay images, double the width and height of fabia1 in a temporary copy of tools/vehicle-v3/fitted.json. Use that file with tools/render-vehicle-match.py, --camera fabia1 --clay --samples 14, Poly Haven Urban Street 01 lighting and Intel OIDN 2.3.3 on v3.glb and review.glb. All other sheets are direct Blender ray casts using one shared geometric shading function.
