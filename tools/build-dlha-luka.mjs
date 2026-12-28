import {streetPage} from './build-visits.mjs';
import {resolveWorld} from './reconstruction.mjs';
const world=resolveWorld('sk.dlha-luka@2026');
await streetPage(process.argv[2]||'dist',{
  name:'Dlhá Lúka',route:'Kostolná',back:'places.html',overview:true,
  source:'dlha-luka/README.md',credit:'GKÚ, NLC · Copernicus'
},{entry:world.defaults.visitor,file:'dlha-luka',year:world.era});
