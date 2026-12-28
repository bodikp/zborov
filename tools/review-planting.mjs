// Render the actual Lab viewer offline. Instrument its first submitted frame
// in the test browser only. Never ship the scene exporter or a second viewer.
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {resolve,join,sep} from 'node:path';
import {appendFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {cameras} from '../assets/scenes/viewpoints.js';
import {studies as scenes, studyLayout} from './planting-coverage.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve('dist'),out=resolve('exports/planting');
const shot=process.argv.find(a=>a.startsWith('--shot='))?.split('=')[1]??'wide';
assert(['close','walk','wide'].includes(shot));
const profile=process.argv.find(a=>a.startsWith('--profile='))?.split('=')[1]??'balanced';
assert(['light','balanced','crisp'].includes(profile));
const selected=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const frames=Number(process.argv.find(a=>a.startsWith('--frames='))?.split('=')[1]??0);
assert(Number.isInteger(frames)&&frames>=0&&frames<=120);
const cycles=process.argv.includes('--cycles');
const classic=process.argv.includes('--classic');
const offCameraMargin=Number(process.argv.find(a=>a.startsWith('--margin='))?.split('=')[1]??12);
assert(Number.isFinite(offCameraMargin)&&offCameraMargin>=0);
if(classic)assert(selected.length && selected.every(id=>['garden','orchard'].includes(id)));
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  for(const id of selected.length?selected:scenes){
    assert(scenes.includes(id));
    const pose=cameras(studyLayout(id))[shot];
    const stem=[id,frames?'perf':'',classic?'classic':'',shot==='wide'?'':shot,profile==='balanced'?'':profile].filter(Boolean).join('-');
    const page=await browser.newPage({viewport:{width:1100,height:700}});
    const tmp=mkdtempSync(join(out,'transfer-'));
    try{
      const errors=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))});
      await page.exposeFunction('saveMesh',(name,b64)=>{
        assert(/^(scene[.]bin|[0-9]+[.]png)$/.test(name));
        appendFileSync(join(tmp,name),Buffer.from(b64,'base64'));
      });
      await page.route('**/*',route=>{
        const u=new URL(route.request().url());
        const f=resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));
        if(u.origin!=='http://lab.test'||!f.startsWith(root+sep))return route.abort();
        if(u.pathname==='/renderer/cycles-scene.js')
          return route.fulfill({path:resolve('packages/renderer/cycles-scene.js')});
        if(!existsSync(f))return route.abort();
        if(u.pathname!=='/viewer.js')return route.fulfill({path:f});
        const src=readFileSync(f,'utf8')
          .replace('function render(time, measured = false, freezeGrass = false) {','$& state.wind=0;');
        const present='output = present(renderer,scene,camera,!!world);';
        assert(src.includes(present)&&src.includes('wind: 0.27'));
        return route.fulfill({contentType:'text/javascript',body:src.replace('wind: 0.27','wind: 0').replace(present,present+`
          if(world && !window.capture && !world.trees.pending){
            window.capture={id:entry.id,mode:plot()?state.mode:undefined,eye:camera.position.toArray(),target:orbit.target.toArray(),fov:camera.fov, size:[canvas.width,canvas.height], wind:state.wind,
              triangles:renderer.info.render.triangles, calls:renderer.info.render.calls,
              image:canvas.toDataURL()};
            window.measurePlanting=n=>{
              const gl=renderer.getContext(),pixel=new Uint8Array(4);
              const times=[];
              for(let i=0;i<n;i++){
                const start=performance.now();
                const counters=world.update(camera,0,state,false);
                renderer.info.reset();
                present(renderer,scene,camera,true);
                gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
                times.push({ms:performance.now()-start,triangles:renderer.info.render.triangles,
                  calls:renderer.info.render.calls,ground:world.field.stats.triangles,
                  leaves:counters.canopy?.leafTris});
              }
              return times;
            };
            window.transfer=async()=>{
              const {exportScene}=await import('./renderer/cycles-scene.js');
              return exportScene({scene,camera,renderer},window.saveMesh);
            };
          }`)});
      });
      await page.goto('http://lab.test/?profile='+profile+'#scenes/'+id+'/orbit/pose-'+shot+(classic?'/classic':''),{timeout:600000});
      await page.waitForFunction(()=>!!window.capture,null,{timeout:600000});
      const {image,...report}=await page.evaluate(()=>window.capture);
      Object.assign(report,{profile,shot});
      if(frames)report.frames=await page.evaluate(n=>window.measurePlanting(n),frames);
      assert.equal(report.id,id);
      if(classic)assert.equal(report.mode,'classic');
      assert.equal(await page.locator('#scenePose [aria-pressed=true]').getAttribute('data-value'),shot);
      assert(report.eye.every((x,i)=>Math.abs(x-pose[i])<.001),'Camera moved off preset');
      assert(report.target.every((x,i)=>Math.abs(x-pose[i+3])<.001),'Target moved off preset');
      assert.equal(report.wind,0);
      assert(report.triangles>1000);
      assert.deepEqual(errors,[]);
      writeFileSync(join(out,stem+'-live.png'),Buffer.from(image.split(',')[1],'base64'));
      console.log(id,report);
      if(cycles){
        const job=await page.evaluate(()=>window.transfer());
        console.log('Transfer',job.groups.length,job.skipped);
        writeFileSync(join(tmp,'scene.json'),JSON.stringify({...job,size:report.size,offCameraMargin}));
        await page.close();
        execFileSync(process.env.BLENDER||'blender',['-b','--factory-startup','--python-exit-code','1',
          '-P','tools/render-transfer.py','--',tmp,join(out,stem+'-cycles.png')],{stdio:'inherit'});
        report.offCameraMargin=offCameraMargin;
        report.cycles=JSON.parse(readFileSync(join(tmp,'checks.json')));
      }
      writeFileSync(join(out,stem+'.json'),JSON.stringify(report,null,2));
    }finally{
      if(!page.isClosed())await page.close();
      rmSync(tmp,{recursive:true,force:true});
    }
  }
}finally{await browser.close()}
