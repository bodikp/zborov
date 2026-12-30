// Verify glass and mirror ownership in the actual parked exports.
import assert from 'node:assert/strict';
import {parked} from './parked.mjs';

for(const key of ['fabia','kodiaq','sprinter','t5']){
  const car=parked(process.argv[2],key);
  const glass=car.children.filter(m=>m.material.name==='safety glass');
  const doors=key==='sprinter'?['Front doors']:['Front doors',key==='t5'?'Sliding door':'Rear doors'];
  for(const door of doors){
    const panes=glass.filter(m=>m.userData.joint?.startsWith(door+':'));
    assert.equal(panes.length,2,key+' '+door);
    for(const m of panes)assert.ok(m.geometry.attributes.position.count>=825);
  }
  if(key!=='sprinter'){
    const mirrors=car.children.filter(m=>m.material.name==='chrome'&&m.userData.joint?.startsWith('Front doors:'));
    assert.equal(mirrors.length,2);
  }
  if(key==='t5'){
    const fixed=glass.filter(m=>!m.userData.joint);
    for(const sign of [-1,1]){
      const samples=[];
      for(let j=0;j<7;j++){
        const x=-2.05+.15*j;
        let low=Infinity;
        for(const m of fixed){
          const p=m.geometry.attributes.position;
          for(let i=0;i<p.count;i++)if(sign*p.getZ(i)>.5&&Math.abs(p.getX(i)-x)<.075)low=Math.min(low,p.getY(i));
        }
        assert.ok(Number.isFinite(low));
        samples.push(low);
      }
      const rise=Math.max(...samples)-Math.min(...samples);
      console.log('T5 quarter glass height range (mm)',(1000*rise).toFixed(1));
      assert.ok(rise<.015);
    }
  }
  console.log(key,'side glazing OK');
}
