import {walkPose,panorama,extent,entrancePose} from './streetRoute.js'
import {summarize} from '../../assets/scenes/g8-path.js'
let pending
export async function getViews(){
 pending??=fetch('./street/views.json').then(r=>{
   if(!r.ok)throw Error('Camera register unavailable')
   return r.json()
 }).catch(e=>{pending=null;throw e})
 return pending
}
export function aimStreet(E,pose){
 E.direct(pose.eye,pose.target,pose.fov)
}
export async function arrival(E,id=27){
 if(id==='entry')return aimStreet(E,entrancePose())
 const views=await getViews()
 const v=views.find(v=>v.id===id)||views.find(v=>v.id===27)
 if(E.street)aimStreet(E,panorama(v))
 return v
}
// Fixed sample poses permit a deterministic forward and return run. Time
// draws only after the browser has presented a frame, including GPU stalls.
export async function benchmark(E,side,status,cancel){
 const opts=E.street.options,[a,b]=extent[opts.scope],n=Math.ceil((b-a)/2)
 const reports=[]
 for(let pass=0;pass<4;pass++){
   const intervals=[]
   let last,uploads=0,peak=0,calls=0,triangles=0
   const planting={crowns:0,leafTriangles:0,blades:0}
   for(let i=0;i<=n*2;i++){
     if(cancel())return
     status((pass?'Warm '+pass+' / 3':'First pass')+' · '+Math.round(50*i/n)+'%')
     const next=new Promise(resolve=>window.addEventListener('lightframe',()=>resolve(performance.now()),{once:true}))
     aimStreet(E,walkPose(a+(b-a)*(1-Math.abs(1-i/n)),side))
     const t=await next
     if(last)intervals.push(t-last)
     last=t
     if(cancel())return
     const {stats:s,gpu}=E.street
     if(s.active&&!gpu){
       planting.crowns=Math.max(planting.crowns,s.trees+s.midTrees)
       planting.leafTriangles=Math.max(planting.leafTriangles,s.leafTriangles+s.midTriangles)
       planting.blades=Math.max(planting.blades,s.grass)
       uploads+=s.uploaded||0;peak=Math.max(peak,s.allocated+s.textures+s.reserved+(s.detail?.detailBytes||0))
     }
     const render=gpu?.render||E.R.info.render
     calls=Math.max(calls,render.drawCalls??render.calls)
     triangles=Math.max(triangles,render.triangles+(opts.mode==='meshlets'?(gpu?.info?.triangles||0):0))
   }
   reports.push({...summarize(intervals),planting,edition:E.street.stats.edition,mode:opts.enabled?opts.mode:'original',scope:opts.scope,calls,triangles,uploads,peak})
 }
 return reports
}

// Keep stable edition IDs in saved measurements and label them in the Lab.
export const editionName=id=>id==='g36'?'Houses':id==='g13'?'Street':'Original'

// Same stations, direction and viewport for both editions. Reverse the order
// for the return leg. The first frame after a switch and material loading
// are excluded. These are browser frame intervals, not isolated GPU times.
export async function compareWalk(E,status,cancel){
 const {options}=E.street,[a,b]=extent[options.scope]
 const editions=['g13','g36'],steps=11
 const samples={g13:[],g36:[]}
 async function frame(s,side){
   const next=new Promise(resolve=>window.addEventListener('lightframe',()=>resolve(performance.now()),{once:true}))
   aimStreet(E,walkPose(s,side))
   return next
 }
 for(const side of [-1,1])for(const edition of side<0?editions:[...editions].reverse()){
   if(cancel())return
   options.edition=edition
   const station=i=>side<0?a+(b-a)*i/steps:b-(b-a)*i/steps
   status('Preparing '+editionName(edition)+'…')
   let last
   for(let i=0;i<120;i++){
     last=await frame(station(0),side)
     if(cancel())return
     if(i>=2&&E.street.data?.materials.ready)break
     if(i===119)throw Error('Street finishes still loading. Please retry.')
   }
   for(let i=0;i<=steps;i++){
     status(editionName(edition)+' · '+(side<0?'Left':'Right')+' · '+Math.round(station(i))+' m')
     const t=await frame(station(i),side)
     if(cancel())return
     const {stats:s}=E.street
     if(!s.active||s.edition!==edition)throw Error('Street view changed during comparison.')
     const {calls,triangles}=E.R.info.render
     samples[edition].push({ms:t-last,calls,triangles,bytes:s.allocated+s.reserved+s.textures+(s.detail?.detailBytes||0)})
     last=t
   }
 }
 return editions.map(edition=>{
   const rows=samples[edition],values=rows.map(r=>r.ms).sort((a,b)=>a-b)
   const mid=values.length/2
   return {edition,...summarize(values),median:(values[mid-1]+values[mid])/2,
     calls:Math.max(...rows.map(r=>r.calls)),triangles:Math.max(...rows.map(r=>r.triangles)),
     peak:Math.max(...rows.map(r=>r.bytes)),frames:rows.length}
 })
}
