// Exercise the built Lab's production viewer without adding another viewer.
// These synchronous samples include GPU completion. Use Benchmark walk on
// the target device for real presentation intervals and sustained FPS.
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import assert from 'node:assert/strict';
import {resolve,sep} from 'node:path';
import {existsSync} from 'node:fs';

const root=resolve('dist');
const profile=process.argv[2]??'balanced';
assert(['light','balanced','crisp'].includes(profile));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:640,height:400}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
  page.setDefaultTimeout(300000);
  await page.route('**/*',route=>{
    const u=new URL(route.request().url());
    const path=resolve(root,'.'+u.pathname);
    return u.origin==='https://lab.test'&&path.startsWith(root+sep)&&existsSync(path)
      ?route.fulfill({path}):route.abort();
  });
  await page.goto('https://lab.test/production.html?test=1&station=183#duklianska');
  await page.waitForFunction(()=>document.querySelector('#measure').onclick&&document.querySelector('#station').oninput);
  assert(await page.isChecked('#planting'));
  const result=await page.evaluate(async profile=>{
    const el=id=>document.getElementById(id);
    el('quality').value=profile;
    el('quality').onchange();
    const gl=document.querySelector('#viewport canvas').getContext('webgl2');
    const pixel=new Uint8Array(4),samples=[];
    for(const station of [183,185,187,185,183,185,187,185,183]){
      const frame=new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error('Missing rendered frame')),120000);
        window.addEventListener('lightframe',e=>{
          clearTimeout(timer);
          gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          if(e.detail.issue||gl.isContextLost())reject(Error(e.detail.issue||'Context lost'));
          resolve(performance.now());
        },{once:true});
      });
      const start=performance.now();
      el('station').value=station;
      el('station').oninput();
      const ms=await frame-start;
      await new Promise(resolve=>requestAnimationFrame(resolve));
      samples.push({station,ms:+ms.toFixed(1)});
    }
    return {profile,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],warm:samples.slice(5),
      initial:samples.slice(0,5),stats:el('streetStats').textContent};
  },profile);
  assert.deepEqual(errors,[]);
  assert(result.stats.includes('3D trees'));
  console.log(JSON.stringify(result));
} finally {await browser.close()}
