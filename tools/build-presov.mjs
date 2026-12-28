// The Lab and the media-free visitor build use the same street and controls.
import {build} from 'esbuild';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {join} from 'node:path';
import {resolveWorld} from './reconstruction.mjs';
const out=process.argv[2]||'dist';
const world=resolveWorld('sk.presov@2026');
await mkdir(out,{recursive:true});
await build({entryPoints:[world.defaults.visitor],bundle:true,minify:true,format:'iife',
  target:'es2020',outfile:join(out,'presov-visit.js')});
let page=await readFile('apps/visitor/presov.html','utf8');
if(process.argv.includes('--visitor')){
  await mkdir(join(out,'assets/scenes'),{recursive:true});
  await copyFile('assets/scenes/kloofendal-sky.webp',join(out,'assets/scenes/kloofendal-sky.webp'));
  page=page.replace('href="presov.html#walk"','href="index.html" data-home');
}
await writeFile(join(out,'presov-visit.html'),page);
