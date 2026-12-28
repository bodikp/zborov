import test from 'node:test';
import assert from 'node:assert/strict';
import {projectEvidence} from '../tools/asset-evidence.mjs';
import {comparisonLink,libraryKind,viewsFor,studyRoute,viewerKind,landmarkRows} from '../apps/asset-lab/asset-views.js';
import defaults from '../apps/asset-lab/views.json' with {type:'json'};

test('the asset gallery exposes only selected public inventory fields',()=>{
  const types=new Map([['A','image'],['B','text'],['C','image']]);
  const sources=[{id:'A',camera:'A1',use:'compare',reason:'private'},{id:'B',use:'support'},{id:'C',use:'support'}];
  const photos=new Map([['A',{thumbnailUrl:'https://example.org/1.jpg',credit:'Town archive',
    notes:'private',imageUrl:'private',sourceUrl:'file:///private'}]]);
  const result=projectEvidence(sources,types,photos);
  assert.equal(result[0].camera,'A1');
  assert.equal(result[0].thumbnailUrl,photos.get('A').thumbnailUrl);
  assert.equal(result[1].type,'text');
  assert(!('thumbnailUrl' in result[2]));
  assert(!JSON.stringify(result).includes('private'));
});

test('views are inherited by exact namespace, builder and camera capability',()=>{
  const tree={id:'vegetation.tree.example',entry:{export:'buildTree'},views:['trunk','top']};
  const blank={cameras:[]};
  assert.deepEqual(viewsFor(tree,blank,defaults),['model','crown','trunk','top']);
  assert.deepEqual(viewsFor({...tree,id:'vegetation.treeline.test',views:[]},blank,defaults),['model']);
  const actor={id:'animal.new',entry:{export:'cast'}};
  assert.deepEqual(viewsFor(actor,blank,defaults),['model','face','side']);
  const unknown={id:'example.new',entry:{export:'other'}};
  assert.deepEqual(viewsFor(unknown,{cameras:[{url:'a.html#C1'}]},defaults),['model','compare']);
  assert.throws(()=>viewsFor({...unknown,views:['../custom.js']},blank,defaults),/Unknown Lab view/);
});

test('a new place, a draft and an activity require no menu edit',()=>{
  const id='landmark.sk.town.chapel';
  const a={id,dir:'places/sk/localities/town/landmarks/chapel/1990',location:'Town',
    kind:'Landmarks',era:'1990',title:'Chapel',photos:[0,0,0],cameras:[]};
  const [row]=landmarkRows([a]);
  assert.equal(row.href,'asset.html?id='+id);
  assert.equal(row.scope.id,'sk.town');
  assert.equal(viewerKind({entry:{export:'unknown'}},a),'record');
  assert.equal(viewerKind({entry:{export:'buildChapel',module:'assets/architecture/chapel.js'}},a),'native');
  const activity={entry:{export:'studies',key:'hen'}};
  const study={lab:'life.html#1950'};
  assert.equal(viewerKind(activity,study),'study');
  assert.equal(studyRoute(activity,study),'life.html#1950/hen/body');
});

test('vehicle library entries inherit Motion without changing catalogue identities',()=>{
  for(const key of ['ro','rto','tr14','c734','s1203','wagon','handcart','roadster']){
    const asset={id:'object.vehicle.'+key,kind:'Objects',cameras:[]};
    const model={id:asset.id,entry:{export:'vehicle',key}};
    assert.equal(libraryKind(asset),'Vehicles');
    assert.equal(asset.kind,'Objects');
    const views=viewsFor(model,asset,defaults);
    for(const v of ['model','front','side','motion','rear','top','details','interactions','variants'])assert.ok(views.includes(v));
  }
  const other={id:'object.chair',kind:'Objects',cameras:[]};
  assert.equal(libraryKind(other),'Objects');
  assert.deepEqual(viewsFor({...other,entry:{export:'createAsset'},views:['motion']},other,defaults),['model','front','side']);
});

test('matching exposes the pose but never implies permission to load the original',async()=>{
  const {packViews}=await import('../tools/asset-evidence.mjs');
  const register={left:{frame:'asset',status:'fitted',source:'photo',pose:[0,1,2,0,0,35,0,0],actions:{Doors:1},notes:'private'}};
  function pack(lab){
    const refs=new Map([['photo',{row:{lab,source:'https://example.org/record',notes:'private'}}]]);
    const rows=[{id:'photo',use:'compare',camera:'left'}];
    return packViews(rows,register,refs)[0];
  }
  const local=pack();
  assert.deepEqual(local.view.pose,register.left.pose);
  assert.deepEqual(local.view.actions,{Doors:1});
  assert(!JSON.stringify(local).includes('private'));
  assert(!local.previewUrl&&!local.sourceUrl);
  assert(!pack({source:true}).previewUrl);
  assert.equal(pack({source:true,preview:'https://example.org/frame.jpg'}).previewUrl,'https://example.org/frame.jpg');
  assert.throws(()=>pack({source:true,preview:'file:///private.jpg'}),/Unsafe/);
});

test('unregistered assets cannot opt into photo comparison through a view list',()=>{
  const model={id:'sample',entry:{export:'other'},views:['compare']};
  for(const cameras of [[],[{id:'draft',url:null}]]){
    assert.deepEqual(viewsFor(model,{cameras},defaults),['model']);
  }
});

test('study comparisons retain the registered crop and only use licensed previews',async()=>{
  const {packStudyViews}=await import('../tools/asset-evidence.mjs');
  const camera={status:'fitted',source:'P1',width:800,height:600,original:[1600,2400],
    crop:[0,350,1600,1200],points:[[0,1,2,300,400]],pose:[0,0,0,0,0,30,0,0],notes:'private'};
  const row={use:'compare',id:'P1',camera:'A',thumbnailUrl:'https://example.org/photo.jpg'};
  const rows=[{...row,license:'CC BY-SA 4.0'}, {...row}, {...row,id:'P2'}, {...row,use:'support'}];
  packStudyViews(rows,{A:camera},'.');
  assert.deepEqual(rows[0].view.crop,camera.crop);
  assert.equal(rows[0].previewUrl,row.thumbnailUrl);
  assert.equal(rows[1].previewUrl,undefined);
  assert.deepEqual(rows[1].view,rows[0].view);
  assert(!rows[2].view&&!rows[3].view);
  assert(!JSON.stringify(rows).includes('private'));
});

test('review links always select the standard asset comparison with the exact camera',()=>{
  const link=new URL(comparisonLink('object.vehicle.octavia','rear-right',true),'https://example.org/');
  assert.equal(link.pathname,'/asset.html');
  assert.deepEqual(Object.fromEntries(link.searchParams),{
    id:'object.vehicle.octavia',view:'compare',camera:'rear-right',tab:'review',lang:'sk'
  });
});
