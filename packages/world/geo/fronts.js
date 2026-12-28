// Site-specific arrangements, ordered from the left as seen from outside.
// Coordinates along the frontage are fractions of the mapped wall length.
import {facade,frame,downpipe} from '../../../assets/architecture/components.js'
import fronts from '../../../places/sk/localities/zborov/geo/fronts24.json' with {type:'json'}
export {fronts}

const pigment=value=>parseInt(value,16)
export function buildFront(batch,network,id,point,length,publicFront){
 const f=fronts[id],color=pigment(f.render),foot=pigment(f.foot)
 const along=t=>(t-.5)*length
 // Keep the collision shell. Compress only the curtain space behind
 // the panes so that the lining stays outside the opaque backing.
 const depth=.09,face=.17
 const t=frame(batch,(u,y,v)=>point(u,y,face+(v< -depth?-depth+(v+depth)*.24:v)))
 const width=1.02
 let x,ground
 const holes=f.windows.map(([offset,sill,w,h])=>({
   x:along(offset),y:sill+h/2,w,h,frame:pigment(f.frames),
   trim:sill<f.base?foot:w>1.25?0xe7ded0:color,
   divisions:w>1.25?[.5]:[],sill:0xb6a89b,
   ...(f.boarded?{kind:'timber',boards:true,frame:0x86644d}:{})
 }))
 if(f.entry!=null){
   x=along(f.entry)
   // A flush threshold can land on either a forecourt or a strip
   // of paving. Use the same grade envelope as the generated entrances.
   ground=network.threshold(id,publicFront,point,{x,z:face,width,drive:false,
     base:0,limit:f.eave-.12,treadEnd:()=>0,clear:()=>false}).ground
   holes.push({kind:'door',x,y:ground+1.08,w:width,h:2.16,frame:f.base>2?0xe1ded2:0x503528,trim:f.base>2?foot:color})
 }
 facade(t,length,-.55,f.eave-.12,holes,{color,foot,base:f.base,depth,detail:true,seed:id})
 for(const sign of [-1,1])t.box('render',color,sign*(length/2-.012),(f.eave-.67)/2,-face/2,.024,f.eave+.43,face)
 t.box('enamel',0x4c4541,0,f.eave-.16,.015,length,.105,.21)
 if(f.band)t.box('render',color,0,f.band,.021,length,.083,.06)
 if(f.pipe)downpipe(t,f.pipe*(length/2-.14),f.eave,.18,0x736861)
 if(f.entry==null)return
 if(f.base>2){
   t.pane('glass',0x40525b,x,ground+1.47,-.035,width-.17,1.11,.57)
   t.box('enamel',0xa9986d,x+.33,ground+1.13,.015,.03,.33,.055)
 }else if(f.band){
   t.pane('glass',0x435046,x,ground+2.39,-.003,width,.37)
   t.box('plain',0xe1d5b7,x,ground+2.39,.013,.045,.39,.036)
 }
 if(f.hood)t.box('enamel',0x53453d,x,ground+2.47,.4,f.hood,.095,.91)
 t.box('ashlar',0x998b7a,x,ground+.008,-.025,width+.18,.072,.23)
 const door=point(x,ground,face-depth)
 network.opening({id},{point:door,toe:point(x,ground,face),out:point(x,ground,face+1),
   steps:0,width,drive:false},publicFront)
 return {x,point:door}
}
