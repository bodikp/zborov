import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ShaderLib} from 'three';
import {vehicle} from '../assets/vehicles/transport.js';
import {equipment} from '../assets/vehicles/options.js';
import {applyVisibility,vehicleVisibility} from '../apps/asset-lab/vehicle-light.js';

for(const key of ['ro','octavia','carriage']){
  test(key+' visibility fits the rig without shading glass or replacing direct light',()=>{
    const root=vehicle(key,true);
    const kit=equipment(root);
    if(kit.actions.includes('Doors'))kit.set('Doors',1);
    const bytes=new Uint8Array(readFileSync(new URL('../assets/lighting/'+key+'.ao',import.meta.url)));
    assert.equal(applyVisibility(root,null),false);
    assert.equal(applyVisibility(root,bytes.subarray(1)),false);
    assert.ok(root.children.every(m=>!m.geometry.attributes.skyVisibility));
    assert.equal(applyVisibility(root,bytes),true);
    let offset=0;
    for(const m of root.children){
      const {skyVisibility:attr,position}=m.geometry.attributes;
      if(m.material.transparent||!m.visible){
        assert.equal(attr,undefined);
        continue;
      }
      assert.equal(attr.count,position.count);
      assert.equal(attr.normalized,true);
      assert.equal(attr.array.byteOffset,offset);
      offset+=attr.count;
      const shader={...ShaderLib.standard};
      m.material.onBeforeCompile(shader);
      assert.match(shader.vertexShader,/vSkyVisibility = skyVisibility/);
      assert.match(shader.fragmentShader,/indirectDiffuse \*= visibility/);
      assert.doesNotMatch(shader.fragmentShader,/directLight \*=/);
    }
    assert.equal(offset,bytes.length);
    assert.ok(bytes.some(x=>x<60)&&bytes.some(x=>x>240));
  });
}

test('fleet models without a visibility bake need no download',async()=>{
  assert.equal(await vehicleVisibility('tatra'),null);
});
