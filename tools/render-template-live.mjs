// Offline WebGL fixture. Bundle the same scene, OrbitControls and renderer
// as the Lab, without a server, photo requests or a UI session.
import {build} from 'esbuild';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import {familyViews} from '../assets/scenes/house-row.js';
import {snpViews} from '../assets/scenes/snp.js';
import {studies as propertyViews} from '../assets/scenes/property-studies.js';

// Optional QA dependency, supplied by the render worker.
const {chromium}=createRequire(import.meta.url)('playwright');
const cameras={...snpViews,...familyViews,...propertyViews};
const keys=process.argv[2]==='--properties'?Object.keys(propertyViews):process.argv.length>2?process.argv.slice(2):Object.keys(familyViews);
for(const key of keys)assert(Object.hasOwn(cameras,key));
const dir=resolve('exports/template-live');
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  const result=await build({
    stdin:{contents:`
      import {orbit} from './apps/asset-lab/survey-orbit.js';
      globalThis.renderStudy=key=>{
        const canvas=document.createElement('canvas');
        canvas.width=840;canvas.height=630;
        const controller=orbit(canvas,key);
        try{
          controller.reset();
          return {data:canvas.toDataURL('image/jpeg',.96),pose:controller.report()};
        }finally{controller.release()}
      };
    `,resolveDir:process.cwd()},
    plugins:[{name:'lab-paths',setup(builder){
      builder.onResolve({filter:/^\.\/vendor\/OrbitControls\.js$/},()=>({path:resolve('node_modules/three/examples/jsm/controls/OrbitControls.js')}));
      builder.onResolve({filter:/^\.\/assets\//},({path})=>({path:resolve(path)}));
    }}],bundle:true,format:'iife',write:false
  });
  const page=await browser.newPage({offline:true});
  page.on('pageerror',e=>console.error(e));
  await page.addScriptTag({content:result.outputFiles[0].text});
  for(const key of keys){
    const {data,pose}=await page.evaluate(k=>globalThis.renderStudy(k),key);
    const expected=cameras[key];
    assert(pose.target.every((x,i)=>Math.abs(x-expected.target[i])<1e-6),key+' target');
    assert(pose.eye.every((x,i)=>Math.abs(x-expected.eye[i])<1e-6),key+' eye');
    assert.equal(pose.fov,expected.fov);
    const jpeg=Buffer.from(data.split(',')[1],'base64');
    assert(jpeg.length>20000,key+' empty frame');
    writeFileSync(join(dir,key+'.jpg'),jpeg);
    console.log(key,pose.triangles,pose.calls,pose.textureBytes,jpeg.length);
  }
}finally{await browser.close()}
