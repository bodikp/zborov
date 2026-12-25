import { landmarkAsset } from '../apps/asset-lab/landmark-asset.js';
import { subjects } from '../apps/asset-lab/locations.js';
import { farmStudies } from '../assets/scenes/farm-plots.js';
import * as T from 'three';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { readFile, writeFile } from 'node:fs/promises';
import { grasses, covers, buildPatch } from '../assets/ground/index.js';
import { streetStudies } from '../assets/scenes/streets.js';
import { scenes } from '../assets/scenes/landscapes.js';
import { orchardWalk } from '../assets/scenes/plots.js';

// Render small library icons with the same geometry and camera projection
// as the interactive app. Use the assembled static modules to exercise imports.
export async function previews() {
  const { softwareRenderer } = await import('../dist/software.js');
  const { makeWorld } = await import('../dist/world.js');
  const { makeOrchard, supportsCanopy } = await import('../dist/orchard.js');
  const previous = globalThis.document;
  globalThis.document = {
    createElement(type) {
      if (type !== 'canvas') throw new Error('Unexpected element ' + type);
      return createCanvas(1, 1);
    },
  };
  try {
    const canvas = createCanvas(2, 2);
    const state = {
      wind: 0,
      density: 1,
      grass: 1,
      light: 1,
      weather: 'sun',
      hour: 16,
      quality: 'auto',
    };
    const sun = new T.DirectionalLight(0xffefd0, 3.05);
    sun.position.set(-1.35, 2.44, 1.32);
    const renderer = softwareRenderer(canvas, sun, state),
      scene = new T.Scene();
    const camera = new T.PerspectiveCamera(32, 1, 0.01, 6500);
    async function render(id) {
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      renderer.info.reset();
      renderer.render(scene, camera);
      if (!renderer.info.render.triangles) throw new Error('Empty preview ' + id);
      await writeFile('dist/' + id + '.png', canvas.toBuffer('image/png'));
    }
    renderer.setSize(200, 200);
    for (const { id } of [...grasses, ...covers]) {
      const patch = buildPatch(id);
      scene.add(patch.root);
      camera.position.set(
        0.27,
        1.57 + patch.height,
        grasses.some((g) => g.id === id) ? 2.36 : 3.14,
      );
      camera.lookAt(0, patch.height * 0.38, 0);
      await render((grasses.some((g) => g.id === id) ? 'grasses-' : 'ground-') + id);
      patch.dispose();
    }
    const textures = [
      JSON.parse(await readFile('dist/atlas.json', 'utf8')),
      new T.Texture(await loadImage('dist/atlas.webp')),
    ];
    renderer.setSize(216, 168);
    camera.aspect = 216 / 168;
    camera.fov = 53;
    for (const def of [...scenes,...streetStudies,...farmStudies]) {
      const world = supportsCanopy(def.id)
        ? await makeOrchard(def, scene, sun, {
            canvas,
            cpu: true,
            loadTexture: async (path) => new T.Texture(await loadImage('dist/' + path)),
          })
        : await makeWorld(def, scene, sun, true, textures);
      scene.add(world.root);
      const [x, y, z, tx, ty, tz] =
        def.id === 'orchard'
          ? orchardWalk(world.layout, 0)
          : def.id === 'garden'
            ? [0.68, 1.65, 9.48, 1.64, 0.74, 2]
            : def.start;
      camera.position.set(x, y, z);
      camera.lookAt(tx, ty, tz);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const counters = world.update(camera, 0, { ...state, wide: y > 74 });
      if (counters.total !== def.count || counters.visible === 0)
        throw new Error('Invalid planting in ' + def.id);
      await render('scenes-' + def.id);
      world.dispose();
    }
    textures[1].dispose();
    const nav={set(){},orbit:{target:new T.Vector3(),update(){}}};
    renderer.setSize(170,170);
    camera.aspect=1;
    scene.background=scene.fog=null;
    for (const [id,record] of Object.entries(subjects)) {
      if (!record.camera) continue;
      const asset=landmarkAsset({entry:{id},scene,camera,renderer,nav});
      asset.frame();
      await render('landmarks-'+id);
      asset.dispose();
    }
  } finally {
    if (previous) globalThis.document = previous;
    else delete globalThis.document;
  }
}
