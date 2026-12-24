import {places,roomPoint} from '../insideVillage.js'
import {at} from '../atlas.js'
import fs from 'node:fs'
let lamps=[]
for(let [i,x,z,h,energy,r] of [[0,-1,3.3,3.72,234,.84],[0,-7,1,8.16,340,1.16],[1,0,-3.1,6.44,605,1.66],[1,0,4.4,5.6,395,1.12],[1,0,-9,5.4,370,1.3],[2,0,-9.9,6.45,485,1.37],[2,0,-16.5,7,595,1.51],[2,0,-22.5,5.32,446,1.21],[3,0,.06,3.8,117,.68]]){
 const [a,b]=at(...roomPoint(i,x,z));lamps.push([a,-b,places[i][2]+h,energy,r,i])
}
fs.writeFileSync(process.argv[2]+'/lamps.json',JSON.stringify(lamps))
