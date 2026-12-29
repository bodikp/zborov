import {workingYards} from '../../assets/architecture/yards.js'
import {sample} from '../../assets/architecture/resolve.js'
import {frame} from '../../assets/architecture/components.js'
import {gardenShrub,kitchenRow} from '../../assets/vegetation/garden.js'
import {lotPoint,spatial,overlaps,roadSegments} from '../../assets/architecture/sites.js'
import {at,grid,k,angle} from './atlas.js'
import {noise,surveySurface} from './land.js'

const grade=p=>surveySurface(...at(...p))
// Plot boundaries are inferred. The same openings reserve the painted
// approaches, the collision gaps and the planting exclusions.
export function fitYards({lots,doors,roads,reserved,layout,channel,batch,painter}){
  const banks=roadSegments([[15/.85,channel]])
  const walks=roadSegments(layout.footways)
  const plantable=spatial([...reserved,...lots,...walks,...roads])
  const yards=workingYards(lots,doors,roads,[...reserved,...banks],walks)
  // The aerial supports rows and gaps, not individual species or crowns.
  const {planting}=layout
  for(const [i,[from,to,spacing,h]] of planting.rows.entries()){
    const count=Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/spacing)
    for(let j=0;j<count;j++){
      const id='row/'+i+'/'+j
      const [x,z]=from.map((v,k)=>v+(to[k]-v)*j/count+2.8*(sample(id,k)-.5))
      if(yards.blocked({x,z,w:2,d:2,a:0}))continue
      yards.trees.push({x,z,id,height:h*(.77+.48*sample(id,'size'))})
    }
  }
  for(const [i,[x,z,w,height,d]] of planting.shrubs.entries())
    yards.beds.push({id:'estate/'+i,x,z,w,d,height,a:Math.PI/2,form:'loose'})
  // Locate the exposed bank by comparing the terrain to the water strip.
  // Bridges, roads, plots and their approaches keep their clearances.
  const edge=spatial()
  for(let i=1;i<channel.length;i++){
    const [u,v,y]=channel[i], [l,r]=channel[i-1]
    const a=Math.atan2(r-v,u-l)
    for(const side of [-1,1]){
      const id='bank/'+i+'/'+side
      for(let offset=3.5;offset<=9;offset+=.65){
        const [x,z]=lotPoint({x:u,z:v,a},0,side*offset)
        const rise=surveySurface(...at(x,z))-(y-475)
        if(rise<.14)continue
        const bed={x,z,w:2.35,d:1.05,a,id,form:'loose',height:.39+.8*sample(id,'crown')}
        if(plantable.hit(bed,overlaps))break
        edge.add({...bed,w:4,d:6})
        if(noise(x*.06,z*.06)>.29&&sample(id,'bank')>.15)yards.beds.push(bed)
        break
      }
    }
  }
  const posts=new Set()
  for(const {id,l,r,w,x,z,a} of yards.rails){
    const tone=sample(id,'timber')<.5?0x735641:0x8d7459
    for(const p of [l,r]){
      const key=p.join(',')
      if(posts.has(key))continue
      posts.add(key)
      painter.frame(...p,a,grade(p))
      painter.block('oak',tone,0,.45,0,.122,1.24,.13)
    }
    const y=grade(l),h=grade(r)
    painter.world(...at(x,z),(y+h)/2,a+angle,(h-y)*Math.sqrt(k)/w)
    painter.rect(0,.49,0,w/Math.sqrt(k),1,.12)
    for(const level of [.37,.83])painter.block('oak',tone,0,level,0,w/Math.sqrt(k),.112,.068)
  }
  const beds3D=[]
  for(const b of yards.beds){
    const point=(u,v,w)=>{
      const [x,z]=at(...lotPoint(b,u,w))
      return [x,surveySurface(x,z)+v,z]
    }
    const plant=frame(batch,point)
    if(b.form==='kitchen'){kitchenRow(plant,b.id,b.w);continue}
    const [x,y,z]=point(0,0,0)
    const options={compact:true,width:b.w,depth:b.d,height:b.height??(b.form==='bank'?.36:.86)*(.8+.8*sample(b.id,'height'))}
    beds3D.push({x,y,z,point,id:b.id,form:b.form,options})
    gardenShrub(plant,b.id,b.form,options)
  }
  const margins=spatial([...lots,...roads].map(b=>({...b,w:b.w+14,d:b.d+14})))
  function cover(x,z){
    const [u,v]=grid(x,z),height=surveySurface(x,z),box={x:u,z:v,w:.32,d:.32,a:0}
    if(edge.hit(box,overlaps)&&!plantable.hit(box,overlaps))
      return {height,cover:'bank',density:.87,moisture:.96,shade:.18}
    if(yards.blocked(box)||!margins.hit(box,overlaps))return {height}
    const patch=noise(x*.31,z*.31)
    return {height,cover:patch>.63?'meadow':'yard',density:.38+.58*patch,cut:.72+.35*patch,moisture:noise(x*.12,z*.12),shade:0}
  }
  return {...yards,groundCover:{beds:beds3D,sample:cover}}
}
