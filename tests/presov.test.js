import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {Box3,Raycaster,Vector3} from 'three';
import {applyView} from '../packages/renderer/shot.js';
import {wall} from '../assets/architecture/stonework.js';
import {edge} from '../assets/architecture/presov-masonry.js';
import {compose,fronts,shots} from '../assets/scenes/presov.js';
import {lines} from '../places/sk/localities/presov/lines.js';

const data=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url)));
const scene=data('places/sk/localities/presov/worlds/2026/parts/hlavna/part.json');
const place='places/sk/localities/presov/';
const landmarks=['mikulas','palac','trojica'];

test('Hlavná uses its own parcel lines and the shared townhouse builders',()=>{
  const ids=new Map(scene.instances.map(a=>[a.id,a.asset]));
  assert.equal(ids.size,scene.instances.length);
  const placed=new Map();
  const s=compose({materials:false,placed:row=>placed.set(row.id,row)});
  s.dispose();
  assert.equal(fronts.length,28);
  for(const h of fronts){
    assert.equal(placed.get(h.id).key,h.type);
    assert.ok(h.line.flat().every(Number.isFinite));
  }
  for(const n of [80,'80A',81,82,83,84,85,87,88,90]){
    assert.deepEqual(fronts.find(h=>h.id==='po-'+n).line,lines[n].line);
  }
  assert.ok(!fronts.some(h=>h.id==='po-86'));
  for(const [a,b] of [[88,86],[86,84]]){
    const [u,v]=lines[a].line[1], [x,z]=lines[b].line[0];
    assert.ok(Math.hypot(x-u,z-v)<1,'check junction at '+a);
  }
});

test('Street stations link to local photographs and have individual landmark checks',()=>{
  const ids=new Set(data(place+'lab.json').photos);
  for(const [id,shot] of Object.entries(shots)){
    assert.ok([...shot.eye,...shot.target,shot.fov].every(Number.isFinite));
    assert.ok(0<shot.fov&&shot.fov<120);
    assert.ok(ids.has('PO-WM-'+shot.ref),id);
  }
  for(const id of landmarks){
    const views=Object.values(shots).filter(s=>s.title===shots[id].title||(id==='trojica'&&s===shots.passage));
    assert.ok(new Set(views.map(s=>s.eye.join(','))).size>=4);
    const {sources}=data(place+'landmarks/'+id+'/2026/evidence.json');
    const controls=sources.filter(s=>s.use==='independent-check');
    assert.ok(controls.some(s=>ids.has(s.id)));
    for(const s of controls)assert.ok(!views.some(v=>'PO-WM-'+v.ref===s.id));
  }
});

test('Presov layers have finite surfaces, contact with street and separate identities',()=>{
  const {group,parts,reflections,foliage,dispose}=compose({materials:false});
  try{
    assert.equal(group.children.length,6);
    assert.equal(parts.Trees.children.length,30);
    const trees=parts.Trees.children;
    const leaves=()=>trees.map(tree=>tree.getObjectByName('Leaves').geometry);
    const full=leaves(),size=gs=>gs.reduce((n,g)=>n+g.index.count,0);
    foliage.select();
    const proxies=leaves();
    assert.equal(new Set(proxies).size,3);
    assert.ok(size(proxies)<size(full)/6);
    for(const g of new Set(proxies)){
      assert.ok(g.attributes.position.array.every(Number.isFinite));
      assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
    }
    // Every approach gets fine foliage, including outside the static study.
    const base=[];
    for(const [i,tree] of trees.entries()){
      const position=tree.position.clone();
      position.y+=34;
      foliage.select({position,fov:50});
      base.push(leaves()[i]);
      foliage.select({position:tree.position,fov:50});
      const near=leaves()[i];
      assert.ok(near.index.count>base[i].index.count);
      assert.ok(near.index.count>=full[i].index.count);
    }
    foliage.dispose();
    assert.ok(leaves().every((g,i)=>g===base[i]));
    assert.equal(reflections.length,3);
    assert.equal(new Set(reflections.map(r=>r.mesh.parent.userData.assetId)).size,3);
    for(const {mesh,eye} of reflections){
      assert.match(mesh.name,/ · glass$/);
      assert.ok(eye.every(Number.isFinite));
      const palace=mesh.parent.userData.assetId==='landmark.sk.presov.palac';
      assert.deepEqual([mesh.material.roughness,mesh.material.metalness],palace?[.102,.41]:[.154,.23]);
    }
    // The park camera should see the group above the basin, not a tree.
    group.updateMatrixWorld(true);
    const start=new Vector3(...shots.fountain.eye);
    const dir=new Vector3(49.7,2.94,86.61).sub(start).normalize();
    const hit=new Raycaster(start,dir,0,8).intersectObject(group,true)[0];
    assert.equal(hit?.object.name,'Hlavná · carvedStone');
    assert.ok(hit.distance>5.9);
    // The wet mound must meet the water. Trace the outer basin in
    // several directions to catch open seams or an exposed park surface.
    const pond=group.getObjectByName('Hlavná · basinWater');
    const rocks=group.getObjectByName('Hlavná · wetRock');
    assert.ok(pond&&rocks);
    for(let i=0;i<32;i++){
      const angle=i*Math.PI/16;
      const origin=new Vector3(49.7+2.42*Math.cos(angle),2,86.61+2.42*Math.sin(angle));
      const surface=new Raycaster(origin,new Vector3(0,-1,0)).intersectObject(pond)[0];
      assert.ok(surface&&Math.abs(surface.point.y-.55)<.01);
    }
    const boundsRock=new Box3().setFromObject(rocks);
    assert.ok(boundsRock.min.y<.55&&boundsRock.max.y>1.5);
    const geometries=new Set();
    group.traverse(o=>{
      if(!o.isMesh||geometries.has(o.geometry))return;
      geometries.add(o.geometry);
      for(const name of ['position','normal','uv']){
        const attr=o.geometry.attributes[name];
        if(attr)assert.ok(attr.array.every(Number.isFinite),o.name+' '+name);
      }
    });
    const bounds=new Map();
    for(const id of landmarks){
      const key='landmark.sk.presov.'+id;
      const layer=group.children.find(o=>o.userData.assetId===key);
      assert.ok(layer&&scene.instances.some(i=>i.asset===key));
      const box=new Box3().setFromObject(layer);
      assert.ok(box.min.y<=.2&&box.min.y>=-.5&&box.max.y>12);
      for(const other of bounds.values())assert.ok(!other.intersectsBox(box));
      bounds.set(id,box);
    }
    assert.ok(bounds.get('mikulas').max.y>bounds.get('trojica').max.y);
  }finally{dispose()}
});

test('Photo fittings reproduce the registered controls and independent point errors',async()=>{
  const {shots:views}=await import('../tools/presov-plates.mjs');
  const {PerspectiveCamera,Vector3}=await import('three');
  for(const id of landmarks){
    const dir=place+'landmarks/'+id+'/2026/';
    const sources=data(dir+'evidence.json').sources;
    const registers=Object.entries(data(dir+'cameras.json'));
    assert.ok(registers.length>0);
    for(const [name,r] of registers){
      const v=views[name];
      assert.equal(r.asset,'landmark.sk.presov.'+id);
      assert.ok(sources.some(s=>s.id===r.source&&s.camera===name&&s.use==='compare'));
      assert.ok(r.points.length>=6&&r.checks.length>=3);
      assert.equal(r.fitCount,r.points.length);
      assert.equal(r.checkCount,r.checks.length);
      assert.equal(r.width/r.height,r.aspect);
      const camera=new PerspectiveCamera(v.fov,r.aspect,.075,800);
      applyView(camera,v,r.width,r.height);
      assert.deepEqual([v.shift,v.roll],r.pose.slice(6));
      assert.equal(scene.views.find(row=>row.id===name)?.definition,dir+'cameras.json#'+name);
      const crop=v.fit.cropY;
      assert.equal(crop?.scale??1,r.original[1]/r.crop[3]);
      assert.equal(crop?.top??0,r.crop[1]/r.crop[3]);
      function error(rows){
        let total=0;
        for(const [x,y,z,u,w] of rows){
          const p=new Vector3(x,y,z).project(camera);
          assert.ok(p.z<1&&p.z>-1);
          total+=Math.hypot((1+p.x)*r.width/2-u,(1-p.y)*r.height/2-w);
        }
        return total*100/(r.width*rows.length);
      }
      assert.ok(Math.abs(error(r.points)-r.fitPercent)<.0001);
      assert.ok(Math.abs(error(r.checks)-r.checkPercent)<.0001);
    }
  }
});

test('Street entrances are clear of continuous plinths and misplaced cellar vents',async()=>{
  const {group,dispose}=compose({materials:false});
  try{
    group.updateMatrixWorld(true);
    // Probe along the facade normal near the foot of the door and at both
    // cap heights. The nearest face must be the door or its fitted grille.
    // Low residuals can still place the eye inside an adjacent building.
    const {shots:views}=await import('../tools/presov-plates.mjs');
    for(const [name,id,target] of [
      ['PO-S','mikulas',wall(0,-2.95,-.096)(13.21,30.24,-1.1)],
      ['PO-T','trojica',wall(-6.67,-68.49,-.361)(0,14.45,38.3)],
      ['PO-M','mikulas',wall(0,-2.95,-.096)(-5.27,1.61,17.91)],
      ['PO-L','trojica',wall(-6.67,-68.49,-.361)(-10.6,1.63,18.125)]
    ]){
      const eye=new Vector3(...views[name].eye),ray=new Vector3(...target).sub(eye);
      const hits=new Raycaster(eye,ray.normalize()).intersectObject(group,true);
      assert.equal(hits[0]?.object.parent.userData.assetId,'landmark.sk.presov.'+id,name);
    }
    // The historic tablet is on the north edge, not the school side.
    const north=wall(-6.67,-68.49,-.361);
    assert.equal(shots.dedication.ref,8532751);
    const marker=new Vector3(-7.81,0,-68.23);
    assert.ok(marker.distanceTo(new Vector3(...north(-1.16,0,0)))<.18);
    for(const [y,material] of [[.281,'varnishedWood'],[1.73,'varnishedWood'],[3.903,'carvedStone'],[4.92,'carvedStone']]){
      const from=new Vector3(...shots.dedication.eye);
      const target=new Vector3(...north(-1.16+(y<3?.33:0),y,0));
      const first=new Raycaster(from,target.sub(from).normalize()).intersectObject(group,true)[0];
      assert.equal(first.object.parent.userData.assetId,'landmark.sk.presov.trojica');
      assert.ok(first.object.name.endsWith(' · '+material)||y>3&&first.object.name.endsWith(' · burnishedSheet'),first.object.name);
    }
    const entrances=[
      // Both lateral vestibule doors face buttresses just across the passage.
      ...[-1,1].map(s=>['mikulas',wall(0,-2.95,-.096),wall(-5.56+s*1.65,-14.67,-s*Math.PI/2),.28,[.43,1.06,1.61],.9]),
      ['palac',edge(...lines[86].line),wall(7.03,0),.31,[.34,.51]],
      ['trojica',wall(-6.67,-68.49,-.361),wall(-10.6,18.125,Math.PI/2),.27,[.43,.99]]
    ];
    for(const [id,project,local,x,heights,reach=3] of entrances){
      const asset=group.children.find(o=>o.userData.assetId==='landmark.sk.presov.'+id);
      for(const y of heights)for(const side of [-1,1]){
        const point=d=>new Vector3(...project(...local(side*x,y,d)));
        const start=point(reach),direction=point(-1).sub(start).normalize();
        const hit=new Raycaster(start,direction,0,reach+1).intersectObject(asset,true)[0];
        const detail=id+' door at '+side*x+', '+y;
        assert.ok(hit,detail);
        assert.match(hit.object.name,id==='palac'?/ · varnishedWood$/:/ · boards$/,detail+' obstructed by '+hit.object.name);
      }
    }
  }finally{dispose()}
});

test('Hlavná 86 has seven attic vents, recessed bay lights and two different wall signs',()=>{
  const {group,dispose}=compose({materials:false});
  try{
    group.updateMatrixWorld(true);
    const palace=group.children.find(o=>o.userData.assetId==='landmark.sk.presov.palac');
    const [a,b]=lines[86].line,project=edge(a,b);
    const width=Math.hypot(b[0]-a[0],b[1]-a[1]);
    function surface(x,y){
      const from=new Vector3(...project(x,y,3));
      const d=new Vector3(...project(x,y,-1)).sub(from).normalize();
      const hit=new Raycaster(from,d,0,4).intersectObject(palace,true)[0];
      assert.ok(hit,'Open surface at '+x+', '+y);
      return {key:hit.object.name.split(' · ').at(-1),z:3-hit.distance,uv:hit.uv};
    }
    for(let i=0;i<9;i++){
      const mid=(i+.5)*width/9;
      assert.equal(surface(mid,11.64).key,i===0||i===8?'skim':'boards');
      for(const side of [-1,1])assert.equal(surface(mid+side*.612,11.64).key,'skim');
    }
    for(const x of [2.12,11.08,15.76]){
      for(const side of [-1,1]){
        // The recessed frieze has to meet at the projecting mitre.
        const fold=surface(x+side*.846,5.349);
        assert.equal(fold.key,'skim');
        assert.ok(fold.z>.88);
        const glass=surface(x+side*.334,6.3);
        assert.equal(glass.key,'glass');
        assert.ok(glass.z>.65&&glass.z<.72);
        assert.ok(surface(x+side*.085,6.3).z-glass.z>.1);
      }
    }
    for(const x of [6.013,6.699,7.385,13.04,13.723]){
      const glass=surface(x,6.3);
      assert.equal(glass.key,'glass');
      assert.ok(glass.z<-.10);
    }
    for(const y of [2.062,2.481])assert.equal(surface(4.914,y).key,'castBronze');
    assert.equal(surface(4.914,2.274).key,'render');
    assert.equal(surface(9.47,2.55).key,'burnishedSheet');
    assert.equal(surface(9.324,3.38).key,'skim');
    for(const x of [4.788,5.054])assert.equal(surface(x,3.29).key,'skim');
    const panel=surface(7.03,1.84);
    assert.equal(panel.key,'metal');
    assert.ok(panel.z<-.18&&panel.z>-.27);
    assert.ok(surface(7.03+.446,1.926).z>panel.z+.14);
    // Check the glass between the diamonds and the relief of a central tie.
    const tie=surface(7.03, .863+.182*3.04),pane=surface(7.03,1.28);
    assert.equal(tie.key,'metal');
    assert.equal(pane.key,'glass');
    assert.ok(tie.z-pane.z>.04);
    const stud=surface(7.03+.521,2.43);
    assert.equal(stud.key,'metal');
    assert.ok(stud.z-surface(7.03+.521,2.36).z>.016);
    for(const dx of [.55,.876]){
      const a=surface(7.03+dx,1.4),b=surface(7.03+dx,2.26);
      assert.ok(b.uv.x>a.uv.x&&Math.abs(a.uv.y-b.uv.y)<1e-5);
    }
    // The lower nosing projects past its riser and the top step sits behind it.
    assert.ok(surface(7.25,.18).z>surface(7.25,.10).z+.007);
    assert.ok(surface(7.25,.18).z>surface(7.25,.31).z+.38);
    assert.equal(surface(9.01,2.834).key,'render');
    // The grain runs along U. Check the final UVs after both local
    // transforms and the street's wall-weathering adapter.
    for(const s of [-1,1]){
      const x=7.03+s*.876;
      const lo=surface(x,1.52),hi=surface(x,2.18);
      assert.equal(lo.key,'varnishedWood');
      assert.equal(hi.key,lo.key);
      assert.ok(hi.uv.x>lo.uv.x&&Math.abs(hi.uv.y-lo.uv.y)<1e-5);
      assert.equal(surface(7.03+s*1.36,.11).key,'carvedStone');
    }
    const [n,p]=lines[84].line,mid=Math.hypot(p[0]-n[0],p[1]-n[1])/2;
    const frame=edge(n,p),row=group.getObjectByName('Street fronts');
    // The street should be visible through both mouths of the carriage
    // arch and remain open beyond its eastern exit.
    const house=fronts.find(h=>h.id==='po-80'),arch=edge(...house.line);
    // Metodova, mapped centreline at the front and rear faces of Sedria.
    assert.ok(new Vector3(...arch(house.passage.from,0,0)).distanceTo(new Vector3(68.34,0,30.05))<.04);
    assert.ok(new Vector3(...arch(house.passage.to,0,-house.depth)).distanceTo(new Vector3(80.89,0,23.82))<.04);
    assert.equal(fronts.find(h=>h.id==='po-80A').bays,4);
    const start=new Vector3(...arch(house.passage.from,1.5,1));
    const direction=new Vector3(...arch(house.passage.to,1.5,-house.depth)).sub(start).normalize();
    const road=new Raycaster(start,direction,0,house.depth+13).intersectObject(row,true);
    assert.equal(road.length,0,'Blocked Metodova');
    function hit84(x,y){
      const from=new Vector3(...frame(x,y,1));
      const d=new Vector3(...frame(x,y,0)).sub(from).normalize();
      return new Raycaster(from,d,0,1.5).intersectObject(row,true)[0];
    }
    for(const y of [10.52,11.04,11.74,13.8]){
      assert.ok(!hit84(mid,y),'Blocked opening at No. 84, height '+y);
      assert.ok(hit84(mid-.71,y)&&hit84(mid+.71,y));
    }
    assert.ok(hit84(mid,13.24));
    function plasterTint(y){
      const {object,face,barycoord}=hit84(mid-1,y);
      const rgb=object.geometry.attributes.color;
      return rgb.getX(face.a)*barycoord.x+rgb.getX(face.b)*barycoord.y+rgb.getX(face.c)*barycoord.z;
    }
    for(const y of [13.637,13.964]){
      assert.ok(Math.abs(plasterTint(y-.01)-plasterTint(y+.01))<.01,'Seam beside upper slot');
    }
  }finally{dispose()}
});

test('Prešov paving, fountain and wall finishes retain metre scale and coherent normal and relief maps',async()=>{
  const {fountainTile}=await import('../assets/materials/fountain.js');
  const {mineralTile,squareSetts,clayCourses}=await import('../assets/materials/mineral-surfaces.js');
  for(const [generate,scale] of [
    [n=>fountainTile(true,n),3.2],[n=>fountainTile(false,n),.88],
    [n=>mineralTile(false,n,true),1.2],[clayCourses,6],[squareSetts,6],[n=>mineralTile(true,n),4.8],[n=>mineralTile(false,n),6]]){
    const {n,rgb,normal,ormh,extent}=generate(128);
    assert.equal(extent,scale);
    assert.deepEqual(rgb,generate(n).rgb);
    let slopes=0;
    for(let i=0;i<4*n*n;i+=4){
      assert.equal(rgb[i+3],255);
      assert.equal(ormh[i+3],255);
      const length=Math.hypot(normal[i]-128,normal[i+1]-128,normal[i+2]-128);
      assert.ok(Math.abs(length-127)<1);
      if(normal[i]!==128||normal[i+1]!==128)slopes++;
    }
    assert.ok(slopes>n*n*.1);
  }
});
