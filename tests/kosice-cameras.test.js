import test from 'node:test';
import assert from 'node:assert/strict';
import {PerspectiveCamera,Vector3,Raycaster} from 'three';
import {readKosice} from '../kosice/inventory.mjs';
import {registerCathedral,meanError} from '../kosice/register.mjs';
import {compose} from '../assets/scenes/kosice.js';
import {cameraRecord,place} from '../apps/asset-lab/landmark-view.js';
import {cathedral,siteIndex,project,refine} from '../apps/asset-lab/landmark-camera.js';

const views=registerCathedral();
test('cathedral camera measurements and independent marks use the uncropped image and metre frame',()=>{
  const {sets,ids}=readKosice();
  assert.deepEqual(sets.find(s=>s.name==='Cathedral · camera studies').ids,views.map(v=>v.id));
  assert(views.filter(v=>v.interior).length>=5);
  assert(views.filter(v=>!v.interior).length>=8);
  const camera=new PerspectiveCamera();
  for(const v of views){
    const {id,site,points,checks,width,height,aspect,pose}=v;
    assert(!['KE-WM-130153898','KE-WM-41185467'].includes(id));
    assert.equal(v.photo,ids.get(id).imageUrl);
    assert.equal(siteIndex(site),cathedral);
    assert(points.length>=6&&checks.length>=1,id);
    assert(meanError(v)<3.5&&meanError(v,checks)<9,id);
    assert(meanError(v)<meanError({...v,pose:v.start}),id);
    assert(refine(v)?.every(Number.isFinite),id);
    const view=place(camera,siteIndex(site),pose,aspect);
    const record=cameraRecord(v,v,'Fitted');
    assert.deepEqual(record.camera.eye,pose.slice(0,3));
    assert.equal(record.grid.frame,'ke-square');
    assert.equal(record.grid.epsg,undefined);
    assert.equal(view.aspect,width/height);
    const used=new Set();
    for(const p of [...points,...checks]){
      const key=p.slice(0,3).join(' ');
      assert(!used.has(key),id+' duplicate corner '+key);
      used.add(key);
      assert(p.length===5&&p.every(Number.isFinite)&&p[3]>=0&&p[3]<width&&p[4]>=0&&p[4]<height,id);
      const [x,y]=project(pose,p,width,aspect,site);
      const q=new Vector3(...p).project(camera);
      assert(Math.hypot(x-(1+q.x)*width/2,y-(1-q.y)*height/2)<1e-6,id);
    }
  }
});

test('registered sightlines clear neighbouring buildings and the main slopes follow DMP sections',()=>{
  const {group,parts,dispose}=compose({materials:false});
  group.updateMatrixWorld(true);
  try{
    for(const v of views){
      const {eye,target}=cameraRecord(v,v,'Fitted').camera;
      const p=new Vector3(...eye);
      const [hit]=new Raycaster(p,new Vector3(...target).sub(p).normalize()).intersectObject(group,true);
      assert.equal(hit?.object.parent,parts['St Elisabeth'],v.id);
      assert(hit.distance>2,v.id);
    }
    // Sample both directions clear of the crossing, turrets and eaves.
    for(const x of [28,53])for(const sign of [-1,1])for(const run of [1,2,3,4]){
      const p=new Vector3(x,65,-9.5+sign*run);
      const [hit]=new Raycaster(p,new Vector3(0,-1,0)).intersectObject(parts['St Elisabeth'],true);
      const intercept=x<33&&sign===1?33.66:33.2;
      assert(Math.abs(hit.point.y-(intercept-1.94*run))<.5);
    }
  }finally{dispose()}
});

test('software preview decodes packed architecture colours like float colours',async()=>{
  const {createCanvas}=await import('@napi-rs/canvas');
  const {softwareRenderer}=await import('../apps/asset-lab/software.js');
  const {PlaneGeometry,MeshBasicMaterial,Mesh,Scene,DirectionalLight,Uint8BufferAttribute,Float32BufferAttribute}=await import('three');
  const canvas=createCanvas(16,16);
  const oldDocument=globalThis.document;
  let renderer;
  try{
    globalThis.document={createElement:()=>createCanvas(16,16)};
    renderer=softwareRenderer(canvas,new DirectionalLight(),{wind:0});
  }finally{
    if(oldDocument===undefined)delete globalThis.document;
    else globalThis.document=oldDocument;
  }
  renderer.setSize(16,16);
  const scene=new Scene(),camera=new PerspectiveCamera(60,1,.05,10);
  const geometry=new PlaneGeometry(1,1);
  const mesh=new Mesh(geometry,new MeshBasicMaterial({vertexColors:true}));
  mesh.position.z=-1;
  scene.add(mesh);
  const render=colors=>{
    geometry.setAttribute('color',colors);
    renderer.render(scene,camera);
    return [...canvas.getContext('2d').getImageData(8,8,1,1).data];
  };
  const rgb=[32,96,180],values=[...rgb,...rgb,...rgb,...rgb];
  const packed=render(new Uint8BufferAttribute(values,3,true));
  assert(packed[0]>0&&packed[0]<packed[1]&&packed[1]<packed[2]&&packed[2]<255);
  assert.deepEqual(packed,render(new Float32BufferAttribute(values.map(v=>v/255),3)));
  geometry.dispose();
  mesh.material.dispose();
});
