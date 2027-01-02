// Public runtime files only. A new subject's src/, files/, history/ and review
// records need an explicit runtime export, even when nested below these roots.
import {copyFileSync, lstatSync, mkdirSync, readdirSync} from 'node:fs';
import {join} from 'node:path';

import {fields} from '../assets/materials/church-panels.js';

export function copyChurchPanels(out,root='.') {
  const path='assets/materials/panels';
  if(lstatSync(join(root,path)).isSymbolicLink())throw Error('Unexpected link '+path);
  mkdirSync(join(out,path),{recursive:true});
  for(const file of ['credits.txt',...Object.keys(fields).map(k=>k+'.webp')]){
    const source=join(root,path,file);
    if(!lstatSync(source).isFile())throw Error('Expected panel file '+source);
    copyFileSync(source,join(out,path,file));
  }
}

const folders = [
  ['apps/asset-lab/vehicles', 'vehicles', /^(?:wagon|handcart|roadster|ro|rto|c734|tr14|s1203|octavia|fabia|t5|duster|proxima|crossway|golf|sprinter|kodiaq|tgs|tudor|jawa|z25|praga|tatra|trailer|sk1200|carriage|market|gig|timber|tourer)\.png$/],
  ['apps/asset-lab', '', /^views\.json$/],
  ['apps/asset-lab', '', /\.(?:html|css|js|svg)$/],
  ['apps/asset-lab/scene-references', 'scene-references', /^[a-z0-9-]+-(ai|cycles)\.webp$/],
  ['apps/asset-lab/photos', 'photos', /^LS-[A-Z0-9-]+-(?:cycles[.]webp|pixels[.]json)$/],
  ['apps/asset-lab/photos', 'photos', /^(?:CREDITS\.md|.+\.(?:jpg|png))$/],
  ['apps/asset-lab/photos/materials', 'photos/materials', /\.(?:jpg|png)$/],
  ...['architecture','ground','vehicles','household','life','lighting','materials','scenes','vegetation']
    .map(name => ['assets/' + name, 'assets/' + name, /\.js$/]),
  ['assets/lighting', 'assets/lighting', /^(?:chapel|manor|margaret|sophia)\.png$/],
  ['assets/lighting', 'assets/lighting', /^(?:urban-street-02[.]hdr|asphalt-02[.]jpg|(?:carriage|ro|octavia)[.]ao)$/],
  ['assets/life', 'assets/life', /^(?:1950\.png|2026\.png|credits\.txt)$/],
  ['assets/scenes', 'assets/scenes', /^(?:landmark-views\.json|kloofendal-sky\.webp)$/]
];

export function copyLabFiles(root, dist) {
  copyChurchPanels(dist,root);
  for (const [source, target, pattern] of folders) {
    const folder = join(root, source);
    if (lstatSync(folder).isSymbolicLink()) throw Error('Unexpected link ' + source);
    mkdirSync(join(dist, target), {recursive:true});
    for (const entry of readdirSync(folder, {withFileTypes:true})) {
      if (entry.isFile() && pattern.test(entry.name))
        copyFileSync(join(folder, entry.name), join(dist, target, entry.name));
    }
  }
}
