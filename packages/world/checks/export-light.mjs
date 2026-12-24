import * as T from 'three'
import {scene,hill} from '../setup.mjs'
import {castle,roomViews} from '../fortress.js'
import {choose,layers} from '../fabric.js'
import {path} from '../passage.js'
import {tours} from '../views.js'
import fs from 'node:fs'
const dir=process.argv[2]+'/'
castle({});scene.updateMatrixWorld(true)
for(let n of [1955,2026,1680]){
 choose(n,{people:false})
 let data=[],f=fs.openSync(dir+n+'.bin','w')
 scene.traverseVisible(o=>{
  if(!o.isMesh||o.material.transparent||o.material.opacity<.6||o.material.alphaTest||o.name.includes('flames')||o.name.includes('warm light')||o.name.includes('contacts'))return
  let g=o.geometry,p=g.attributes.position
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   let m=o.matrixWorld
   if(o.isInstancedMesh){let t=new T.Matrix4();o.getMatrixAt(i,t);m=m.clone().multiply(t)}
   const pos=p.clone().applyMatrix4(m)
   let index=g.index?.array||Uint32Array.from({length:p.count},(_,i)=>i)
   const arr=new Uint32Array(index)
   let title=o.name||o.parent.name
   fs.writeSync(f,Buffer.from(pos.array.buffer));fs.writeSync(f,Buffer.from(arr.buffer))
   data.push([title,pos.count,arr.length])
  }
 })
 fs.closeSync(f)
 fs.writeFileSync(dir+n+'.json',JSON.stringify(data))
 console.log(n,data.length,data.reduce((a,x)=>a+x[2]/3,0))
}
fs.writeFileSync(dir+'path.json',JSON.stringify({path,roomViews,tours}))
