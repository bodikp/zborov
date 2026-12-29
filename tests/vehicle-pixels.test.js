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
    assert.equal(row.wheels,subjects[v.source].wheels);
    assert.equal(row.privacyGlass,subjects[v.source].privacyGlass);
    assert.equal(row.rightHandDrive,subjects[v.source].rightHandDrive);
    assert.equal(row.exposure,v.exposure);
    assert.equal(row.environmentYaw,v.environmentYaw);
    assert.equal(row.backdrop,v.backdrop);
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

// The first full-frame greyscale comparison (8389f3ee). These are regression
// checks only. Passing them does not imply an accurate reconstruction.
test('outline and RGB each improve on the initial three camera fits',()=>{
  for(const [name,outline,mae] of [
    ['front',259060,40.05],['rear',281499,41.92],['profile',116788,42.47]
  ]){
    const row=json('apps/asset-lab/photos/'+views[name].source+'-pixels.json');
    assert.ok(row.missing+row.excess<outline,name+' outline');
    assert.ok(row.mae<mae,name+' colour');
  }
});

test('the two lamp crops improve independently of the body paint',async()=>{
  const {createCanvas,loadImage}=await import('@napi-rs/canvas');
  for(const [name,region,baseline,largePercent] of [
    ['front','headlamp',55.71,40.8],['rear','tailLamp',57.05,47.5]
  ]){
    const v=views[name],id=v.source;
    const [x,y,w,h]=subjects[id].regions[region];
    const img=await loadImage('apps/asset-lab/photos/'+id+'-rgb.png');
    const sx=img.width/v.width,sy=img.height/v.height;
    const left=Math.round(sx*x),top=Math.round(sy*y);
    const width=Math.round(sx*(x+w))-left,height=Math.round(sy*(y+h))-top;
    const ctx=createCanvas(width,height).getContext('2d');
    ctx.drawImage(img,-left,-top);
    const bytes=ctx.getImageData(0,0,width,height).data;
    let sum=0,large=0;
    for(let i=0;i<bytes.length;i+=4){
      if(bytes[i+3]!==255)assert.fail(region+' crop outside car');
      sum+=bytes[i];
      if(bytes[i]>50)large++;
    }
    assert.ok(sum/(width*height)<baseline,region+' mean');
    assert.ok(100*large/(width*height)<largePercent,region+' large errors');
  }
});
