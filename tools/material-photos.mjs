// Use the same bilingual register as research/find.mjs. ML records ship with
// the Lab, MF items document the supporting sources for the farm equipment.
import { readFileSync, existsSync } from 'node:fs';
import { finishes } from '../assets/materials/catalog.js';
import { farmStudies } from '../assets/scenes/farm-plots.js';

export function materialPhotos(){
  const root = new URL('../', import.meta.url);
  const records = {};
  const rows = readFileSync(new URL('research/materials/README.md', root),'utf8').split('\n');
  const entries = new Map([...finishes, ...farmStudies].map(item => [item.id,item]));
  for(const line of rows.filter(s=>/^\| M[LF]-/.test(s))){
    const [,code,,date,sources,note] = line.split('|').map(cell=>cell.trim());
    const id=code.slice(3).toLowerCase();
    const [photo,terms] = [...sources.matchAll(/\[([^\]]+)\]\((https:\/\/[^\s]+?)\)(?= · |$)/g)];
    const [credit,caption] = note.split(' · ');
    const file=code.startsWith('ML-') ? 'photos/materials/'+id+'.jpg' : null;
    if(!photo || !terms || !credit || !caption || records[id] ||
       (file && (!entries.has(id) || !existsSync(new URL('apps/asset-lab/'+file,root)))))
      throw Error('Incomplete Lab reference '+code);
    const item=entries.get(id);
    records[id]={code,date,file,credit,caption,source:photo[2],license:terms[1],terms:terms[2],
      name:photo[1],sk:item?.sk,phase:item?.phase ?? 5};
  }
  for(const id of entries.keys())if(!records[id]?.file)throw Error('Missing comparison '+id);
  return records;
}
