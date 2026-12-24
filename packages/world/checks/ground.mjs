import {scene,hill} from '../setup.mjs'
import {castle,roomViews} from '../fortress.js'
import {path,rooms,worldPt} from '../passage.js'
import {buildWorld} from '../collision.js'
import {choose,layers} from '../fabric.js'
import * as T from 'three'
castle({});choose(1680);scene.updateMatrixWorld(true)
export const level=buildWorld(hill)
if(process.argv.includes('--dump')){
 console.log('extra',level.extra.length)
 for(const [name,p,t,f,key]of roomViews){
  const [x,y,z]=p
  const sp=level.contact(x,rooms[key][2],z)
  const obs=level.touches(new T.Vector3(...p),new T.Vector3(...p),.125)
  const tar=level.touches(new T.Vector3(...t),new T.Vector3(...t),.125)
  console.log(key,sp&&[sp.name,sp.distance],obs,tar)
 }
 for(const [i,[x,z,y]]of path.entries()){
  const eye=new T.Vector3(x,y+1.62,z)
  const n=level.touches(eye,eye,.142)
  if(n)console.log('eye',i,n)
 }
 console.log('coords')
 for(const [k,r]of Object.entries(rooms)) console.log(k,worldPt(r,0,r[5]/2).map(v=>+v.toFixed(2)).join(','))
}
