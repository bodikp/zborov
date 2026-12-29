import {workingYards} from '../../assets/architecture/yards.js'
import {sample} from '../../assets/architecture/resolve.js'
import {frame} from '../../assets/architecture/components.js'
import {gardenShrub,kitchenRow} from '../../assets/vegetation/garden.js'
import {lotPoint,spatial,overlaps,roadSegments} from '../../assets/architecture/sites.js'
import {at,k,angle} from './atlas.js'
import {bankStones,gravelStone} from '../../assets/ground/alluvium.js'
import {channelRadius,noise,surveySurface,shoreline} from './land.js'

const grade=p=>surveySurface(...at(...p))
// Plot boundaries are inferred. The same openings reserve the painted
// approaches, the collision gaps and the planting exclusions.
export function fitYards({lots,doors,roads,reserved,layout,channel,batch,painter}){
  const banks=roadSegments([[2*channelRadius/.85,channel]]).map(q=>({...q,water:true}))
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
  for(const [i,[x,z,w,height,d,form='loose']] of planting.shrubs.entries())
    yards.beds.push({id:'estate/'+i,x,z,w,d,height,a:Math.PI/2,form})
  // Locate the exposed bank by comparing the terrain to the water strip.
  // Bridges, roads, plots and their approaches keep their clearances.
  for(let i=1;i<channel.length;i++){
    const [u,v,y]=channel[i], [l,r]=channel[i-1]
    const a=Math.atan2(r-v,u-l)
    for(const side of [-1,1]){
      const id='bank/'+i+'/'+side
      // Group crowns along the water rather than planting at each
      // surveyed vertex. Keep the toe of each patch above the water.
      if(noise(u*.045+side*12,v*.045)<.4||sample(id,'bank')<.2)continue
      const count=1+Math.floor(3*sample(id,'group'))
      for(let j=0;j<count;j++){
        const key=id+'/'+j
        const along=3.6*(sample(key,'station')-.5)
        for(let offset=3.5+sample(key,'offset');offset<=9;offset+=.55){
          const [x,z]=lotPoint({x:u,z:v,a},along,side*offset)
          const rise=surveySurface(...at(x,z))-(y-475)
          if(rise<.17+.38*sample(key,'rise'))continue
          const bed={x,z,w:1.2+1.9*sample(key,'spread'),d:.85+sample(key,'depth'),a,id:key,
            form:'loose',height:.29+1.04*sample(key,'crown')}
          if(!plantable.hit(bed,overlaps))yards.beds.push(bed)
          break
        }
      }
    }
  }
  const height=(u,v)=>surveySurface(...at(u,v))
  const point=(u,y,v)=>{const [x,z]=at(u,v);return [x,y,z]}
  for(const stone of bankStones(channel,{radius:channelRadius,height,shoreline,blocked:yards.groundBlocked}))
    gravelStone(batch,stone,point,height)
  const posts=new Set()
  for(const {id,l,r,w,x,z,a} of yards.rails){
    const tone=sample(id,'timber')<.5?0x735641:0x8d7459
    for(const p of [l,r]){
      const key=p.join(',')
      if(posts.has(key))continue
      posts.add(key)
      painter.frame(...p,a,grade(p))
      frame(batch,painter.xyz).member('weatherboard',tone,0,.45,0,.122,1.24,.13)
    }
    const y=grade(l),h=grade(r)
    painter.world(...at(x,z),(y+h)/2,a+angle,(h-y)*Math.sqrt(k)/w)
    painter.rect(0,.49,0,w/Math.sqrt(k),1,.12)
    // Project grain along each rail, including the slope between posts.
    const rail=frame(batch,painter.xyz),length=w/Math.sqrt(k)
    for(const level of [.37,.83]){
      rail.member('weatherboard',tone,0,level,.075,length,.112,.048)
      rail.box('metal',0x534339,.047-length/2,level,.103,.026,.026,.014)
    }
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
  return {...yards,beds3D,doors}
}
