import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const revision = process.argv[2];
if (revision && !/^[a-f0-9]{40}$/.test(revision)) throw new Error('Expected a full Git commit SHA');
await rm('dist', { force: true, recursive: true });
await mkdir('dist/vendor', { recursive: true });
const copy = (src, target) => cp(src, 'dist/' + target, { recursive: true });
await copy('apps/asset-lab', '');
await copy('assets/vegetation', 'assets/vegetation');
const three = 'node_modules/three/';
for (const file of ['three.core.min.js', 'three.module.min.js'])
  await copy(three + 'build/' + file, 'vendor/' + file);
for (const file of ['exporters/GLTFExporter.js', 'controls/OrbitControls.js'])
  await copy(three + 'examples/jsm/' + file, 'vendor/' + file);
await copy(three + 'LICENSE', 'vendor/LICENSE-three');
for (const family of ['dm-sans', 'newsreader']) {
  const folder = 'node_modules/@fontsource-variable/' + family + '/';
  for (const glyphs of ['latin', 'latin-ext']) {
    const file = family + '-' + glyphs + '-wght-normal.woff2';
    await copy(folder + 'files/' + file, 'vendor/' + file);
  }
  await copy(folder + 'LICENSE', 'vendor/LICENSE-' + family);
}
await (await import('./thumbnails.mjs')).thumbnails();

if (revision) {
  const source = 'https://github.com/bodikp/zborov/commit/' + revision;
  await writeFile('dist/revision.json', JSON.stringify({ revision, source }, null, 2) + '\n');
}
