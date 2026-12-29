import {createTreeLayer} from '../../packages/renderer/tree-layer.js'
import {thinLeaf} from './transmission.js'
import {packCrown} from './crown.js'
import {Surface,v} from './geometry.js'
import {canopy} from './canopy.js'
import {specimen} from './catalog.js'
import {clusterCrown} from './distant-crown.js'
import {screenBladeLevels} from './screen-blades.js'
import {blockSize,selectLevel} from './leaf-clusters.js'

// The Lab specimen carries 88 individually modelled needles per shoot.
// Preserve all shoot poses. Give the street renderer a folded, serrated
// profile with a single midrib so its three blade levels can collapse it.
export function packStreetCrown(info){
 const {packet}=packCrown(info)
 if(!info.conifer)return {packet}
 const part=packet.parts.find(p=>p.material==='foliage')
 const s=new Surface(),white={r:1,g:1,b:1}
 const vertex=(x,t)=>s.vertex(v(x+.042*Math.sin(t*3.4),t,.092*t*t-.48*Math.abs(x)),.5+x/.36,t,white)
 let a=vertex(0,0),b=vertex(-.018,0),c=vertex(.018,0)
 for(let i=1;i<=12;i++){
   const t=i/13,w=(i%2 ? .175 : .077)*(1-.48*t**5)
   const mid=vertex(0,t),left=vertex(-w,t),right=vertex(w,t)
   s.indices.push(b,a,left,left,a,mid,a,c,mid,mid,c,right)
   a=mid;b=left;c=right
 }
 const tip=vertex(0,1)
 s.indices.push(b,a,tip,a,c,tip)
 const g=s.finish()
 for(const key of ['position','uv','normal']){
   const {array,itemSize:size}=g.attributes[key]
   part.attributes[key]={array,size}
 }
 delete part.attributes.color
 part.index=g.index.array
 return {packet}
}

// Bind the shared renderer to the library without coupling it to a world.
export function treeLayer(list,refresh){
 return createTreeLayer(list,refresh,{specimen,packCrown:packStreetCrown,canopy,bladeLevels:screenBladeLevels,clusterCrown,thinLeaf,blockSize,selectLevel})
}
