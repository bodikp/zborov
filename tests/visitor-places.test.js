import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {visitorPlan} from '../tools/visitor-plan.mjs';
import {resolveWorld} from '../tools/reconstruction.mjs';

test('each visitor page links to three distinct places and keeps its own eras',t=>{
  const dir=mkdtempSync(join(tmpdir(),'visitor-places-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  writeFileSync(join(dir,'index.html'),readFileSync('apps/visitor/ui.html'));
  execFileSync(process.execPath,['tools/build-presov.mjs',dir,'--visitor'],{stdio:'inherit'});
  const links=[['./','Zborov'],['kosice-visit.html','Košice'],['presov-visit.html','Prešov']];
  for(const [href] of links){
    const html=readFileSync(join(dir,href==='./'?'index.html':href),'utf8');
    const select=html.match(/id="visitPlace"[^>]*>(.*?)<\/select>/)[1];
    const options=[...select.matchAll(/<option value="([^"]+)"( selected)?>([^<]+)</g)];
    assert.deepEqual(options.map(m=>[m[1],m[3]]),links);
    assert.deepEqual(options.filter(m=>m[2]).map(m=>m[1]),[href]);
    if(href==='./'){
      for(const {button,year} of visitorPlan('sk.zborov').eras)
        assert.ok(html.includes('id="'+button+'">'+year+'</button>'));
    }else{
      const id=href.split('-')[0];
      const {era}=resolveWorld('sk.'+id+'@2026');
      assert.ok(html.includes('disabled><option>'+era+'</option></select>'));
      assert.ok(html.includes('src="'+id+'-visit.js"'));
    }
  }
});
