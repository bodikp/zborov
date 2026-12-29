// Non-residential and unusually small footprints outside the dated
// template range. The site supplies all period-specific finishes.
const {sin,cos,PI,min,max}=Math
export function simpleBuilding(building,fine,{w,d,e,base,rise,wood,face,tile,tone,barn,detail,seed}){
  const b=building.block
  b(wood?'oak':'wall',face,0,(e+base)*.5,0,w,e-base,d,0,true,.59)
  if(detail)b('stone',0x907a65,0,(.51+base)/2,0,w+.11,.51-base,d+.11)
  let hip=seed<.34?.32:.96
  building.roof(tile?'tile':'slate',tone,0,e,0,w+.86,d+.86,rise,w*hip,.02)
  if(!barn){
    b('wall',0xa8856d,-w*.19,e+rise*.83,0,.58,1.72+rise*.36,.73)
    if(detail)b('stone',0x77544a,-w*.19,e+rise*1.01+.87,0,.73,.16,.85)
  }
  for(let [t,g,l] of [[0,d,w],[PI,d,w],[PI*.5,w,d],[-PI*.5,w,d]]){
   const {B,Q}=fine.turned(sin(t)*g/2,cos(t)*g/2,t)
   const panes=min(7,max(1,~~(l/3)))
   for(let j=0;j<panes;j++){
     let u=l*((j+.5)/panes-.5),door=j===1&&t===0,oy=door?1.21:1.84
     if(barn&&!door)continue
     const ww=door?1.23:1.12,h=door?2.39:1.45
     const patch=(col,xx,yy,v,W,Y)=>Q('plain',col,[xx-W/2,yy-Y/2,v],[xx+W/2,yy-Y/2,v],[xx+W/2,yy+Y/2,v],[xx-W/2,yy+Y/2,v])
     if(detail){
      B('oak',wood?0xd5ceb0:seed>.5?0x5f4937:0x45574f,u,oy,.055,ww+.23,h+.24,.13)
      if(!door)B('wall',0xddccac,u,oy-h/2-.13,.17,ww+.37,.12,.31)
      patch(door?0x714d35:0x293537,u,oy,.128,ww,h)
      if(!door){patch(0xe4d5b2,u,oy,.151,.067,h);patch(0xe4d5b2,u,oy+.24,.148,ww,.058)}
     }else patch(door?0x644739:0x273136,u,oy,.076,ww,h)
   }
  }
}
