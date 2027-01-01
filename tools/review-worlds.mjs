// Use the same dated visitor engines and registered poses as World Photos.
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {chromium} from 'playwright';
import {places,directory,stamp,inputs} from './review-freshness.mjs';
import {overview,comparisons} from './review-sheets.mjs';
import {execFileSync} from 'node:child_process';

const input=inputs();
if(process.argv.includes('--check')){
  for(const place of places)stamp(place,input);
  console.log('2026 review sheets are current');
  process.exit(0);
}
execFileSync('npm',['run','build'],{stdio:'inherit'});

const json=file=>JSON.parse(readFileSync(file));
const root=resolve('dist'),origin='http://review.test';
const cache=resolve('exports/review');
mkdirSync(cache,{recursive:true});
const worlds=json('dist/world-photos.json');

function plan(place){
  const world=worlds.find(w=>w.key==='sk.'+place+'@2026');
  if(!world?.module)throw Error('Missing visitor engine for '+place);
  const views=json(directory(place)+'/review-views.json');
  if(views.length<4||views.length>6)throw Error('Expected an overview and 3–5 blocks');
  const rows=world.rows.filter(r=>r.kind!=='estimate');
  const shots=views.map((shot,i)=>({shot,width:i?960:1944,height:i?640:1296}));
  for(const {shot,view} of rows){
    const width=960;
    shots.push({shot,width,height:Math.round(width*view.height/view.width)});
  }
  return {world,views,rows,shots};
}

async function capture(browser,place,{world,shots}){
  const page=await browser.newPage({viewport:{width:shots[0].width,height:shots[0].height},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.route('**/*',route=>{
    const url=new URL(route.request().url()),file=resolve(root,'.'+decodeURIComponent(url.pathname));
    if(url.origin===origin&&url.pathname==='/')
      return route.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0}canvas,div{width:100vw;height:100vh;display:block}</style><div id="host"></div>'});
    if(url.origin!==origin||!file.startsWith(root+sep)||!existsSync(file)){
      errors.push('Missing resource '+url.pathname);
      return route.abort();
    }
    return route.fulfill({path:file});
  });
  await page.goto(origin);
  await page.evaluate(async ({module,era,shot,full})=>{
    // Wait for the visitor's own scheduled refinement frames, including GPU fences.
    const request=window.requestAnimationFrame.bind(window),cancel=window.cancelAnimationFrame.bind(window);
    const pending=new Set();
    window.requestAnimationFrame=fn=>{
      const id=request(t=>{pending.delete(id);fn(t)});
      pending.add(id);
      return id;
    };
    window.cancelAnimationFrame=id=>{pending.delete(id);cancel(id)};
    window.settle=async ()=>{
      let idle=0;
      const start=performance.now();
      while(idle<3){
        await new Promise(request);
        idle=pending.size?0:idle+1;
        if(performance.now()-start>1800000)throw Error('Visitor did not settle');
      }
      const gl=document.querySelector('canvas').getContext('webgl2');
      if(!gl||gl.isContextLost())throw Error('No WebGL image');
    };
    const {mount}=await import('./'+module);
    window.viewer=await mount(document.querySelector('#host'),()=>console.error('Lost WebGL context'),Number(era),{full});
    viewer.stand(shot);
    await viewer.ready;
  },{module:world.module,era:world.era,shot:shots[0].shot,full:process.env.REVIEW_FULL==="1"});
  await page.waitForLoadState('networkidle',{timeout:300000});
  for(const [i,{shot,width,height}] of shots.entries()){
    console.log(place,i+1,'/',shots.length,new Date().toISOString());
    if(i){
      await page.setViewportSize({width,height});
      await page.evaluate(s=>viewer.stand(s),shot);
    }
    await page.evaluate(()=>window.settle());
    const image=await page.screenshot({timeout:180000});
    if(errors.length)throw Error(errors.join('\n').slice(0,1500));
    writeFileSync(cache+'/'+place+'-'+i+'.png',image);
  }
  await page.close();
}

const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',
  args:process.env.REVIEW_GPU==='1'?['--enable-gpu']:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
  for(const place of places){
    const data=plan(place);
    await capture(browser,place,data);
    await compose(place,data);
  }
}finally{await browser.close()}

async function compose(place,data){
  const dir=directory(place),title=data.world.name+'  ·  2026';
  const frame=i=>cache+'/'+place+'-'+i+'.png';
  await overview(dir,title,data.views,frame);
  await comparisons(dir,title,data,frame);
  stamp(place,input,true);
}
