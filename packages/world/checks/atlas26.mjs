// Offline release test. Re-export the actual faces, including architectural
// roofs, the walking prisms, deck levels and road widths. A fresh export must
// match the TIFF audit outside the declared replacements.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {stations} from '../geo/samples.js'
const load=p=>JSON.parse(fs.readFileSync(p,'utf8'))
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
const offline=process.argv.includes('--offline')
const source=offline?'../../places/sk/localities/zborov/geo/':'geo/'
const dir=offline?source+'release/':'../dist/media/',a=load(dir+'audit.json'),base=load(source+'source.json')
const modern=offline?(await import('../rooftops.js')).modern:load(dir+'valley-map.json').modern
const rescan=load(dir+'review.json')
assert.equal(rescan.audit,sha(dir+'audit.json'))
assert.equal(Object.keys(rescan.features).length,1975)
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'atlas26-'))
try{
 // The TIFF audit predates the fitted parish. These two fingerprints were
 // measured on the same pre-change export, first whole, then omitting only
 // ID 51103422. Reinsert the surveyed approach for that comparison.
 const auditExport='d76727bc2dc47d1359c0cca6972652dbe72c867cad923ce27090d8b22d659e39'
 const outsideParish='c59aa6289ae075f509503dedb88b35d5b7c0dd62c88dda1ad4feb812b311bf7e'
 const digest=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex')
 const project=(...args)=>execFileSync(process.execPath,['geo/project.mjs',temp,...args],{stdio:'inherit'})
 project('--atlas-reference')
 const reference=load(path.join(temp,'emitted.json'))
 for(const [k,h] of Object.entries(a.files)){
  if(k==='emitted.json')assert.equal(h,auditExport)
  else assert.equal(sha(source+k),h,'Outdated or altered geometry. Re-run the image checks for '+k)
 }
 const audited=structuredClone(reference)
 const originalsByRoad=load(source+'roads.json')
 const pathIndex=originalsByRoad.findIndex(row=>row[3]==='1116218253')
 const approach=audited.roads[pathIndex][1]
 const {parish}=await import('../precincts.js')
 assert.deepEqual(approach.at(-1),parish.approach.at(-1))
 assert.deepEqual(approach.slice(0,5),originalsByRoad[pathIndex][1].slice(0,5))
 audited.roads[pathIndex][1]=originalsByRoad[pathIndex][1]
 delete audited.poses['51103422']
 delete audited.parish
 assert.equal(digest(audited),outsideParish,'Unexpected change outside St Margaret and its entrance path')
 // Pin the new projection and collisions separately. They have no TIFF score.
 assert.equal(digest([reference.poses['51103422'],reference.parish]),
   '183a04ffbd6b2e419a8ad2f87034116b759d6d946294e6ec9e933873f24167b5','Check the fitted parish and walk its entrances')
 const changed=()=>new Set(load(path.join(temp,"frontages.json")))
 const retired=changed()
 project()
 const renewed=changed()
 assert(retired.size&&renewed.size)
 const live=load(path.join(temp,'emitted.json'))
 const {properties,coveredBy}=await import('../duklianska2026.js')
 const {surveyHeights}=await import('../rooftops.js')
 const assemblies=load(source+'joined25.json')
 const joined={}
 for(const [main,{parts,stacks}] of Object.entries(assemblies)){
   for(const part of parts){
     assert(!joined[part]&&!assemblies[part],part)
     joined[part]=main
   }
   for(const [id,points] of Object.entries(stacks)){
     assert(id===main||parts.includes(id),id)
     for(const [x,z] of points){
       const cap=live.poses[id].faces.some(([m,,,r])=>m==='stone'&&
         Math.hypot(...[0,1].map(i=>r.reduce((sum,p)=>sum+p[i],0)/4-[x,z][i]))<.001)
       assert(cap,id+' missing chimney cap')
     }
   }
 }
 const ridges=load(source+'ridges25.json')
 const outlines=load(source+'buildings.json')
 const boxes=load(source+'boxes.json')
 const pitch=load(path.join(temp,'pitch.json'))
 assert.equal(Object.values(pitch).filter(p=>!p.basis).length,793)
 const soffits=new Set(load(path.join(temp,'soffits.json')))
 assert(soffits.size>0)
 const roofFaces=p=>p.faces.filter(([m])=>['metal','ceramic','slate','tile'].includes(m))
 function checkSoffit(now,id){
   for(const [,lo,hi,[a,b,c]] of roofFaces(now)){
     const underside=[a,c,b,b]
     const soffit=now.faces.some(([m,l,h,ring])=>m==='plain'&&
       Math.abs(lo-l-.13)<.002&&Math.abs(hi-h-.13)<.002&&
       ring.every(([x,z],i)=>x===underside[i][0]&&z===underside[i][1]))
     assert(soffit,id+' missing pitched soffit')
   }
 }
 // Only a verified underside may differ from the archived plan. The
 // surveyed roof triangles, other materials and height checks still apply.
 const comparable=(p,id)=>soffits.has(id)?{...p,faces:p.faces.filter(([m])=>m!=='plain')}:p
 const plan=(p,id)=>comparable(p,id).faces.map(([m,,,ring])=>[m,ring])
 let triangles=0
 for(const id of soffits){
   assert(!ridges[id]&&!joined[id]&&!properties.has(id),id)
   const old=reference.poses[id],now=live.poses[id]
   const panels=p=>p.faces.filter(([m])=>m==='plain')
   assert(panels(old).length&&panels(old).every(([,l,h])=>l===h),id)
   const count=roofFaces(now).length
   assert(count>0&&panels(now).length===count,id)
   checkSoffit(now,id)
   triangles+=count
 }
 console.log(soffits.size,'inferred pitched soffits checked across',triangles,'triangles')
 const peak=p=>Math.max(...p.faces.filter(([m])=>['metal','ceramic','slate','tile'].includes(m)).map(f=>f[2]))
 for(const [id,{ground,eave,before,after,basis}] of Object.entries(pitch)){
   const old=reference.poses[id],now=live.poses[id]
   assert(!properties.has(id)&&surveyHeights.has(id)&&after>=.3,id)
   if(!basis)assert(before>after,id)
   else{
     assert(['deep','frontage','saris'].includes(basis),id)
     if(basis==='deep')assert(after>before,id)
     assert(Math.abs(eave+after-surveyHeights.get(id))<.001,id)
   }
   if(!ridges[id]&&!joined[id])assert.deepEqual(plan(now,id),plan(old,id),id)
   assert.equal(now.lo,old.lo,id)
   if(basis==='saris'){
     // Both old and new shells carry a 0.86 m chimney with a 13 cm cap.
     for(const [pose,rise] of [[old,before],[now,after]]){
       assert(Math.abs(peak(pose)-ground-eave-rise-.925)<.001,id)
       assert(pose.faces.some(([m,,h])=>['metal','ceramic'].includes(m)&&Math.abs(h-ground-eave-rise)<.001),id)
     }
     continue
   }
   assert(Math.abs(peak(old)-ground-eave-before)<.001,id)
   const delta=Math.abs(peak(now)-ground-surveyHeights.get(id))
   assert(delta<(joined[id] ? .5 : .001),id)
 }
 console.log(Object.keys(pitch).length,'register height fits including',Object.keys(joined).length,'shared roofs')
 // A new ridge splits the same plan into different triangles. Check the
 // projected area, eave vertices, apex and actual split in the fitted frame.
 const projected=p=>roofFaces(p).reduce((sum,[,,,ring])=>sum+Math.abs(ring.reduce((a,[x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length]
   return a+x*v-z*u
 },0))/2,0)
 for(const [id,[axis,start,end,offset,profile]] of Object.entries(ridges)){
   const old=reference.poses[id],now=live.poses[id]
   assert(['x','z'].includes(axis)&&start>=0&&end>=0&&start+end<100&&offset>0&&offset<100,id)
   assert(Math.abs(projected(old)-projected(now))<.02,id)
   assert(Math.abs(peak(now)-(pitch[id]?pitch[id].ground+surveyHeights.get(id):peak(old)))<.001,id)
   assert.equal(now.lo,old.lo,id)
   const [x,z,,,a]=boxes[id],c=Math.cos(a),s=Math.sin(a)
   const local=([u,v])=>{
     const A=(u-x)*c-(v-z)*s,B=(u-x)*s+(v-z)*c
     return axis==='x'?[A,B]:[B,A]
   }
   checkSoffit(now,id)
   const pts=roofFaces(now).flatMap(f=>f[3].map(local))
   const edges=outlines[id][1].map(local)
   for(const [u,v] of edges)assert(pts.some(([i,j])=>Math.hypot(i-u,j-v)<.001),id)
   const fraction=(v,i)=>{
     const span=edges.map(p=>p[i]),low=Math.min(...span)
     return 100*(v-low)/(Math.max(...span)-low)
   }
   const [low,high]=profile?.band??[0,100]
   const ridge=low+(high-low)*offset/100
   const crest=pts.filter(([u,v])=>Math.abs(fraction(v,1)-ridge)<.01).map(([u])=>fraction(u,0))
   assert(crest.length>=2&&Math.min(...crest)>=start-.01&&Math.max(...crest)<=100-end+.01,id)
   assert(Math.max(...crest)-Math.min(...crest)>1,id)
   for(const [left,right,near,far,a,b,ratio] of profile?.wings??[]){
     assert(left>=0&&left<right&&right<=100&&near>=0&&near<far&&far<=100,id)
     assert(a>=0&&b>=0&&a+b<far-near&&ratio>0&&ratio<=100,id)
     assert((near===0||a>0)&&(far===100||b>0),id)
     // Require an exposed run along the secondary ridge. A hidden solid
     // inside the existing roof must not count as an additional volume.
     const wing=pts.filter(([u])=>Math.abs(fraction(u,0)-(left+right)/2)<.01)
       .map(([,v])=>fraction(v,1)).filter(t=>t>=near+a-.01&&t<=far-b+.01)
     assert(Math.max(...wing)-Math.min(...wing)>1,id)
   }
 }
 const fronts=load(source+'fronts24.json')
 for(const [id,design] of Object.entries(fronts)){
   const gutter=Math.min(...roofFaces(live.poses[id]).map(f=>f[1]))
   assert(Math.abs(gutter-pitch[id].ground-design.eave)<.002,id+' fitted eave')
 }
 console.log(Object.keys(ridges).length,'registered roof profiles checked')
 // Check the emitted triangles in the main building's coordinate system,
 // independently of the extension's local axes, ground height and order.
 const walls=id=>{
   const [ring,,shared]=outlines[id]
   return shared.map(i=>JSON.stringify([ring[i],ring[(i+1)%ring.length]].sort()))
 }
 for(const [main,{parts}] of Object.entries(assemblies)){
   const connected=new Set([main])
   for(const id of connected){
     const seams=walls(id)
     for(const part of parts)if(walls(part).some(w=>seams.includes(w)))connected.add(part)
   }
   assert.equal(connected.size,parts.length+1,main+' detached roof')
 }
 for(const [id,main] of Object.entries(joined)){
   assert(pitch[id]&&!ridges[id]&&!joined[main],id)
   const [axis,left,right,offset]=ridges[main]
   const parent=live.poses[main],now=live.poses[id]
   const [x,z,,,a]=boxes[main],c=Math.cos(a),s=Math.sin(a)
   const transverse=([u,v])=>axis==='x'?(u-x)*s+(v-z)*c:(u-x)*c-(v-z)*s
   const along=([u,v])=>axis==='x'?(u-x)*c-(v-z)*s:(u-x)*s+(v-z)*c
   const edge=outlines[main][1],span=edge.map(transverse)
   const low=Math.min(...span),high=Math.max(...span),mid=low+(high-low)*offset/100
   const top=peak(parent),base=Math.min(...roofFaces(parent).map(f=>f[1]))
   const height=q=>{
     const v=transverse(q)
     const slope=top-(top-base)*Math.abs(v-mid)/(v<mid?mid-low:high-mid)
     return fronts[id]?Math.max(slope,pitch[id].ground+fronts[id].eave):slope
   }
   const side=along(boxes[id])<0?left:right
   assert.equal(side,0,id+' cannot extend a hip')
   const verts=roofFaces(now).flatMap(f=>f[3])
   for(const [x,z] of outlines[id][1])assert(verts.some(([u,v])=>Math.hypot(u-x,v-z)<.001),id)
   assert(Math.abs(projected(reference.poses[id])-projected(now))<.02,id)
   assert(Math.abs(peak(now)-top)<.001,id)
   for(const [,lo,hi,ring] of roofFaces(now)){
     const values=ring.map(height)
     assert(Math.abs(Math.min(...values)-lo)<.002&&Math.abs(Math.max(...values)-hi)<.002,id)
   }
 }
 // A raised fallback eave must translate the roof vertically, without
 // acquiring a different footprint, replacing evidence or moving the base.
 const eaves=load(path.join(temp,'eaves.json'))
 // Compare the new gables to the archived roof plan clipped independently
 // triangle by triangle. A row may lose overhang beyond a shared wall,
 // never a wall corner, a surveyed peak or an unrelated face.
 const parties=load(path.join(temp,'parties.json')),pairs=new Map()
 const rowStacks=load(source+'terraces25.json')
 for(const id of Object.keys(rowStacks))assert(parties[id],id+' stack outside terrace')
 let removed=0
 for(const [id,indices] of Object.entries(parties)){
   assert(soffits.has(id)&&!surveyHeights.has(id)&&!fronts[id]&&!assemblies[id],id)
   const old=reference.poses[id],now=live.poses[id],ring=outlines[id][0]
   const prior=roofFaces(old),current=roofFaces(now)
   const lift=eaves[id]?eaves[id].after-eaves[id].before:0
   assert.equal(now.lo,old.lo,id)
   assert(Math.abs(peak(now)-peak(old)-lift)<.002,id+' changed ridge height')
   const low=faces=>Math.min(...faces.map(f=>f[1]))
   assert(Math.abs(low(current)-low(prior)-lift)<.002,id+' changed gutter height')
   assert.deepEqual(new Set(current.map(f=>f[0])),new Set(prior.map(f=>f[0])),id)
   const other=p=>p.faces.filter(f=>f[0]!=='plain'&&!roofFaces(p).includes(f))
   const extra=other(now)
   for(const [x,z] of rowStacks[id]??[]){
     const centre=([,,,r])=>Math.hypot(...[0,1].map(i=>r.reduce((sum,p)=>sum+p[i],0)/4-[x,z][i]))
     for(const material of ['wall','stone']){
       // The survey export keeps the top and bottom of each block.
       for(let j=0;j<2;j++){
         const index=extra.findIndex(f=>f[0]===material&&centre(f)<.001)
         assert(index>=0,id+' missing roof projection '+material)
         extra.splice(index,1)
       }
     }
   }
   assert.deepEqual(extra,other(old),id)
   const verts=current.flatMap(f=>f[3])
   let expected=prior.map(f=>f[3].slice(0,3))
   for(const i of indices){
     assert(outlines[id][2].includes(i),id)
     const a=ring[i],b=ring[(i+1)%4],key=[a.join(','),b.join(',')].sort().join('/')
     const [x,z]=a,u=b[0]-x,v=b[1]-z
     const distance=([r,s])=>((s-z)*u-(r-x)*v)/Math.hypot(u,v)
     const sign=Math.sign(distance(ring[(i+2)%4]))
     if(!pairs.has(key))pairs.set(key,[])
     pairs.get(key).push(sign*(a.join(',')<b.join(',')?1:-1))
     assert(verts.every(p=>sign*distance(p)>-.0002),id+' crosses party wall')
     expected=expected.map(poly=>{
       const out=[]
       for(const [j,p] of poly.entries()){
         const q=poly[(j+1)%poly.length],h=sign*distance(p),k=sign*distance(q)
         if(h>=0)out.push(p)
         if(h*k<0)out.push(p.map((y,t)=>(h*q[t]-k*y)/(h-k)))
       }
       return out
     })
   }
   const area=expected.reduce((total,poly)=>total+Math.abs(poly.reduce((sum,[x,z],j)=>{
     const [u,v]=poly[(j+1)%poly.length]
     return sum+x*v-z*u
   },0))/2,0)
   assert(Math.abs(projected(now)-area)<.01,id+' missing roof coverage')
   removed+=projected(old)-projected(now)
 }
 for(const sides of pairs.values())assert(sides.length===2&&sides[0]*sides[1]===-1)
 assert(pairs.size>0)
 console.log(pairs.size,'party gables checked, projected area removed',removed)
 for(const [id,{before,after,sill}] of Object.entries(eaves)){
   const old=reference.poses[id],now=live.poses[id],lift=after-before
   assert(!surveyHeights.has(id)&&!pitch[id]&&!ridges[id]&&!joined[id]&&!assemblies[id]&&!fronts[id]&&!properties.has(id),id)
   assert(lift>0&&Math.abs(after-sill-2.48)<1e-6,id)
   if(parties[id])continue // Gutter and ridge lifts checked above on the trimmed plan.
   assert.deepEqual(plan(now,id),plan(old,id),id)
   assert.equal(now.lo,old.lo,id)
   const prior=roofFaces(old),current=roofFaces(now)
   assert(prior.length&&prior.length===current.length,id)
   for(const [i,face] of prior.entries())for(const k of [1,2])
     assert(Math.abs(current[i][k]-face[k]-lift)<.002,id+' changed roof profile')
 }
 console.log(Object.keys(eaves).length,'inferred eaves raised for door clearance')
 assert.equal(properties.size,30)
 for(const id of Object.keys(reference.poses)){
   if(!parties[id]&&!properties.has(id)&&!coveredBy.has(id)&&!pitch[id]&&!ridges[id]&&!eaves[id])assert.deepEqual(comparable(live.poses[id],id),comparable(reference.poses[id],id),id)
 }
 for(const [id,p] of properties){
   const current=live.poses[id]
   assert(current?.faces.length&&current.hi-current.lo>=p.eave,id)
   assert.notDeepEqual(current,reference.poses[id],id)
 }
 const {nearest}=await import("../streetRoute.js")
 const outside=([[x,z],[u,v]])=>{
   const {s,d}=nearest((x+u)/2,(z+v)/2)
   return s<100||s>680||d>46
 }
 assert.deepEqual(live.posts.filter((p,i)=>!renewed.has(i)&&outside(p)),reference.posts.filter((p,i)=>!retired.has(i)&&outside(p)))
 assert.deepEqual(live.decks,reference.decks)
 assert.deepEqual(live.parish,reference.parish)
 // The hall adds one polygon. Each absorbed survey sliver must be
 // inside its host roof, with no separate collision or duplicate mesh.
 const originals=new Set()
 for(const [id,owner] of coveredBy){
   assert.deepEqual(live.poses[id],{coveredBy:owner})
   assert(properties.has(owner)&&reference.poses[id].faces.length)
   const ring=outlines[id][0]
   const panels=live.poses[owner].faces.filter(([m])=>m==='standing')
   // Test the emitted convex panels, including the actual overhang.
   for(const [x,z] of ring)assert(panels.some(([,,,panel])=>{
     const cross=panel.map(([u,v],i)=>{
       const [a,b]=panel[(i+1)%panel.length]
       return (a-u)*(z-v)-(b-v)*(x-u)
     })
     return cross.every(c=>c>=-.0001)||cross.every(c=>c<=.0001)
   }),id+' outside the host roof')
   originals.add(JSON.stringify(ring))
 }
 const remaining=reference.walking.filter(r=>!originals.has(JSON.stringify(r)))
 assert.equal(remaining.length,reference.walking.length-coveredBy.size)
 assert.deepEqual(live.walking.slice(1),remaining)
 console.log('30 replacement builds and the parish checked separately. TIFF scores below apply to the atlas reference.')
 assert.deepEqual(live.roads,modern.r)
 const addresses=new Set(modern.b.map(r=>r[0]))
 for(const [id,f]of Object.entries(a.buildings)){
  assert(live.poses[id])
  assert(addresses.has(id)||f.why==='landmark',id)
  if(!offline)assert.deepEqual(f.src,base.lots[id][0],id)
  if(f.group)assert(live.poses[f.group])
 }
 assert.equal(1714,addresses.size)
}finally{fs.rmSync(temp,{recursive:true,force:true})}
assert.deepEqual(Object.keys(a.buildings).sort(),Object.keys(base.lots).sort())
assert.equal(a.originalNetwork.length,224)
assert.equal(new Set(a.originalNetwork.map(r=>r.k)).size,221)
const covered=new Set(a.roads.flatMap(r=>r.origin))
let checks=0
for(let [i,f] of a.originalNetwork.entries()){
 if(offline)assert.equal(f.k,base.roads[i][0])
 else assert.deepEqual([f.k,f.t,f.n,f.deck,f.p],base.roads[i])
 assert(f.paths.length&&f.paths.every(j=>a.roads[j].origin.includes(f.k))&&covered.has(f.k))
 assert(f.peak<=2.51&&f.tests>=2)
 if(f.gap>.5)assert(a.roads.some(r=>!r.v[0]&&r.gaps?.includes(f.k)),f.k)
 checks+=f.tests
}
assert(checks>=55764)
assert.equal(a.bridges.length,13)
assert.deepEqual(a.bridges.flatMap(r=>r.ways).sort(),base.roads.filter(q=>q[3]).map(q=>q[0]).sort())
assert(a.bridges.every(r=>r.ways.length&&r.l>=2&&r.w>=1.2))
assert.equal(a.roads.reduce((s,r)=>s+r.W.length,0),8497)
for(let r of a.roads){
 assert.equal(r.W.length+1,r.p.length)
 assert(r.W.every(x=>x>0))
}
for(let k of ['overlaps','edges','field','contacts'])assert.deepEqual(a.exceptions[k],[],k)
assert.deepEqual(a.exceptions.sourceGaps,[])
assert(a.originalNetwork.every(o=>o.gap===0))
if(!offline){
assert.deepEqual(a.sites,load('geo/cemetery.json'))
assert.deepEqual([0,1,2].map(i=>a.sites.plots.filter(o=>o[5]===i).length),[682,173,28])
}else{assert(!a.sites && !a.posts)}
if(offline)a.previous=load(source+'previous.json')
else assert.deepEqual(a.previous,load(source+'previous.json'))
assert.equal(Object.keys(a.previous).length,1610)
for(const [k,[old,p]] of Object.entries(a.previous)){
 assert(p.length>2)
 const b=a.buildings[k]
 if(old-b.v[2]>.150001)assert.equal(b.v[0],0,'Unflagged regression at '+k)
}
const floors=load(source+'evidence.json')
function verify(category,items,expected,cap){
 assert.equal(items.length,expected)
 let n=0,review=0,hits=0
 for(const [key,f]of items){
  const [tier,count,frac]=f.v
  assert([0,1,2].includes(tier)&&count>0&&frac>=0&&frac<=1,key)
  const auditId=category+(category==='r'?key.split('-')[0]:key)
  const [second,dim,green,reason]=rescan.features[auditId]
  assert([second,dim,green].every(x=>Number.isInteger(x)&&x>=0&&x<=count)&&second+dim<=count,auditId)
  assert(['joined','clearance','footprint','loss','green','weak','vary','offset','mixed','stable'].includes(reason))
  if(!tier)assert(!['mixed','stable'].includes(reason))
  const floor=floors[category][key]
  assert(floor&&tier>=floor[0]&&frac>=floor[1]-.025,category+' evidence decreased at '+key)
  assert.equal(atob(f.signal).length,Math.ceil(count/4),key)
  let good=0
  n+=stations(f,(x,z,code)=>{
   assert(Number.isFinite(x)&&Number.isFinite(z)&&code>=0&&code<=2,key)
   if(code===2)good++
  })
  assert(Math.abs(good/count-frac)<=.000501,key)
  if(!tier)review++
  hits+=good
 }
 assert(review<=cap)
 console.log(category,expected,'features,',hits,'of',n,'matching edge samples,',review,'needing review')
 return n
}
const samples=verify('b',Object.entries(a.buildings),1718,299)+verify('r',a.roads.map((r,i)=>[i+'-'+r.k,r]),244,83)+verify('c',a.bridges.map(r=>[r.k,r]),13,1)
assert(samples>=188329)
if(!offline){
for(let x=0;x<13;x++)for(let y=0;y<15;y++){
 const file=dir+'survey/'+x+'-'+y+'.webp',buf=fs.readFileSync(file)
 assert.equal(buf.subarray(8,12).toString(),'WEBP')
 assert.equal(buf.readUInt32LE(4)+8,buf.length)
 assert.equal(sha(file),floors.tiles[x+'-'+y],file)
}
for(const file of ['samples.js','atlas.js'])assert.equal(sha(dir+file),sha('geo/'+file))
assert.equal(sha('../dist/atlas.html'),sha('geo/atlas.html'))
assert(fs.readFileSync('../dist/index.html','utf8').includes('atlas.html'))
}
console.log('Confirmed two sets of',samples,'profiles,',checks,'map probes',offline?'(offline data)':'and 195 tiles.')
