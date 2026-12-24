import {scene} from '../setup.mjs'
import {settlement,estates}from '../valley.js'
import {grid,k,angle} from '../atlas.js'
import {station} from '../roads.js'
const town=settlement(scene,{},{paint(){},clear(){}});town.select(2026)
for(let item of [...estates[2026].solids,...estates[2026].fences]){
 let [x,z]=grid(item.x,item.z),a=item.a-angle,c=Math.cos(a),s=Math.sin(a)
 if(x<165||z>170)continue
 let lo=0,hi=0,low=100
 for(let i=7;i<392;i+=.25)for(let d=5.19;d>3.3;d-=.16){
   let [u,v]=station(i,d),dx=u-x,dz=v-z
   if(Math.abs(dx*c-dz*s)<item.w*Math.sqrt(k)/2+.13&&Math.abs(dx*s+dz*c)<item.d*Math.sqrt(k)/2+.13){lo||=i;hi=i;low=Math.min(low,d)}
 }
 if(lo)process.exitCode=1
 if(lo)console.log(x.toFixed(2),z.toFixed(2),item.w.toFixed(2),item.d.toFixed(2),lo,hi,low.toFixed(2))
}

if(!process.exitCode)console.log('Pavement clear across the corridor')
