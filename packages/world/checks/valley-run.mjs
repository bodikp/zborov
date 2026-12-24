import {scene,hill} from '../setup.mjs'
import {settlement,estates} from '../valley.js'
import {at} from '../atlas.js'
import {H} from '../land.js'
import {bridges} from '../ford.js'
const town=settlement(scene,{},{clear(){},paint(){}})
for(const n of [1955,2026]){
 console.time('village')
 town.select(n)
 console.timeEnd('village')
 const {accepted,reduced,groves}=estates[n];console.log({n,buildings:accepted.length,reduced,trees:groves.length})
 let count=0
 scene.traverseVisible(o=>{if(o.isMesh){let a=o.geometry.attributes.position;if(!a.array.every(Number.isFinite))throw Error(o.name);count+=(o.geometry.index||a).count/3}})
 console.log('triangles',count)
}
for(let b of bridges)console.log(b.year,b.y.toFixed(2),b.rise.toFixed(3))
for(let [x,z]of [[0,0],[27,162],[84.8,-330],[125,52],[154,48],[95,24],[130,161],[166,150]])console.log(x,z,H(...at(x,z)))
