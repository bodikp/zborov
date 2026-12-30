// Offline rendering smoke tests. Do not use software frame intervals as device results.
import assert from 'node:assert/strict';
import visits from '../worlds/visitor.json' with {type:'json'};
import {catalogue} from './build-visits.mjs';
import {createRequire} from 'node:module';
import {resolve,sep} from 'node:path';
import {existsSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const visitor=process.argv[2]==='--visitor';
const root=resolve(visitor?process.argv[3]:'dist'),origin='http://lab.test';
const filter=process.argv[visitor?4:2];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const errors=[];
const walks=visitor?catalogue(visits).filter(p=>!p.home).flatMap(p=>
  p.versions.map(v=>({path:v.href,place:p.href,era:v.year}))):
  [{path:'presov-visit.html'},{path:'dlha-luka.html'}];
async function check(path,canvas,test){
  if(visitor&&!walks.some(v=>v.path===path.split('?')[0]))return;
  if(filter&&!path.includes(filter))return;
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
  for(const {path,place,era} of walks){
    await check(path+'?profile=light','#view',async page=>{
      await page.waitForFunction(()=>document.getElementById('status').hidden);
      if(visitor){
        assert.equal(await page.locator('#visitPlace').inputValue(),place);
        assert.equal(await page.locator('#era .selected').textContent(),String(era));
        // An unmarked walk keeps movement and credits. The guide must
        // reopen without resetting the selected destination or language.
        const guide=page.locator('#guide');
        const destination=await page.locator('#destination').inputValue();
        const lang=await page.locator('html').getAttribute('lang');
        await page.keyboard.press('h');
        assert.equal(await guide.getAttribute('aria-expanded'),'false');
        for(const selector of ['header','#map','#help'])assert(await page.locator(selector).isHidden());
        for(const selector of ['#pad','#run','#walk','footer'])assert(await page.locator(selector).isVisible());
        await page.keyboard.press('Escape');
        assert(await page.locator('header').isVisible());
        await guide.click();
        assert(await page.locator('header').isHidden());
        await guide.click();
        assert.equal(await guide.getAttribute('aria-expanded'),'true');
        assert.equal(await page.locator('#destination').inputValue(),destination);
        assert.equal(await page.locator('html').getAttribute('lang'),lang);
      }
      await page.waitForFunction(()=>document.getElementById('view').presented);
      await page.locator('#view').evaluate(canvas=>{canvas.presented=false});
      await page.locator('#fly').click();
      assert(await page.locator('#rise').isVisible());
      await page.keyboard.down('e');
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
      await page.keyboard.up('e');
      await page.locator('#walk').click();
      assert.equal(await page.locator('#walk').getAttribute('aria-pressed'),'true');
      assert(await page.locator('#rise').isHidden());
      await page.locator('#light').click();
      assert.equal(await page.locator('#light').getAttribute('aria-pressed'),'true');
    });
  }
  // The offline harness blocks remote images. Use a local, blank frame to
  // exercise the controls without distributing a photograph or faking a fit.
  for(const place of ['dlha-luka','kosice','presov','zborov']){
    await check('world-photos.html?world=sk.'+place+'@2026','#stage canvas',async page=>{
      await page.waitForSelector('#stage canvas');
      const light=page.locator('#daylight');
      assert(await light.isVisible());
      if(place==='dlha-luka'){
        await page.setViewportSize({width:390,height:844});
        await page.waitForSelector('.matchFrame.stack');
        const key=await page.locator('#camera').inputValue();
        await light.selectOption('afternoon');
        assert.equal(new URL(page.url()).searchParams.get('light'),'afternoon');
        assert.equal(await page.locator('#camera').inputValue(),key);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        const png=await page.evaluate(()=>{
          const frame=document.createElement('canvas');
          frame.width=600;frame.height=450;
          return frame.toDataURL().split(',')[1];
        });
        await page.locator('.matchControls input[type=file]').setInputFiles({
          name:'local.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')
        });
        await page.waitForSelector('.matchImage img:visible');
        await page.locator('.matchControls select').selectOption('wipe');
        assert(await page.locator('.matchControls input[type=range]').isVisible());
        await page.getByRole('button',{name:'Marks',exact:true}).click();
        assert.equal(await page.locator('.matchModel path').count(),11);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      }else{
        const key=await page.locator('#camera').inputValue();
        await page.locator('#next').click();
        await page.waitForFunction(key=>document.getElementById('camera').value!==key,key);
        await page.goBack();
        await page.waitForFunction(key=>document.getElementById('camera').value===key,key);
        assert.equal(await page.locator('#stage canvas').count(),1);
      }
    });
  }
  await check('presov.html#walk','#model');
  await check('square.html?walk=hlavna','#model',async page=>{
    await page.waitForFunction(()=>document.getElementById('model').presented);
    await page.locator('#freeWalk').click();
    assert.equal(await page.locator('#freeWalk').getAttribute('aria-pressed'),'true');
    await page.keyboard.press('ArrowUp');
    await page.locator('#freeWalk').click();
    assert.equal(await page.locator('#freeWalk').getAttribute('aria-pressed'),'false');
  });
  await check('production.html?test=1&profile=crisp#duklianska','#viewport canvas',async page=>{
    await page.waitForFunction(()=>!document.getElementById('controls').disabled);
    assert.equal(await page.locator('#quality').inputValue(),'crisp');
    await page.waitForFunction(()=>/surfaces in |Live light/.test(document.getElementById('daylightStatus').textContent));
    console.log(await page.locator('#daylightStatus').textContent());
  });
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
