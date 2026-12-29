// Use the Lab's published viewer, with the same world and pose as the visitor.
// Inspection poses are never added to the evidence or camera registers.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {createRequire} from 'node:module';

export async function captureWorld(out,place,match,{dist='dist',width='560',height,pose,full=false}){
  const root=resolve(dist),origin='http://lab.test';
  const key='sk.'+place+(place.includes('@')?'':'@2026');
  const worlds=JSON.parse(readFileSync(resolve(root,'world-photos.json')));
  const world=worlds.find(w=>w.key===key);
  if(!world?.module)throw Error('No comparison module in this Lab build for '+key);
  let shot,name,reference,aspect=20/13;
  if(pose!==undefined){
    const v=JSON.parse(pose);
    if(!Array.isArray(v)||v.length!==7||!v.every(Number.isFinite)||v[6]<=0||v[6]>=180)
      throw Error('Expected --pose="[eyeX,eyeY,eyeZ,targetX,targetY,targetZ,verticalFov]"');
    if(v.slice(0,3).every((n,i)=>v[i+3]===n))throw Error('Eye and target coincide');
    if(world.rows.some(r=>r.camera===match))throw Error('Use a distinct label for an inspection pose');
    shot={eye:v.slice(0,3),target:v.slice(3,6),fov:v[6]};
    name=match;
  }else{
    const hits=world.rows.filter(r=>r.key===match||r.camera===match);
    if(!match||hits.length!==1)throw Error('Supply one registered camera or its full placement key');
    const [r]=hits;
    shot=r.shot;
    name=r.camera;
    reference=r.key;
    aspect=r.view.width/r.view.height;
  }
  if(!name||!/^[\w.-]+$/.test(name))throw Error('Expected a camera name or inspection label');
  width=Number(width);
  if(height!==undefined&&pose===undefined)throw Error('A registered camera sets its own aspect ratio');
  const viewport={width,height:Number(height??Math.round(width/aspect))};
  if(!Number.isSafeInteger(width)||width<1||!Number.isSafeInteger(viewport.height)||viewport.height<1)throw Error('Invalid frame size');
  const {chromium}=createRequire(import.meta.url)('playwright');
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport,reducedMotion:'reduce'});
    page.setDefaultTimeout(900000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    await page.route('**/*',route=>{
      const url=new URL(route.request().url()),file=resolve(root,'.'+decodeURIComponent(url.pathname));
      if(url.origin===origin&&url.pathname==='/capture')
        return route.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0}canvas,div{width:100vw;height:100vh;display:block}</style><div id="host"></div>'});
      if(url.origin!==origin||!file.startsWith(root+sep)||!existsSync(file)){
        errors.push('Missing resource '+url.pathname);
        return route.abort();
      }
      return route.fulfill({path:file});
    });
    await page.goto(origin+'/capture');
    await page.evaluate(async ({module,era,shot,full})=>{
      const {mount}=await import('./'+module);
      const view=await mount(document.querySelector('#host'),()=>console.error('Lost WebGL context'),era,{full});
      view.stand(shot);
      await view.ready;
    },{module:world.module,era:Number(world.era),shot,full});
    await page.waitForLoadState('networkidle');
    // Stop before waiting for expensive software frames if the build is incomplete.
    if(errors.length)throw Error(errors.join('\n').slice(0,1024));
    await page.evaluate(async ()=>{
      for(let i=0;i<4;i++)await new Promise(requestAnimationFrame);
      const gl=document.querySelector('canvas')?.getContext('webgl2');
      if(!gl||gl.isContextLost())throw Error('No WebGL image');
    });
    const image=await page.screenshot();
    if(errors.length)throw Error(errors.join('\n').slice(0,1024));
    const file=resolve(out,name+(full?'-full':'-webgl'));
    writeFileSync(file+'.png',image);
    writeFileSync(file+'.json',JSON.stringify({key,reference,shot,viewport,full},null,2)+'\n');
    console.log(key,file+'.png',width,viewport.height);
  }finally{await browser.close()}
}
