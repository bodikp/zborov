import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {runnerTile,scagliola,firedClay,pewTile,pierTile,stNicholasSurfaces,stElisabethSurfaces} from '../assets/materials/church.js';
import {naveLights} from '../assets/lighting/church.js';
import {buildStNicholasCoCathedral} from '../assets/architecture/po-mikulas.js';
import {stNicholasDetail} from '../assets/architecture/mikulas-detail.js';
import {wall} from '../assets/architecture/stonework.js';
import {span} from '../assets/materials/catalog.js';
import {parishCameras} from '../tools/parish-cameras.mjs';
import {art} from '../tools/church-artwork.mjs';

const read=site=>JSON.parse(readFileSync('places/sk/church-finishes/'+site+'.json'));

test('finish study keeps its 15 photo stations and 5 adjacent views distinct',()=>{
  const parish=parishCameras();
  for(const site of ['kosice','presov','zborov']){
    const {neutral,views}=read(site);
    for(const hash of Object.values(neutral))assert.match(hash,/^[0-9a-f]{64}$/);
    assert.equal(Object.values(views).filter(v=>v.inspection).length,site==='kosice'?1:2);
    const photos=Object.entries(views).filter(([,v])=>!v.inspection);
    assert.equal(photos.length,5);
    for(const inside of [true,false])assert.ok(photos.some(([,v])=>v.inside===inside));
    for(const [id,{camera:c,roles}] of photos){
      assert.ok(roles.includes('church'));
      assert.ok(c.fov>0&&c.fov<180&&c.aspect>0);
      assert.ok([...c.eye,...c.target].every(Number.isFinite));
      if(site==='zborov'){
        assert.deepEqual(c,parish[id].camera);
        assert.deepEqual(roles,[...parish[id].roles,'grade']);
      }
    }
    for(const {at,target,size,power,rgb} of naveLights(site)){
      assert.ok([...at,...target,...rgb].every(Number.isFinite));
      assert.notDeepEqual(at,target);
      assert.ok(size>0&&power>0);
    }
  }
});

test('published finish reviews account for both engines at every required station and lower sun',()=>{
  const root='places/sk/church-finishes';
  const lowSun={kosice:'KE-WM-11083245',presov:'E11',zborov:'LM-MARG-06'};
  const digest=/^[0-9a-f]{64}$/;
  for(const dir of readdirSync(root,{withFileTypes:true}).filter(d=>d.isDirectory())){
    const review=readFileSync(root+'/'+dir.name+'/README.md','utf8');
    const rows=[...review.matchAll(/^\| (\S+) \| (R[123]) \| (R[123]) \| (.+) \|$/gm)];
    const ledger=read(dir.name+'/manifest');
    const expected=new Set();
    assert.deepEqual(new Set(Object.keys(ledger)),new Set(Object.keys(lowSun)));
    for(const [site,id] of Object.entries(lowSun)){
      const {views}=read(site),{frames,sources}=ledger[site];
      const required=new Set([...Object.keys(views),id+'-late']);
      assert.deepEqual(new Set(Object.keys(frames)),required);
      for(const [key,frame] of Object.entries(frames)){
        assert.ok(!expected.has(key));
        expected.add(key);
        const source=key.replace(/-late$/,'');
        const station=views[source];
        assert.equal(frame.inside,station.inside);
        assert.equal(frame.photo,station.inspection?null:source);
        if(frame.photo)assert.match(sources[source].sha256,digest);
        for(const engine of ['webgl','cycles'])assert.match(frame[engine],digest);
      }
    }
    assert.equal(ledger.zborov.sources.M02.included,false);
    assert.equal(rows.length,expected.size);
    assert.deepEqual(new Set(rows.map(row=>row[1])),expected);
  }
});

test('woven, marbled, polished wood, carved stone and fired clay finishes are deterministic complete PBR tiles',()=>{
  for(const make of [runnerTile,scagliola,firedClay,pewTile,pierTile]){
    const tile=make(128);
    assert.deepEqual(tile.rgb,make(128).rgb);
    for(const name of ['rgb','normal','ormh']){
      assert.equal(tile[name].length,4*128**2);
      assert.ok(new Set(tile[name]).size>4);
    }
  }
});

test('Prešov preserves every quad and shades the five inlays and both pier paintings',()=>{
  let name,incoming,count=0,checks=0;
  const paintings=new Set();
  const collect={part(){},quad(key,colour,a,b,c,d,shade,along,metric){
    count++;
    for(const [i,point] of [a,b,c,d].entries())assert.equal(point,incoming[i]);
    if(key==='honed'&&colour===0x33363a&&[a,b,c,d].every(v=>Math.abs(v[1]-.24)<1e-6))checks++;
    if(name.endsWith('.north.arcade'))assert.notEqual(key,'bandStone');
    if(key.endsWith('Painting')){
      paintings.add(key);
      assert.ok(metric.flat().every(t=>t>0&&t<span/1000));
    }
  }};
  const painted=stNicholasSurfaces(collect);
  let original=0;
  buildStNicholasCoCathedral({part(id){name=id;painted.part(id)},quad(key,col,...args){
    original++;
    incoming=args;
    painted.quad(key,col,...args);
  }},stNicholasDetail());
  assert.equal(original,count);
  assert.equal(checks,50);
  assert.deepEqual(paintings,new Set(Object.keys(art.presov)));
});

test('Košice selects twelve separate painted fields only on the high altar',()=>{
  const frame=wall(65,-9.5,Math.PI/2),fields=new Set();
  const b=stElisabethSurfaces({part(){},quad(k,c,A,B,C,D,shade,along,metric){
    if(k!=='panelPainting')return;
    assert.ok(metric.flat().every(t=>t>0&&t<span/1000));
    fields.add(JSON.stringify(metric));
  }});
  for(const name of ['aisle.south.altar','choir.high-altar']){
    b.part('landmark.sk.kosice.ke-elisabeth.interior.'+name);
    for(const x of [-3.87,-2.73,2.73,3.87])for(const y of [4.4,6.08,7.76])
      b.quad('boards',0x51291b,frame(x-.495,y-.74,.26),frame(x+.495,y-.74,.26),
        frame(x+.495,y+.74,.26),frame(x-.495,y+.74,.26));
    assert.equal(fields.size,name.startsWith('aisle')?0:12);
  }
});


test('painted carving has finite relief on both sides of the medallion',()=>{
  const materials=new Set(),bounds=[Infinity,-Infinity];
  const b=stElisabethSurfaces({part(){},quad(){}});
  const f={ring(){},box(){},quad(k,col,...corners){
    materials.add(k);
    assert.ok(Number.isInteger(col));
    assert.equal(corners.length,4);
    for(const p of corners){
      assert.ok(p.every(Number.isFinite));
      bounds[0]=Math.min(bounds[0],p[2]);
      bounds[1]=Math.max(bounds[1],p[2]);
    }
  }};
  b.medallionGroup(f,6);
  assert.deepEqual(materials,new Set(['polychrome','burnishedSheet']));
  assert.ok(bounds[0]<-.3&&bounds[1]>.3);
});

test('the Prešov finish study covers the north return with pitched tiles',()=>{
  const corner=wall(0,-2.95,-.096)(4.6,17.7,-14);
  const sample=finishes=>{
    let part,count=0;
    buildStNicholasCoCathedral(stNicholasSurfaces({part(id){part=id},quad(key,c,a,b,d,e){
      if(!part.includes('.north.')||key!=='clay')return;
      assert.ok([a,b,d,e].flat().every(Number.isFinite));
      if([a,b,d,e].some(v=>v.every((x,i)=>Math.abs(x-corner[i])<1e-6)))count++;
    }}),stNicholasDetail({finishes}));
    return count;
  };
  assert.equal(sample(false),0);
  assert.equal(sample(true),2);
});

test('Prešov Calvary regions cover the complete Blender mesh without changing its faces',async()=>{
  const {vertices,indices,finishes}=await import('../assets/architecture/mikulas-calvary.js');
  const {furnishings}=await import('../assets/architecture/mikulas-interior.js');
  let end=0;
  for(const [offset,region] of finishes){
    assert.ok(offset>end&&offset%3===0&&region.length>0);
    end=offset;
  }
  assert.equal(end,indices.length);
  const colours=new Set(),surfaces=new Set();
  let calvary=false,i=0;
  furnishings({part(id){calvary=id.endsWith('.calvary');},quad(key,colour,a,b,c,d){
    if(!calvary||a===undefined||d!==c)return;
    assert.ok(Number.isInteger(colour));
    surfaces.add(key);colours.add(colour);
    for(const point of [a,b,c]){
      const [x,y,z]=vertices[indices[i++]];
      assert.deepEqual(point,[4.43+x/1000,8.627+y/1000,z/1000]);
    }
  }},false,true);
  assert.equal(i,indices.length);
  assert.equal(colours.size,new Set(finishes.map(r=>r[1])).size);
  assert.deepEqual(surfaces,new Set(['varnishedWood','polychrome','burnishedSheet']));
});

test('the Košice portal relief and jambs have finite, distinct carved poses',()=>{
  const {stoneFigure}=stElisabethSurfaces({part(){},quad(){}});
  const poses=new Set();
  for(const [pose,index] of [['lift',null],['reach',null],['seat',null],['saint',null],
      ['stand',-2],['stand',-1],['stand',0],['stand',1],['stand',2]]){
    let points=0,extent=0;
    function face(key,colour,...args){
      assert.equal(key,'carvedStone');
      assert.ok(Number.isInteger(colour));
      assert.ok(args.flat().every(Number.isFinite));
    }
    stoneFigure({box:face,ring:face,quad(key,colour,...args){
      face(key,colour,...args);
      for(const [x,y,z] of args){
        extent+=x*x+y*z;
        points++;
      }
    }},0,0,0,1,index<0?-1:1,pose,index);
    assert.ok(points>200);
    poses.add(extent);
  }
  assert.equal(poses.size,9);
});

test('carving smooths shared shallow seams while preserving hard creases and the source normals',async()=>{
  const {carvedNormals}=await import('../tools/church-normals.js');
  const {Float32BufferAttribute}=await import('three');
  const points=new Float32BufferAttribute([0,0,0,0,0,0,0,0,0,1,0,0],3);
  const normals=new Float32BufferAttribute([1,0,0,.8,.6,0,0,0,1,0,1,0],3);
  const source=normals.clone();
  const result=carvedNormals(points,normals);
  assert.deepEqual(normals.array,source.array);
  for(const i of [0,1]){
    assert.ok(Math.abs(result.getX(i)-3/Math.sqrt(10))<1e-6);
    assert.ok(Math.abs(result.getY(i)-1/Math.sqrt(10))<1e-6);
  }
  assert.deepEqual(result.array.slice(6),normals.array.slice(6));
});

test('Prešov separates the wrought grille, carved Calvary and dressed step faces',()=>{
  const surfaces=new Set();
  let part;
  const timber=new Set();
  let shafts=0;
  buildStNicholasCoCathedral(stNicholasSurfaces({part(id){part=id},quad(key,colour,...corners){
    if(part.endsWith('.pews'))timber.add(key);
    if(!/\.(north\.gate|north\.arcade|calvary|sanctuary)$/.test(part))return;
    const heights=corners.slice(0,4).map(p=>{
      assert.ok(p.every(Number.isFinite));
      return p[1];
    });
    const shaft=key==='pierLime'&&Math.max(...heights)<3.841&&Math.min(...heights)<Math.max(...heights);
    if(key==='pierLime'&&!shaft)assert.ok(!corners[6]);
    if(shaft){
      const uv=corners[6];
      assert.ok(uv.flat().every(Number.isFinite));
      // Adjacent facets must cross the wrap by one sector, never by
      // dragging a whole repeat across a sliver near the back of a shaft.
      const u=uv.map(p=>p[0]*1000/span);
      assert.ok(Math.abs(Math.max(...u)-Math.min(...u)-1/64)<1e-6);
      shafts++;
    }
    if(part.endsWith('.sanctuary')&&key==='limestoneFlags')
      assert.ok(Math.max(...heights)-Math.min(...heights)<.061);
    surfaces.add(key);
  }}),stNicholasDetail({finishes:true}));
  assert.deepEqual(timber,new Set(['pewWood']));
  assert.equal(shafts,4*64*10);
  for(const name of ['wroughtIron','riser','polychrome','limestoneFlags'])assert.ok(surfaces.has(name),name);
});
