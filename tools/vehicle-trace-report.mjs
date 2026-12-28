// node tools/vehicle-trace-report.mjs /tmp/shapes report.html [licensed-photo-folder]
// Optional pre-cropped Commons images named <camera>.png. Keep imhd.sk external.
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createCanvas,loadImage} from '@napi-rs/canvas';
const [folder,out,photos]=process.argv.slice(2);
const json=f=>JSON.parse(readFileSync(f));
const rows=json('evidence/collections/living-streets/vehicle-traces.json');
const sources=['living-streets','transport'].flatMap(x=>json('evidence/collections/'+x+'/sources.json').sources);
const png=path=>'data:image/png;base64,'+readFileSync(path).toString('base64');
const median=values=>{
  const a=values.slice().sort((a,b)=>a-b),m=Math.floor(a.length/2);
  return a.length?(a[m]+a[a.length-1-m])/2:null;
};
for(const r of rows){
  const v=json(r.camera.startsWith('mont-')?'evidence/collections/living-streets/octavia-montelimar.json':
    r.camera==='palace'?'evidence/collections/living-streets/victoria-palace.json':
    r.camera==='hajik'?'evidence/collections/living-streets/ro-hajik.json':
    'assets/object/vehicle/'+r.key+'/cameras.json')[r.camera];
  const [w,h]=r.size;
  if(v.source!==r.source||v.width!==w||v.height!==h)throw Error('Changed registration '+r.name);
  const source=sources.find(s=>s.id===r.source);
  r.link=source.source;
  r.credit=source.credit+' · '+source.license;
  r.crop=v.crop;
  r.original=v.original;
  if(r.camera==='palace'){
    r.url='https://live.staticflickr.com/2014/1524226173_f602e7d67d_b.jpg';
  }else if(r.key==='ro'){
    r.url=r.camera==='hajik'?'https://imhd.sk/ba/media/gn/00002454/39-v-Ga%C5%A1tanovom-h%C3%A1jiku.jpg?80403341':
      r.camera==='boarding'?'https://imhd.sk/ba/media/gn/00002453/Prestup-z-elektri%C4%8Dky-na-autobus-%C5%A0koda-706-RO-39-pri-%C5%BDST-Vinohrady.jpg?4043604051':
      'https://imhd.sk/ba/media/gn/00023720/Autobusy-%C5%A0koda-706-RO-a-jedna-z-prv%C3%BDch-bratislavsk%C3%BDch-RTO-%C4%8Diek.jpg?2193577250';
  }else{
    r.url=source.lab.preview;
    if(photos){
      r.local=png(join(photos,r.key==='golf'?'golf':'',r.camera+'.png'));
      const photo=await loadImage(r.local);
      if(photo.width!==w||photo.height!==h)throw Error('Check crop '+r.camera);
    }
  }
  r.mask=png(join(folder,r.key+'-'+r.camera+'.png'));
  const im=await loadImage(r.mask);
  const {width,height}=im;
  if(width!==2*w||height!==2*h)throw Error('Wrong mask size');
  const ctx=createCanvas(width,height).getContext('2d');
  ctx.drawImage(im,0,0);
  const p=ctx.getImageData(0,0,width,height).data;
  // Isolate glazing by connected pane. The far windscreen can overlap
  // the side windows in projection, so a whole-column scan is ambiguous.
  const pane=new Int32Array(width*height),queue=new Int32Array(pane.length);
  const bounds=[null];
  for(let start=0;start<pane.length;start++){
    if(pane[start]||p[start*4+1]<=160)continue;
    let end=1,lo=width,hi=0;
    queue[0]=start;
    const id=bounds.length;
    pane[start]=id;
    for(let j=0;j<end;j++){
      const k=queue[j],x=k%width;
      lo=Math.min(lo,x);hi=Math.max(hi,x);
      for(const next of [k-width,k+width,k-1,k+1]){
        if(next<0||next>=pane.length||pane[next]||p[4*next+1]<=160)continue;
        pane[next]=id;queue[end++]=next;
      }
    }
    bounds.push({lo:lo/2,hi:hi/2});
  }
  r.groups=r.edges.map(([name,axis,marks])=>{
    const vertical=!['left','right'].includes(axis);
    const high=['bottom','right','glassBottom'].includes(axis);
    const glass=axis.startsWith('glass');
    const limit=vertical?height:width;
    // Search only the target opening when another body part is in the same scan.
    const [lo,hi]=r.intervals?.[name]??[0,limit/2];
    const sample=([x,y])=>{
      // Median of five neighbouring subpixel rays. No snapping to the
      // photograph. A missing boundary breaks the line.
      const samples=[];
      for(let j=-2;j<=2;j++){
        const k=2*(vertical?x:y)+j;
        for(let n=0;n<2*(hi-lo);n++){
          const t=high?2*hi-1-n:2*lo+n;
          const i=4*(vertical?t*width+k:k*width+t);
          if(!p[i+3])continue;
          if(glass){
            const region=bounds[pane[i/4]];
            if(!region)continue;
            if(r.glassSpan&&(region.lo<r.glassSpan[0]||region.hi>r.glassSpan[1]))continue;
          }
          samples.push((t+.5)/2);break
        }
      }
      const q=median(samples);
      if(q===null)return [x,y,null,null,null];
      return [x,y,vertical?x:q,vertical?q:y,(high?1:-1)*(q-(vertical?y:x))];
    };
    const points=marks.map(sample);
    // Trace the mesh densely to avoid inventing straight edges over
    // pillars and small protrusions. Only photo picks enter the metrics.
    const stations=marks.map(p=>p[vertical?0:1]);
    const start=Math.min(...stations),end=Math.max(...stations);
    const line=[];
    for(let i=start;i<=end;i++){
      const [, ,x,y]=sample(vertical?[i,0]:[0,i]);
      line.push([x,y]);
    }
    const errors=points.map(p=>p[4]).filter(x=>x!==null);
    const abs=errors.map(Math.abs);
    if(!errors.length)throw Error('No comparable marks on '+name);
    console.log(r.camera,name,errors.length+'/'+marks.length,median(errors),Math.max(...abs));
    return {name,axis,points,line,mid:median(errors),peak:Math.max(...abs)};
  });
  const gaps=r.groups.flatMap(g=>g.points.filter(p=>p[4]!==null).map(p=>Math.abs(p[4])));
  r.typical=median(gaps);
  delete r.edges;
}
const html=readFileSync(new URL('./vehicle-trace-report.html',import.meta.url),'utf8');
writeFileSync(out,html.replace('TRACE_RECORDS',()=>JSON.stringify(rows).replaceAll('<','\\u003c')));
