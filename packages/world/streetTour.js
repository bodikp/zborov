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
       uploads+=s.uploaded||0;peak=Math.max(peak,s.allocated+s.textures+s.reserved||0)
     }
     const render=gpu?.render||E.R.info.render
     calls=Math.max(calls,render.drawCalls??render.calls)
     triangles=Math.max(triangles,render.triangles+(opts.mode==='meshlets'?(gpu?.info?.triangles||0):0))
   }
   reports.push({...summarize(intervals),mode:opts.enabled?opts.mode:'original',scope:opts.scope,calls,triangles,uploads,peak})
 }
 return reports
}
