import {level} from './ground.mjs'
import {path,rooms,stations} from '../passage.js'
import {player,support} from '../walker.js'
import {roomViews,shutters,changeBridge} from '../fortress.js'
import {gate} from '../geography.js'
import {floorY,H} from '../land.js'
import assert from 'node:assert/strict'
const p=player(level)
export function replay(course,rate=60,verbose=true){
 const [x,z,y]=course[0]
 if(!p.place(x,y,z,.4))return -1
 for(let j=1;j<course.length;j++){
  const [a,b,h]=course[j],len=Math.hypot(a-p.pos.x,b-p.pos.z),steps=Math.max(1,Math.ceil(len*rate/2.85))
  for(let i=steps;i>0;i--){
   const dx=(a-p.pos.x)/i,dz=(b-p.pos.z)/i
   if(Math.hypot(dx,dz)>3.85/rate||!p.move(dx,dz)){
    if(verbose)console.log('block',j,'at',p.pos.toArray().map(x=>x.toFixed(2)),p.clearance(p.pos.x+dx,p.pos.y,p.pos.z+dz),support(p.pos.x+dx,p.pos.z+dz,p.pos.y,level.year),'goal',a,b,h)
    return j
   }
  }
  if(Math.hypot(a-p.pos.x,b-p.pos.z)>.08||Math.abs(h-p.pos.y)>.44){if(verbose)console.log('miss',j,p.pos.toArray(),[a,h,b]);return j}
 }
 return 0
}
import fs from 'node:fs'
const branches=JSON.parse(fs.readFileSync('checks/branches.json'))
const stats={replays:0,roomStarts:0,stopStarts:0,leaves:0,randomMoves:0}
function verify(name,route){
 for(const rate of [30,60])for(const course of [route,[...route].reverse()]){
  const failure=replay(course,rate)
  if(failure){
   const report={name,year:level.year,rate,failure,position:p.pos.toArray(),course:course.slice(0,Math.max(1,failure+1))}
   fs.writeFileSync('checks/blocked.json',JSON.stringify(report,null,2))
   const [x,z]=course[Math.max(0,failure)],poly=report.course.map(([a,b])=>a+','+b).join(' ')
   fs.writeFileSync('checks/blocked.svg',`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x-6} ${z-6} 12 12"><rect x="${x-6}" y="${z-6}" width="12" height="12" fill="#222"/><polyline points="${poly}" stroke="#fcd673" stroke-width=".14" fill="none"/><circle cx="${p.pos.x}" cy="${p.pos.z}" r=".28" fill="#58d9ce"/><circle cx="${x}" cy="${z}" r=".18" fill="#eb7655"/></svg>`)
  }
  assert.equal(failure,0,name+' '+rate)
  stats.replays++
 }
}
let seed=1666
function wander(pt){
 const [x,z,y]=pt
 assert.ok(p.place(x,y,z,.41),'spawn '+pt)
 for(let j=0;j<12;j++){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  const theta=seed*2*Math.PI/4294967296
  for(let i=0;i<55;i++){
   const step=i===30?.36:.047
   p.move(Math.sin(theta)*step,Math.cos(theta)*step)
   const {x,y,z}=p.pos
   assert.ok(!p.clearance(x,y,z,true),'overlap '+[x,y,z])
   const h=support(x,z,y,level.year)
   assert.ok(h!==null&&Math.abs(h-y)<=.301,'lost floor '+[x,y,z,h])
   stats.randomMoves++
  }
 }
}
verify('main',path)
for(const [k,route] of Object.entries(branches)){
 assert.ok(path.some(pt=>pt.every((x,i)=>route[0][i]===x)),k+' must join path')
 verify(k,route)
}
for(const [name,[x,y,z],t,f,key]of roomViews){
 wander([x,z,rooms[key][2]])
 stats.roomStarts++
}
for(const j of stations){
 const [x,z,y]=path[j];assert.ok(p.place(x,y,z,.06),'stop '+j)
 stats.stopStarts++
}
for(const j of [1,10,16,24,29,33,38])wander(path[j])
for(const {start,finish}of shutters){
 const [x,z,y]=start.map((v,j)=>(v+finish[j])*.5)
 assert.notEqual(support(x,z,y),null)
 changeBridge(1);assert.equal(support(x,z,y),null)
 changeBridge(0);assert.notEqual(support(x,z,y),null)
 stats.leaves++
}
assert.equal(stats.leaves,3)
assert.equal(stats.roomStarts,10)
assert.equal(stats.stopStarts,25)
assert.equal(Object.keys(branches).length,10)
for(const year of [1955,2026]){
 level.setup(year)
 const route=(year===2026?[15.8,0,-5,-10.88]:[-12,-13,-14,-15,-16]).map(v=>{const [x,z]=gate(0,v);return [x,z,year===2026?floorY(x,z):H(x,z)]})
 verify(String(year),route);wander(route[0])
 if(year===1955){
  const crossing=[[-43,-16],[-41,-20],[-39,-24],[-38.5,-26],[-38.5,-29],[-40,-34]]
  verify('Old Gate ruins',crossing.map(([x,z])=>[x,z,H(x,z)]))
 }
}

// Reproduce progress sampling including kinked stairs and variable frame duration.
import {sample,length} from '../navigate.js'
level.setup(1680)
for(const delta of [.016,.033,.079,.38]){
 const [x,z,y]=path[0]
 assert.ok(p.place(x,y,z))
 let m=0
 while(m<length){
  const goal=Math.min(length,m+delta*2*(m>length-22?1.54:m>length-60?2.38:4.36))
  while(m<goal){
   m=Math.min(goal,m+.045)
   const [a,_,b]=sample(m)
   p.move(a-p.pos.x,b-p.pos.z)
   assert.ok(Math.hypot(a-p.pos.x,b-p.pos.z)<.075,'guided '+m)
  }
 }
}
console.log('4 guided rates passed')
assert.equal(p.recoveries,0)
assert.ok(p.canRestore)
const end=p.pos.clone()
assert.ok(p.restore())
assert.ok(p.pos.distanceTo(end)>1.4&&p.pos.distanceTo(end)<2.9)
assert.ok(!p.clearance(p.pos.x,p.pos.y,p.pos.z))
stats.guidedRates=4
stats.backtrack=true
console.log(stats)
fs.writeFileSync('checks/walk.json',JSON.stringify(stats,null,2))
