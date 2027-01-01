import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {buildVisits,catalogue,picker} from '../tools/build-visits.mjs';
import visits from '../apps/visitor/places.json' with {type:'json'};

const dlhaLuka=visits.find(row=>row.place==='sk.dlha-luka');

test('Dlhá Lúka has its own 2026 visit and overview in the shared place menu',async t=>{
  assert.deepEqual(dlhaLuka?.eras,[2026]);
  assert.equal(dlhaLuka.overview,true);
  const dir=mkdtempSync(join(tmpdir(),'visitor-places-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  writeFileSync(join(dir,'index.html'),readFileSync('apps/visitor/ui.html'));
  await buildVisits(dir);
  const first=readFileSync(join(dir,'index.html'),'utf8');
  await buildVisits(dir);
  assert.equal(readFileSync(join(dir,'index.html'),'utf8'),first);
  for(const kind of ['lime','birch','pear','apple','cherry','spruce'])
    for(const layer of ['bark','blade','crown','medium-crown','large-crown']){
      const name=kind+'-'+layer+'.webp';
      assert.ok(readFileSync(join(dir,'street',name)).length>0,name);
    }
  const places=catalogue(visits);
  assert.equal(places.find(p=>p.place===dlhaLuka.place).href,'dlha-luka-visit.html');
  for(const place of places){
    const html=readFileSync(join(dir,place.home?'index.html':place.href),'utf8');
    for(const id of ['fly','walk','run','rise','sink'])
      assert.equal(html.split('id="'+id+'"').length,2,place.name+' '+id);
    const select=html.match(/id="visitPlace"[^>]*>(.*?)<\/select>/)[1];
    const options=[...select.matchAll(/<option value="([^"]+)"( selected)?>([^<]+)</g)];
    assert.deepEqual(options.map(m=>[m[1],m[3]]),places.map(p=>[p.href,p.name]));
    assert.deepEqual(options.filter(m=>m[2]).map(m=>m[1]),[place.href]);
    const era=html.match(/id="era"[^>]*>(.*?)<\/div>/)[1];
    assert.deepEqual([...era.matchAll(/>(\d+)<\/button>/g)].map(m=>+m[1]),place.eras);
    if(place.home){
      for(const v of place.versions)assert.ok(era.includes('id="'+v.button+'"'));
    }else{
      assert.equal(html.includes('id="overview"'),!!place.overview);
      assert.ok(html.includes('src="'+place.href.replace('.html','.js')+'"'));
      assert.ok(html.includes(place.source));
      assert.doesNotMatch(html,/%%[A-Z]+%%/);
    }
  }
});

test('street eras keep the main URL and link to the other dated bundle',()=>{
  const rows=[visits.find(p=>p.home),{...dlhaLuka,eras:[1955,2026]}];
  const places=catalogue(rows,key=>({era:key.split('@')[1],defaults:{visitor:'test.js'}}));
  const p=places[1];
  assert.equal(p.href,'dlha-luka-visit.html');
  assert.match(picker(places,p,p.versions[1]),/data-href="dlha-luka-visit-1955.html">1955/);
  assert.match(picker(places,p,p.versions[0]),/data-href="dlha-luka-visit.html">2026/);
  assert.throws(()=>catalogue([...visits,visits[1]]),/duplicate/i);
});
