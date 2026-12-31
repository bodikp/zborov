import {execFileSync} from 'node:child_process';
import { cp, mkdir, rm, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import {copyLabFiles} from './lab-files.mjs';
import {publishDetached} from './detached-examples.mjs';
import {buildPlaces, placeInventories, localStudies} from './build-places.mjs';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const revision = process.argv[2] || process.env.REVISION;
if (revision && !/^[a-f0-9]{40}$/.test(revision)) throw new Error('Expected a full Git commit SHA');
await rm('dist', { force: true, recursive: true });
await mkdir('dist/vendor', { recursive: true });
const copy = (src, target) => cp(src, 'dist/' + target, { recursive: true });
copyLabFiles('.', 'dist');
publishDetached('dist');
// Earlier bookmarks retain their fragments and query strings.
await copy('apps/asset-lab/street-atlas.html','g7.html');
await copy('apps/asset-lab/duklianska.html','g8.html');
execFileSync('python3',['tools/build-zborov.py','--lab'],{stdio:'inherit'});
execFileSync(process.execPath,['tools/build-dlha-luka.mjs','dist'],{stdio:'inherit'});
const {streetPage,catalogue}=await import('./build-visits.mjs');
const town=catalogue(JSON.parse(await readFile('worlds/visitor.json','utf8'))).find(p=>p.place==='sk.bardejov');
await streetPage('dist',{...town,back:'places.html'},town.versions[0]);
await copy('research/rendering/pilots','validation');
const { materialPhotos } = await import('./material-photos.mjs');
await writeFile('dist/material-photos.js','export default '+JSON.stringify(materialPhotos())+';');
(await import('./build-discovery.mjs')).buildDiscovery();
const villagePhotos = (await import('./build-images.mjs')).buildImages();
await copy('evidence/collections/bardejov-district/coverage.csv','bardejov-coverage.csv');
const {packStudies}=await import('./study-plates.mjs');
packStudies();
packStudies(Object.keys((await import('../assets/scenes/property-studies.js')).studies),true);
for(const name of ['fronts','hlavna-fronts','plan'])await copy('places/sk/localities/kosice/'+name+'.js','places/sk/localities/kosice/'+name+'.js');
await copy('worlds/sk/kosice/2026/placements.json','worlds/sk/kosice/2026/placements.json');
await copy('worlds/sk/presov/2026/placements.json','worlds/sk/presov/2026/placements.json');
(await import('./square-plates.mjs')).packSquare();
for(const name of ['lines','plan','outlines'])await copy('places/sk/localities/presov/'+name+'.js','places/sk/localities/presov/'+name+'.js');
(await import('./presov-plates.mjs')).packPresov();
await copy('packages/world/presov-walk.js','presov-walk.js');
await import('./lab-renderer.mjs');
execFileSync(process.execPath,['../../tools/build-regional.mjs','../../dist/regional.json'],{cwd:'packages/world',stdio:'inherit'});
execFileSync(process.execPath,['tools/catalogue.mjs'],{stdio:'inherit'});
await copy('packages/catalogue/usage.js','packages/catalogue/usage.js');
await copy('packages/catalogue/bindings.js','packages/catalogue/bindings.js');
await copy('packages/renderer/g8-clusters.js','assets/scenes/g8-clusters.js');
// Workers do not inherit the document import map. Use the identical local
// Three.js module URL on both sides of the worker boundary.
for (const module of ['growth', 'geometry', 'materials', 'transfer']) {
  const path = 'dist/assets/vegetation/' + module + '.js';
  const source = await readFile(path, 'utf8');
  await writeFile(
    path,
    source.replaceAll("from 'three'", "from '../../vendor/three.module.min.js'"),
  );
}
const three = 'node_modules/three/';
await import('./three-vendor.mjs');
for (const file of ['exporters/GLTFExporter.js', 'controls/OrbitControls.js', 'geometries/RoundedBoxGeometry.js', 'libs/fflate.module.js'])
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
await (await import('./material-previews.mjs')).previews();
await (await import('./thumbnails.mjs')).thumbnails();
await (await import('./library-previews.mjs')).previews();
await (await import('./household-previews.mjs')).previews();
await (await import("./pack-plates.mjs")).pack();

await import('./build-world.mjs');
await import('./build-g7.mjs');
await (await import('./build-g8.mjs')).buildG8();
const places = placeInventories(villagePhotos);
buildPlaces(places,'dist',JSON.parse(await readFile('dist/catalogue.json','utf8')).index.assets);
(await import('./asset-evidence.mjs')).publishEvidence(places);
await (await import('./world-cameras.mjs')).publishWorldCameras();
await (await import('./build-study-index.mjs')).buildStudyIndex(localStudies(places));
if (revision) {
  const html = await readFile('dist/index.html', 'utf8');
  const meta = '<meta name="revision" content="' + revision + '" />';
  await writeFile('dist/index.html', html.replace('</head>', meta + '\n  </head>'));
  const source = 'https://github.com/bodikp/zborov/commit/' + revision;
  await writeFile('dist/revision.json', JSON.stringify({ revision, source }, null, 2) + '\n');
}
await copy('packages/catalogue/registry.js','packages/catalogue/registry.js');
await copy('packages/world/life.js','packages/world/life.js');
await (await import('./life-textures.mjs')).packLife();
for(const file of ['loaders/GLTFLoader.js','loaders/HDRLoader.js','utils/BufferGeometryUtils.js','utils/SkeletonUtils.js'])
  await copy(three+'examples/jsm/'+file,'vendor/'+file);
await (await import('./pack-people.mjs')).packPeople();
await (await import('./pack-cast.mjs')).packCast();
execFileSync('python3',['tools/pack-lab-images.py'],{stdio:'inherit'});
