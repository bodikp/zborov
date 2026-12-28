// Offline rendering smoke tests. Do not use software frame intervals as device results.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {resolve,sep} from 'node:path';
import {existsSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=resolve('dist'),origin='http://lab.test';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
async function check(path,canvas,test){
  if(process.argv[2]&&!path.includes(process.argv[2]))return;
  console.log('Checking',path);
  const page=await browser.newPage({viewport:{width:740,height:480}});
  page.setDefaultTimeout(240000);
  try{
    if(process.env.VERBOSE)await page.addInitScript(()=>{
      let prior;
      setInterval(()=>{
        const out=['status','waitText','suiteTitle','testLabel','testStep','suiteNote','viewTitle'].map(id=>document.getElementById(id)?.textContent).join(' / ');
        if(out!==prior)console.warn(prior=out);
      },1500);
    });
    page.on('pageerror',e=>{console.error(e.message.slice(0,200));errors.push([path,e.message])});
    page.on('console',m=>{
      if(process.env.VERBOSE&&['error','warning'].includes(m.type()))console.log(m.text().slice(0,220));
      if(m.type()==='error'&&/shader|module script|WebGL|framebuffer/i.test(m.text()))
        errors.push([path,m.text().slice(0,500)]);
    });
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      const file=resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
      if(url.origin!==origin||!file.startsWith(root+sep)||!existsSync(file)){
        if(process.env.VERBOSE)console.warn('Missing',url.pathname);
        return route.abort();
      }
      return route.fulfill({path:file});
    });
    // Count actual WebGL submissions. A resized canvas alone is not evidence of a draw.
    await page.addInitScript(()=>{
      const proto=WebGL2RenderingContext.prototype;
      const bind=proto.bindFramebuffer;
      proto.bindFramebuffer=function(target,framebuffer){
        if(target!==this.READ_FRAMEBUFFER)this.offscreen=!!framebuffer;
        return bind.call(this,target,framebuffer);
      };
      for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
        const submit=proto[name];
        proto[name]=function(...args){
          if(!this.offscreen)this.canvas.presented=true;
          return submit.apply(this,args);
        };
      }
    });
    await page.goto(origin+'/'+path,{waitUntil:'domcontentloaded'});
    await test?.(page);
    await page.waitForFunction(s=>document.querySelector(s)?.presented,canvas);
    const size=await page.locator(canvas).evaluate(c=>[c.width,c.height]);
    assert(size.every(n=>n>0));
    console.log(path,...size);
  }catch(e){errors.push([path,e.message.slice(0,300)])}
  finally{await page.close()}
}
try{
  await check('?profile=balanced#profiles','#scene',async page=>{
    await page.waitForFunction(()=>document.getElementById('scene').getAttribute('aria-busy')==='false');
    await page.locator('#profileScene').selectOption('bays');
    await page.locator('#repeatSuite').click();
    await page.waitForFunction(()=>document.getElementById('suiteDialog').open&&
      document.getElementById('suiteTitle').textContent!=='Compare rendering profiles');
    const report=await page.locator('#suiteReport').inputValue();
    console.log(report.slice(0,360));
    assert.match(report,/rendering profiles 1 · complete/);
    for(const key of ['Light','Balanced','Crisp'])assert(report.includes(key+' '));
    assert.equal(await page.locator('#suiteRows tr').count(),3);
  });
  for(const path of ['presov-visit.html','dlha-luka.html']){
    await check(path+'?profile=light','#view',async page=>{
      await page.waitForFunction(()=>document.getElementById('status').hidden);
      await page.locator('#light').click();
      assert.equal(await page.locator('#light').getAttribute('aria-pressed'),'true');
    });
  }
  await check('square.html?walk=hlavna','#model');
  await check('production.html?test=1&profile=crisp#duklianska','#viewport canvas',async page=>{
    await page.waitForFunction(()=>!document.getElementById('controls').disabled);
    assert.equal(await page.locator('#quality').inputValue(),'crisp');
    await page.waitForFunction(()=>/surfaces in |Live light/.test(document.getElementById('daylightStatus').textContent));
    console.log(await page.locator('#daylightStatus').textContent());
  });
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
