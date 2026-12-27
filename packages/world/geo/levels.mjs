// Survey endpoints before grading. Avoid feedback from the new bridge itself.
globalThis.baseSurvey=true;await import('../setup.mjs')
import {H} from '../land.js'
import {at} from '../atlas.js'
import spans from '../../../places/sk/localities/zborov/geo/bridges.json' with {type:'json'}
import fs from 'node:fs'
let levels=spans.map(([x,z,u,v,w,id])=>{
 const L=Math.hypot(x-u,z-v),dx=(u-x)/L,dz=(v-z)/L
 const h=(a,b)=>H(...at(x+a*dx-b*dz,z+a*dz+b*dx))
 const profile=[0,L].map((a,j)=>Math.max(h(a,0),h(a+(j?1:-1)*1.5,0)-.09))
 const rise=Math.max(-.066,Math.min(.066,(profile[1]-profile[0])/L))
 const y=Math.max(profile[0],profile[1]-rise*L)
 return [id,+y.toFixed(3),+rise.toFixed(6),+h(L*.5,0).toFixed(2)]
})
fs.writeFileSync(new URL('../../../places/sk/localities/zborov/geo/levels.json',import.meta.url),JSON.stringify(levels))
