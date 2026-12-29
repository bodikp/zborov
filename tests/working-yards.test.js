import test from 'node:test'
import assert from 'node:assert/strict'
import {workingYards,entrySide} from '../assets/architecture/yards.js'
import {lotPoint,overlaps,roadSegments,settleSites} from '../assets/architecture/sites.js'

test('a reviewed omission survives changes to neighbouring clearance',()=>{
  const rows=[['first',0,0,10,6,0],['second',14,0,10,6,0],['third',28,0,10,6,0]]
  const omitted={second:'first',third:null}
  for(const reserved of [[],[{x:14,z:0,w:8,d:7,a:0}]]){
    const sites=settleSites(rows,{surveyed:false,reserved,omitted,fitEdges:true})
    assert.deepEqual(sites.lots.map(p=>p.id),['first'])
    assert.equal(sites.free({x:28,z:0,w:3,d:3,a:0},'first'),false)
    assert.equal(sites.reduced,0)
  }
  assert.equal(settleSites(rows,{surveyed:false}).lots.length,3)
})

test('an inferred fit remains inside its original mark and behind prior accepted lots',()=>{
  const rows=[['near',0,0,12,6,0],['other',-13,0,10,6,0]]
  const reserved=[{x:6,z:0,w:3,d:8,a:0}]
  const strict=settleSites(rows,{reserved,surveyed:false})
  assert.deepEqual(strict.lots.map(p=>p.id),['other'])
  const {lots,reduced}=settleSites(rows,{reserved,surveyed:false,fitEdges:true})
  assert.equal(reduced,1)
  assert.deepEqual(lots[0],strict.lots[0])
  assert.equal(lots[1].id,'near')
  assert(Math.abs(lots[1].x)+lots[1].w/2<=6)
  assert(!overlaps(...lots)&&!overlaps(lots[1],reserved[0]))
})

test('a blocked end preserves the full clear span even on a rotated site',()=>{
  for(const a of [0,.62,Math.PI/2]){
    const source={x:5,z:-8,a}
    const [x,z]=lotPoint(source,6,0)
    const reserved=[{x,z,w:3,d:8,a}]
    const rows=[['lot',5,-8,12,6,a]]
    const {lots:[p],collides}=settleSites(rows,{reserved,surveyed:false,fitEdges:true})
    assert.equal(p.d,6)
    assert.equal(p.w,12*.76)
    assert(!overlaps(p,reserved[0]))
    const [u,v]=lotPoint(p,0,2.99)
    assert(collides({x:u,z:v,w:.05,d:.05,a}))
  }
})

test('restoring a source dimension cannot displace a later neighbour',()=>{
  const rows=[['first',0,0,12,6,0],['later',0,5,8,4,0]]
  const reserved=[{x:6.8,z:0,w:2,d:8,a:0}]
  const {lots}=settleSites(rows,{reserved,surveyed:false,fitEdges:true})
  assert.equal(lots.length,2)
  assert.equal(lots[0].d,6*.78)
  assert.equal(lots[1].d,4)
  assert(!overlaps(...lots))
})

test('openings drive paths, boundary gaps and planting exclusions together',()=>{
  const lots=[{x:0,z:0,w:15,d:7,a:0,id:'range'}]
  const roads=roadSegments([[4,[[-25,12],[25,12]]]])
  const doors=[{id:'range',toe:[0,3.7],out:[0,4.7],drive:true}]
  const yards=workingYards(lots,doors,roads)
  assert.equal(yards.access.length,1)
  const [route]=yards.access
  assert.equal(route.width,2.4)
  assert.deepEqual(route.points.at(-1),[0,12])
  assert(yards.rails.length&&yards.beds.length)
  for(const q of [...yards.rails,...yards.beds,...yards.trees]){
    assert(!overlaps(q,{x:0,z:8,w:2.4,d:8,a:0}))
    assert(!overlaps(q,lots[0]))
    assert(!overlaps(q,roads[0]))
  }
  for(const rail of yards.rails){
    const end=lotPoint(rail,rail.w/2,0)
    assert(Math.hypot(...end.map((v,i)=>v-rail.r[i]))<1e-8)
  }
})

test('access can turn around a range, never through a water reservation',()=>{
  const lot={id:'barn',x:0,z:0,w:8,d:6,a:0}
  const door={id:'barn',toe:[0,3.4],out:[0,4.4]}
  const roads=roadSegments([[4,[[-18,-14],[18,-14]]]])
  const route=workingYards([lot],[door],roads).access[0]
  assert(!route.unresolved&&route.points.length>=4)
  const wagon={...door,drive:true}
  assert(workingYards([lot],[wagon,wagon],[]).access.every(r=>r.unresolved))
  const lane=workingYards([lot],[wagon],roads).access[0]
  assert(!lane.unresolved&&lane.width>=2)
  const water={x:0,z:-9,w:300,d:4,a:0}
  assert(workingYards([lot],[door],roads,[water]).access[0].unresolved)
  const adjacent={x:0,z:5,w:9,d:3,a:0}
  const choose=entrySide([lot],[adjacent])
  assert.equal(choose(lot,'barn',0,{width:8,depth:6,parts:{}}),Math.PI)
})

test('nominal rut spacing matches the iron rims in the registered village frame',async()=>{
  const {vehicle}=await import('../assets/vehicles/transport.js')
  const {Vector3}=await import('three')
  const {rutOffset}=await import('../packages/world/roads.js')
  const {at}=await import('../packages/world/atlas.js')
  const wagon=vehicle('wagon'),v=new Vector3()
  const contacts=[[],[]]
  wagon.updateMatrixWorld(true)
  wagon.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
      if(v.y<.002&&Math.abs(v.z)>.2)contacts[Number(v.z>0)].push(v.z)
    }
  })
  const [left,right]=contacts.map(z=>(Math.min(...z)+Math.max(...z))/2)
  const [x,z]=at(0,-rutOffset),[X,Z]=at(0,rutOffset)
  assert(Math.abs(right-left-Math.hypot(X-x,Z-z))<.001)
})

test('wheel wear fades on sharp bends but continues at collinear joins',async()=>{
  const {roadField}=await import('../packages/world/roads.js')
  const field=roadField()
  field.build({r:[[6,[[0,0],[20,0],[40,0],[40,20]]]]},1955)
  const wear=(x,z)=>field.tex.image.data[4*(3000*1.5*(z+900)+1.5*(x+1000))+2]
  assert(wear(20,0)>235)
  assert(wear(40,0)<30)
  assert(wear(40,10)>235)
  field.tex.dispose()
})

test('low bank cover still respects paths crossing the water reservation',()=>{
  const bank={x:0,z:0,w:15,d:40,a:0,water:true}
  const path=roadSegments([[2,[[-14,0],[14,0]]]])
  const {blocked,groundBlocked}=workingYards([],[],[],[bank],path)
  const point={x:6,z:4,w:.48,d:.48,a:0}
  assert(blocked(point))
  assert(!groundBlocked(point))
  assert(groundBlocked({...point,z:0}))
})

test('intersecting dirt roads keep a packed bed without interpolating across unrelated wheel marks',async()=>{
  const {roadField}=await import('../packages/world/roads.js')
  const field=roadField()
  const horizontal=[6,[[-20,0],[20,0]]],vertical=[5,[[0,-20],[0,20]]]
  const pixel=(x,z)=>{
    const i=4*((1350+z)*3000+1500+x)
    return field.tex.image.data.slice(i,i+4)
  }
  for(const r of [[horizontal,vertical],[vertical,horizontal]]){
    field.build({r},1955)
    for(let i=-2;i<=1;i++)for(let j=-2;j<=1;j++){
      const [edge,,wear,surface]=pixel(i,j)
      assert(edge>76&&surface===83)
      assert.equal(wear,0)
    }
    assert.equal(pixel(15,0)[2],255)
    assert.equal(pixel(0,15)[2],255)
  }
  field.tex.dispose()
})

test('boundary fragments need a matching run across the gap and share exact posts',()=>{
  const lot={x:0,z:0,w:15,d:7,a:0,id:'range'}
  const boundary=(x,w)=>workingYards([lot],[],[],w?[{x,z:-8.7,w,d:1,a:0}]:[]).rails
  const whole=boundary()
  assert.equal(whole.length,9)
  for(let i=1;i<whole.length;i++)assert.deepEqual(whole[i].l,whole[i-1].r)
  assert.deepEqual(boundary(2.3,14),[])
  assert.deepEqual(boundary(0,9).map(q=>q.j),[0,1,7,8])
})

test('timber decks end at both landings and carry wear across the graded upper face',async()=>{
  const {timberDeck}=await import('../assets/architecture/components.js')
  const {toolsFor}=await import('../assets/architecture/batch.js')
  const {wagonTrack}=await import('../assets/vehicles/types.js')
  for(const [w,track] of [[2.45,0],[6.1,wagonTrack]]){
    const tops=[]
    const tools=toolsFor({quad(m,c,A,B,C,D,shade,grain){
      if(Array.isArray(shade))tops.push({A,B,C,D,shade,grain})
    }},(x,y,z)=>[x,y+.04*x,z])
    timberDeck(tools,{id:'test',len:29,w},track)
    assert(tops.length)
    let edge=-14.5
    const widths=new Set()
    for(const {A,B,C,D,shade,grain} of tops){
      assert(A[2]>D[2]&&B[0]>A[0])
      assert(grain[0]===0&&grain[2]<0)
      for(const [x,y] of [A,B,C,D])assert(Math.abs(y-.04*x-.0005)<1e-8)
      if(A[2]===w/2){
        assert(Math.abs(A[0]-edge-.0025)<1e-8)
        edge=B[0]+.0025
        widths.add((B[0]-A[0]).toFixed(3))
      }
      if(shade[0]<1)assert(Math.abs(Math.abs(A[2])-track/2)<.071)
    }
    assert.equal(tops.filter(q=>q.shade[0]<1).length,Math.ceil(29/.36)*(track?2:1))
    assert(widths.size>10)
    assert(Math.abs(edge-14.5)<1e-8)
  }
})

test('a recovered span must also clear both eaves and the whole painted road',()=>{
  const rows=[['first',0,0,12,6,0],['later',0,5.6,8,4,0]]
  const reserved=[{x:6.8,z:0,w:2,d:8,a:0}]
  const options={surveyed:false,fitEdges:true,reserved}
  assert.equal(settleSites(rows,options).lots[0].d,6)
  assert.equal(settleSites(rows,{...options,overhang:.37}).lots[0].d,6*.78)
  const margins=[{x:0,z:5.2,w:8,d:4,a:0}]
  assert.equal(settleSites(rows.slice(0,1),{...options,overhang:.37,margins}).lots[0].d,6*.78)
})

test('planted margins leave the full path open without moving the remaining plants',()=>{
  const line={id:'orchard',path:[[-18,0],[18,0]],depth:1.2,height:1.4}
  const roads=roadSegments([[7.6,[[0,-12],[0,12]]]])
  const walks=roadSegments([[2.1,[[11,-12],[11,12]]]])
  const all=workingYards([],[],[],[],[],{boundaries:[line]})
  const fitted=workingYards([],[],roads,[],walks,{boundaries:[line]})
  const masks=[...roads,...walks].map(q=>({...q,d:q.d/.85}))
  assert.deepEqual(fitted.beds,all.beds.filter(b=>!masks.some(q=>overlaps(b,q))))
  assert(fitted.beds.length<all.beds.length)
  for(const side of [-1,1])assert(fitted.beds.some(b=>b.x*side>5))
  for(const bed of fitted.beds)assert(fitted.groundBlocked(bed))
  assert(!fitted.rails.length)
  const tree=[-10,0,8]
  const saved=workingYards([],[],[],[],[],{boundaries:[line],trees:[tree]})
  assert(saved.beds.length>0&&saved.beds.length<all.beds.length)
  assert(!saved.blocked({x:tree[0],z:tree[1],w:2,d:2,a:0}))
})

test('a planted return follows its own bearing and avoids buildings and entrances',()=>{
  const lots=[{x:1,z:0,w:10,d:5,a:0,id:'shed'}]
  const roads=roadSegments([[4,[[-22,14],[22,14]]]])
  const doors=[{id:'shed',toe:[0,3],out:[0,4],drive:true}]
  const edges=[{id:'rear',path:[[-20,9],[18,9],[18,-15]],height:1.3,depth:1}]
  const {beds,access}=workingYards(lots,doors,roads,[],[],{boundaries:edges})
  const rows=beds.filter(b=>b.id.startsWith('boundary/'))
  assert(rows.some(b=>Math.abs(b.a-Math.PI/2)<.001))
  const paths=roadSegments(access.map(a=>[a.width/.85,a.points]))
  assert(rows.some(b=>b.x<0)&&rows.some(b=>b.x>0))
  for(const b of rows)assert(![...paths,...lots].some(q=>overlaps(b,q)))
})

test('worn thresholds share a falloff between the road field and transformed turf',async()=>{
  const {entranceAprons,apronWear,settlementCover}=await import('../assets/ground/settlement.js')
  const {roadField}=await import('../packages/world/roads.js')
  const path={width:1.2,points:[[-2,0],[0,0],[4,0],[4,8]]}
  const aprons=entranceAprons([path,{...path,unresolved:true}])
  assert.equal(aprons.length,1)
  const turns=entranceAprons([{...path,width:2.4,drive:true}])
  assert.equal(turns.length,2)
  assert(turns[0].r>aprons[0].r)
  assert.equal(apronWear(turns[1],4,8),0)
  const cover=settlementCover({height:()=>0,grid:(x,z)=>[x-10,z],beds:[[0,0]],aprons})
  const field=roadField()
  field.build({r:[[path.width,path.points]],aprons},1955)
  for(const i of [0,1,4]){
    const u=(i+.5)/1.5,v=1/3
    const expected=apronWear(aprons[0],u,v)
    assert(Math.abs(cover(u+10,v).wear-expected)<1e-8)
    assert.equal(field.tex.image.data[4*(1350*3000+1500+i)+2],Math.round(expected*255))
  }
  field.tex.dispose()
})

test('wagon access carries paired tracks without changing foot traffic or modern paint',async()=>{
  const {roadField}=await import('../packages/world/roads.js')
  const {entranceAprons}=await import('../assets/ground/settlement.js')
  const field=roadField(),points=[[-12,0],[12,0]]
  const aprons=entranceAprons([{points:[[-2,0],[0,0]],width:1.4}])
  function sample(year,drive,sites=[]){
    field.build({r:[[2.4,points,undefined,drive]],aprons:sites},year)
    const k=4*(1350*3000+1500)
    return Array.from(field.tex.image.data.slice(k,k+4))
  }
  assert.deepEqual(sample(1955,false).slice(2),[0,47])
  assert.deepEqual(sample(1955,true,aprons).slice(2),[255,83])
  // The outer cart-road texel must not bleed blue into open ground.
  const margin=4*(1354*3000+1500)
  assert.equal(field.tex.image.data[margin+3],83)
  assert.equal(field.tex.image.data[margin+2],0)
  assert.deepEqual(sample(2026,true,aprons),sample(2026,false))
  field.tex.dispose()
})

test('a stone stair fits its actual toe across a steep crossfall',async()=>{
  const {terrainSteps}=await import('../assets/architecture/front.js')
  const opening={x:0,z:0,width:1.02,base:.68,limit:3.1,clear:()=>true}
  for(const grade of [(x,z)=>.17*x+.04*z,(x,z)=>-.12*x-.08*z,()=>0]){
    const {extra,steps,sill,ground}=terrainSteps(grade,opening)
    assert(steps>1)
    const rise=(sill-ground)/steps
    assert(rise>=.08999&&rise<=.17501)
    for(const sign of [-1,1]){
      const y=grade(sign*(opening.width+extra)/2,.47+.295*(steps-1))
      assert(ground+rise>y&&ground+rise-y<=.20)
    }
  }
  assert.equal(terrainSteps(()=>0,{...opening,clear:()=>false}),undefined)
})

test('stone stair landing leaves a full going on every lower step',async()=>{
  const {stoneTread}=await import('../assets/architecture/front.js')
  for(let steps=1;steps<=14;steps++){
    let edge
    for(let i=0;i<steps;i++){
      const {centre,depth}=stoneTread(i,steps)
      const next=centre+depth/2
      if(i){
        assert(centre-depth/2<edge)
        assert(Math.abs(next-edge-.295)<1e-9)
      }else assert(centre-depth/2<0&&next>=.47)
      edge=next
    }
    assert(Math.abs(edge-(steps>1?.47+(steps-1)*.295:.63))<1e-9)
  }
})
