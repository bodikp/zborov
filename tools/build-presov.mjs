import {streetPage} from './build-visits.mjs';
import {resolveWorld} from './reconstruction.mjs';
const out=process.argv[2]||'dist';
const world=resolveWorld('sk.presov@2026');
await streetPage(out,{name:'Prešov',route:'Hlavná',back:'presov.html#walk',
  source:'presov/survey.md',credit:'ÚGKK SR · GKÚ, NLC'},
  {entry:world.defaults.visitor,file:'presov-visit',year:world.era});
