// Materialize one camera manifest for both backends, including plan views.
import fs from 'node:fs';
import {shot} from '../../renderer/shot.js';
const dir=process.argv[2];
const legacy=JSON.parse(fs.readFileSync(dir+'/cams.json'));
const views=legacy.map(c=>shot(c));
fs.writeFileSync(dir+'/views.json',JSON.stringify(views));
console.log(views.length,'shared cameras');
