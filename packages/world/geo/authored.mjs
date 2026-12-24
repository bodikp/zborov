// Read actual solid outlines for the previously built, photo-matched houses.
import {scene} from '../setup.mjs'
import {painter} from '../villageCraft.js'
import {byId,renderHouse} from '../duklianska.js'
import {sarisById,sarHouse} from '../sariska.js'
import {grid} from '../atlas.js'
import fs from 'node:fs'
const out={},dir=process.argv[2],seed=JSON.parse(fs.readFileSync(dir+'/seed.json'))
for(let [id,x,z,w,d,a]of seed.b){
 if(!seed.custom.includes(id))continue
 const solids=[],brush=painter({},scene,solids,'Footprint')
 brush.frame(x,z,a,0)
 if(byId.has(id))renderHouse(brush,byId.get(id),-.6)
 else if(sarisById.has(id))sarHouse(brush,sarisById.get(id),-.6)
 else brush.rect(0,1,0,w,3,d)
 out[id]=solids.filter(o=>o.y2-o.y>1.6&&o.w>.8&&o.d>.8).map(({x,z,w,d,a})=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>grid(x+Math.cos(a)*w*i/2+Math.sin(a)*d*j/2,z-Math.sin(a)*w*i/2+Math.cos(a)*d*j/2)))
}
fs.writeFileSync(dir+'/custom.json',JSON.stringify(out))
