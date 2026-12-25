import test from 'node:test';
import assert from 'node:assert/strict';
import {referenceRows,searchRows,rooms,streetLink} from '../apps/asset-lab/studies.js';
import {registerLandmarks} from '../tools/landmark-register.mjs';
import {cameraLink,readCamera} from '../assets/scenes/lab-camera.js';
import {photos} from '../apps/asset-lab/photos.js';
import {species} from '../assets/vegetation/catalog.js';
import {materialPhotos} from '../tools/material-photos.mjs';
import {register} from '../tools/g7-register.mjs';
import {pairs} from '../tools/render-g7.mjs';
import {studies} from '../assets/household/catalog.js';

const registry=[{entries:[...studies,...Object.entries(species).map(([id,row])=>({id,...row}))]}];
const records=registerLandmarks().map(({id,site,pose,points,title})=>({
  id,site,title,fit:points?'Fitted':pose?'Estimated':'Unplaced',points:points?.length,
}));
const atlas=register();
atlas.plates=pairs.map(([id,pose])=>({id,pose}));
const plates=studies.flatMap(({id})=>['A','B','C'].map(letter=>({name:id+letter,id,shot:'studio'})));
for(const {name,id} of rooms)plates.push({name,id,shot:'room'});
const rows=referenceRows({
  features:[['Building','51103544','Šarišská 29'],['Building','51103529','Šarišská 14'],
    ['Road','458-2','Duklianska'],['Bridge','51126','']],
  views:[{id:23,house:26,cycles:true},{id:26,house:27,cycles:true}],
  records,atlas,plates,materials:materialPhotos(),trees:photos,
},registry);
const search=(query,filter='',id='landmarks')=>searchRows(rows,{id},query,filter);

test('every landmark record is discoverable by id and carries its actual registration status',()=>{
  for(const record of records){
    const row=search(record.id)[0];
    assert.equal(row.href,'landmarks.html?subject='+record.site+'&from=assets#'+record.id);
    assert.equal(row.fit,record.fit);
  }
  assert.match(search('R37')[0].detail,/13 points/);
  assert.match(search('S22')[0].detail,/20 points/);
  assert.equal(search('','cameras').length,72);
  assert.equal(search('','unplaced').length,43);
  assert.equal(search('oak','photos').length,0);
  assert.equal(search('oak','photos','trees').length,3);
  assert.equal(search('oak bark')[0].href,'#oak-medium/bark/compare');
});
test('address, map and experiment searches preserve the requested feature and camera',()=>{
  const found=search('sarisska 29');
  assert.deepEqual(found.map(r=>r.href),['g7.html#map/51103544','world/#plan/building-51103544']);
  assert.equal(found[0].comparison,'g7.html#plates/51103544');
  assert.equal(search('road-458-2')[0].href,'world/#plan/road-458-2');
  assert.equal(search('Duklianska 26')[0].href,streetLink(23));
  assert.ok(!search('Duklianska 26').some(r=>r.href===streetLink(26)||r.category==='map'));
  assert.equal(search('SV-026')[0].href,streetLink(26));
  assert.equal(search('G7').filter(r=>r.group==='Street Atlas').length,atlas.entries.length);
  assert.equal(search('SNP benchmark')[0].href,'g7.html#walk/0');
  assert.equal(search('Orchard detail')[0].test,'lod');
});
test('the catalogue resolves the published plate, room and reference without guessing a variant',()=>{
  for(const {name,id} of plates){
    const match=search(name)[0];
    assert.equal(match.href,'#'+(id.startsWith('H')?'houses':'objects')+'/'+id+'/cycles-'+name);
  }
  assert.equal(search('BK-020')[0].href,'rooms.html#room');
  assert.equal(search('H1A')[0].href,'#houses/H1/cycles-H1A');
  assert.equal(search('ML-LIMEWASH')[0].href,'#materials/limewash/sample/compare');
  assert.ok(search('M5').some(r=>r.href==='#scenes/farm-1910/orbit/compare'));
  assert.ok(search('M5').some(r=>r.href==='materials.html#granary'&&!r.photos));
});
test('camera transfer keeps a low upward view, vertical lens and production settings within a scene',()=>{
  const pose={eye:[713.1234,-145,-1560],target:[707,-141,-1581],fov:43,light:2,profile:'balanced'};
  const base='https://example.org/lab/';
  const url=new URL(cameraLink('world/?scene#castle-1680','castle-1680',pose,base));
  assert.equal(url.hash,'#castle-1680');
  assert.ok(url.searchParams.has('scene'));
  assert.deepEqual(readCamera(url.search,'castle-1680'),pose);
  assert.equal(readCamera(url.search,'castle'),undefined);
  assert.equal(readCamera('?pose=invalid','castle'),undefined);
  for(const bad of [{fov:null},{eye:pose.target},{target:[1,2,3e20]},{fov:180}]){
    const invalid=cameraLink('production.html#square','square',{...pose,...bad},base);
    assert.equal(readCamera(new URL(invalid).search,'square'),undefined);
  }
});
