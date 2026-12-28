import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {axes,flightSpeed,lookGestures} from '../packages/renderer/navigation.js';
import {mixComparison} from '../packages/renderer/comparison.js';
import {lookup} from '../assets/scenes/landmarks.js';
import {shot} from '../packages/renderer/shot.js';
import {bakeRig} from '../tools/daylight-cache.mjs';

test('first-person input keeps drag polarity, pinch, pan and cancellation distinct',()=>{
  const events={},moves=[],pans=[],dollies=[];
  let grab=false;
  const controller=lookGestures({
    addEventListener(type,fn){events[type]=fn},setPointerCapture(){},clientHeight:400
  },{
    enabled:()=>true,dragScene:()=>grab,interrupt(){},move(){},request(){},pinch(){},
    turn:(x,y)=>moves.push([x,y]),pan:(...a)=>pans.push(a),dolly:(x,y,k)=>dollies.push(k)
  });
  const point=(pointerId,clientX,clientY)=>({pointerId,clientX,clientY,button:0,pointerType:'touch'});
  for(const on of [false,true]){
    grab=on;
    events.pointerdown(point(1,0,0));events.pointermove(point(1,15,10));events.pointerup(point(1,15,10));
  }
  assert.deepEqual(moves,[[15,10],[-15,-10]]);
  events.pointerdown(point(2,0,0));events.pointerdown(point(3,15,0));events.pointermove(point(3,30,0));
  assert.deepEqual(dollies,[2]);assert.deepEqual(pans,[[7.5,0,400]]);
  controller.reset();assert.equal(controller.dragging,false);
  events.pointermove(point(2,180,0));assert.equal(moves.length,2);
  assert.deepEqual(axes({KeyW:true,KeyE:true},{x:.5,y:0},0),{x:.5,z:-1,y:1});
  assert.ok(flightSpeed(10,true)>flightSpeed(10,false));
});

test('a wiped or faded reference resets fully when returning to the original pair',()=>{
  const photo={style:{}},bar={style:{},setAttribute(k,v){this[k]=v}};
  mixComparison(photo,bar,'wipe',22);
  assert.equal(photo.style.clipPath,'inset(0 78% 0 0)');assert.equal(bar.hidden,false);
  mixComparison(photo,bar,'fade',48);
  assert.equal(photo.style.opacity,.48);assert.equal(bar.hidden,true);
  mixComparison(photo,bar,'pair');
  assert.equal(photo.style.clipPath,'none');assert.equal(photo.style.opacity,1);
});

test('all published pilot shots are distinct second cameras and retain their JPEG',()=>{
  for(const id of ['fricka','sophia','duklianska','homestead']){
    const base='research/rendering/pilots/'+id,d=JSON.parse(readFileSync(base+'.json'));
    assert.equal(d.id,id);
    assert.deepEqual(shot(d.view),d.view);
    assert.notDeepEqual(d.view.eye,d.original.eye);
    assert.equal(d.view.aspect,d.width/d.height);
    assert.equal(d.engine,'CYCLES');
    if(d.kind==='world')assert.equal(lookup(id),d.key);
    assert.equal(createHash('sha256').update(readFileSync(base+'.jpg')).digest('hex'),d.jpeg);
  }
});
test('the checked-in lighting setup matches all thirty reviewed maps',async()=>{
  const {rig,maps}=JSON.parse(readFileSync('research/rendering/daylight.json'));
  assert.equal(await bakeRig(),rig);
  assert.equal(new Set(Object.values(maps).map(d=>d.image)).size,30);
  assert.notEqual(maps.H1B.materials,maps.room.materials);
});

test('Wide scene comparisons keep generated targets and offline renders out of Evidence',async(t)=>{
  const {mkdtempSync,rmSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {pathToFileURL}=await import('node:url');
  const {copyLabFiles}=await import('../tools/lab-files.mjs');
  const root=mkdtempSync(tmpdir()+'/lab-views-');
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  copyLabFiles('.',root);
  const {sections}=await import(pathToFileURL(root+'/study-menu.js'));
  const {plantingStudies}=await import('../assets/scenes/viewpoints.js');
  for(const id of plantingStudies){
    const selected=[];
    const context={page:'library',category:'scenes',id,entry:{id},views:[],sources:[],
      summary:()=>id,compareScene:k=>selected.push(k)};
    const menu=sections(context);
    menu.photos.find(r=>r.title==='AI reference').go();
    menu.render.find(r=>r.title==='Cycles').go();
    assert.deepEqual(selected,['ai','cycles']);
    assert(!menu.evidence.some(r=>/AI reference|Cycles/.test(r.title)));
    for(const kind of selected){
      const file=readFileSync(root+'/scene-references/'+id+'-'+kind+'.webp');
      assert.equal(file.toString('ascii',8,12),'WEBP');
    }
  }
});
