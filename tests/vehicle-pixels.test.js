import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {subjects} from '../apps/asset-lab/photo-subjects.js';

const json=file=>JSON.parse(readFileSync(file));
const views=json('assets/object/vehicle/golf/cameras.json');
test('Golf comparison keeps one finish on the white car and identifies the other specimen',()=>{
  const [front,rear,profile]=['front','rear','profile'].map(k=>subjects[views[k].source]);
  assert.equal(front.paint,rear.paint);
  assert.notEqual(front.paint,profile.paint);
  assert.equal(profile.otherSpecimen,true);
});

for(const [name,v] of Object.entries(views)){
  test('Golf '+name+' maps match the registered frame and paint',()=>{
    const base='apps/asset-lab/photos/'+v.source;
    const row=json(base+'-pixels.json');
    assert.deepEqual(row.pose,v.pose);
    assert.equal(row.shiftX,v.shiftX);
    assert.equal(row.paint,subjects[v.source].paint);
    assert.deepEqual([row.width,row.height],v.original);
    for(const suffix of ['-outline.png','-rgb.png']){
      const file=readFileSync(base+suffix);
      assert.equal(file.toString('ascii',1,4),'PNG');
      assert.deepEqual([file.readUInt32BE(16),file.readUInt32BE(20)],v.original);
    }
    const plate=readFileSync(base+'-cycles.webp');
    assert.equal(plate.toString('ascii',8,16),'WEBPVP8X');
    assert.deepEqual([plate.readUIntLE(24,3)+1,plate.readUIntLE(27,3)+1],v.original);
    const union=row.hit+row.missing+row.excess;
    assert.ok(union<=row.width*row.height);
    assert.equal(row.iou,row.hit/union);
    assert.ok(row.iou>.95 && row.mae>=0 && row.mae<=255);
  });
}
