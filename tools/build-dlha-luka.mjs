import {build} from 'esbuild';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolveWorld} from './reconstruction.mjs';

const world=resolveWorld('sk.dlha-luka@2026');
const out=process.argv[2]||'dist';
await mkdir(out,{recursive:true});
await build({entryPoints:[world.defaults.visitor],bundle:true,minify:true,format:'iife',
  target:'es2020',outfile:out+'/dlha-luka.js'});
const page=(await readFile('apps/visitor/presov.html','utf8'))
  .replaceAll('Prešov','Dlhá Lúka').replaceAll('Hlavná','Kostolná').replaceAll('HLAVNÁ','KOSTOLNÁ')
  .replace('<button id="reset">','<button id="overview"></button><button id="reset">')
  .replace('presov.html#walk','places.html').replace('presov-visit.js','dlha-luka.js')
  .replace('presov/survey.md','dlha-luka/README.md').replace('© ÚGKK SR · GKÚ, NLC','© GKÚ, NLC · Copernicus');
await writeFile(out+'/dlha-luka.html',page);
