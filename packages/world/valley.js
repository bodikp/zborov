import {parishMaterials} from './parishReconstruction.js'
import {groundVisibility} from '../../assets/materials/ground-visibility.js'
import {streamSurface} from '../../assets/materials/stream.js'
import {entrySide} from '../../assets/architecture/yards.js'
import {fieldCover,fieldStrips} from '../../assets/ground/strips.js'
import {walkLine} from './villageWalk.js'
import {fitYards} from './workingYards.js'
import {inferService} from '../../assets/architecture/resolve.js'
import {partyGables} from './geo/terraces.js'
import {simpleBuilding} from '../../assets/architecture/simple-building.js'
import {roofPatch,timberDeck} from '../../assets/architecture/components.js'
import {fronts} from './geo/fronts.js'
import {wayside} from '../../assets/architecture/wayside.js'
import {site as memorial} from './geo/gardens.js'
import planting from '../../places/sk/localities/zborov/worlds/2026/ground.json' with {type:'json'}
import {construction,toolsFor} from '../../assets/architecture/batch.js'
import {familyById,coverings} from '../../assets/architecture/catalog.js'
import {propertyNetwork,paintCourts,villageProperties} from './propertyNetwork.js'
import {regionalBuilder} from './regional.js'
import {streetLayer} from './streetLayer.js'
import {streetTrees,drawTrees} from './streetTrees.js'
import {waterProfile,settlementCover} from '../../assets/ground/settlement.js'
import {forecourts} from './precincts.js'
import {finishLibrary,applyLandmarkFinish} from '../../assets/materials/architecture.js'
import {illuminate,finishPanels} from './studio/light.js'
import {sectors} from './sector.js'
import {understory,sophiaYard} from './studio/add.js'
import {frontage,sidewalks,dress} from './frontage.js'
import {sarHouse,sarisById} from './sariska.js'
import canopy from '../../places/sk/localities/zborov/geo/tree25.json' with {type:'json'}
import {propertyPose} from './streetRoute.js'
import {properties,construct,lotPoint,streetBuildings,coveredBy} from './duklianska2026.js'
import {byId,renderHouse} from './duklianska.js'
import {wagonTrack} from '../../assets/vehicles/types.js'
import {roadField} from './roads.js'
import {accessEdges,obstructs} from './streetAccess.js'
import {detailStreet} from './streetCraft.js'
import samples from '../../places/sk/localities/zborov/geo/roof25.json' with {type:'json'}
export const roofTones={red:0xb95743,rust:0x976353,silver:0xbdc1bf,zinc:0x84888b,graphite:0x54575a,coal:0x36383c}
import * as T from 'three'
import {at,grid,angle} from './atlas.js'
import {H,hash,noise,surveyGround,surveySurface,channelRadius,shoreline} from './land.js'
import joined from '../../places/sk/localities/zborov/geo/joined25.json' with {type:'json'}
import ridges from '../../places/sk/localities/zborov/geo/ridges25.json' with {type:'json'}
import {old,modern,surveyHeights} from './rooftops.js'
import {buildZborovLandmarks} from './heritage.js'
import {pigment} from './landmarkFinish.js'
import {painter,tint} from './villageCraft.js'
import {span,bridges,registry} from './ford.js'
import channel from '../../places/sk/localities/zborov/geo/channel.json' with {type:'json'}
const {sqrt,cos,sin,min,max,abs,PI,hypot}=Math
import {townAssembly,datedSettlement} from '../../assets/scenes/town.js'
import {data as traced,spans,boxes,rowStacks} from './geo/district.js'
import {roadSegments,settleSites,overlaps,roofProfile} from '../../assets/architecture/sites.js'
import {buildFootprint,continuedRoof} from '../../assets/architecture/footprint.js'
export {registry}
export const estates={}
export function historicCover({accepted,groves,layout,yards,crops},collides){
  return settlementCover({grid,noise,height:surveyGround,blocked:yards?.groundBlocked??collides,
    lots:accepted.map(({x,z,w,d,a})=>({at:[x,z],width:w,depth:d,yaw:a})),
    aprons:yards?.aprons,beds:yards?.beds.map(b=>[b.x,b.z]),fields:layout.fields,crops,
    trees:groves.map(([x,z,h])=>({x,z,h})),
    roads:layout.r.flatMap(([w,path,widths])=>path.slice(1).map((b,i)=>({a:path[i],b,r:(widths?.[i]??w)*.5}))),
    shoreline
  })
}

export function settlement(scene,maps,mask,refresh=()=>{},daylightURL){
 const assembly=townAssembly({group:scene})
 const group=parent=>assembly.section(undefined,parent)
 const bank=group(scene)
 let root=painter(maps,bank,[],'Kamenec'),B=root.block
 // The shore is cut into the survey. This strip intersects the banks below the bridges.
 root.world(0,0,0,0)
 let last
 const arc=[0],cuts=10
 for(let i=0;i<channel.length;i++){
   let [a,b]=channel[max(i-1,0)],[c,d]=channel[min(i+1,channel.length-1)],[x,z,y]=channel[i]
   let w=channelRadius/hypot(d-b,c-a)
   // Sample the submerged terrain across each existing section. Keep the
   // original bank limits and water level at every station.
   const sides=Array.from({length:cuts+1},(_,j)=>{
     const offset=(2*j/cuts-1)*w
     const [u,v]=at(x+offset*(d-b),z-offset*(c-a))
     return [u,y-475,v]
   })
   if(last)for(let j=0;j<cuts;j++)root.quad('metal',0x487572,last[j],last[j+1],sides[j+1],sides[j],1)
   if(i)arc.push(arc[i-1]+hypot(x-a,z-b))
   last=sides
 }
 root.finish()
 for(const item of bank.children){
   const {uv,position}=item.geometry.attributes
   const bed=new T.BufferAttribute(new Float32Array(2*uv.count),2)
   for(let i=1;i<arc.length;i++)for(let k=0;k<cuts;k++){
     const j=((i-1)*cuts+k)*4
     for(let m=0;m<4;m++){
       const f=(k+(m===1||m===2?1:0))/cuts
       uv.setXY(j+m,f,arc[m<2?i-1:i])
       const depth=position.getY(j+m)-surveySurface(position.getX(j+m),position.getZ(j+m))
       bed.setXY(j+m,2*channelRadius*f,depth)
     }
   }
   item.geometry.setAttribute('streamBed',bed)
   item.material.map=null
   item.material.roughness=.28;item.castShadow=false
   streamSurface(item.material,item.geometry)
 }
 function make(year){
  let now=year===2026,layout=now?modern:old,parent=group(scene),local=group(parent),gardens=group(parent),layer=[group(parent),group(parent),group(parent)]
  const crossings=now?spans:layout.crossings
  const solids=[],fences=[],roofs=[],accepted=[],groves=[]
  const village={maps,groups:layer,solids}
  buildZborovLandmarks({year,village})
  const work=painter(maps,local,fences,'Crossings'),deck=work.block
  const historicFinishes=!now&&typeof window!=='undefined'&&!maps.surveyOnly?finishLibrary():null
  const carpentry=now?null:construction()
  const timber=carpentry&&toolsFor(carpentry,work.xyz)
  for(const [j,[u,v,c,d,w]]of crossings.entries()){

    let s=span(u,v,c,d,now?w/Math.sqrt(1.02802445**2+.01115528**2):w,year)
    s.id=now?crossings[j][5]:'old-'+j
    if(timber)s.footings=[]
    if(now)work.trace(s.id)
    work.world(s.x,s.z,s.y,s.a,s.rise)
    let concrete=now&&s.w>3,n=Math.ceil(s.len/(concrete?2.5:.36))
    // The same continuous grade drives the deck, rail ends and support.
    const item=(x,y,z,l,h,b,m,col)=>timber
      ?timber.member('weatherboard',col,x,y,z,l,h,b)
      :deck(m,col,x,y,z,l,h,b,0,false)
    if(timber)timberDeck(timber,s,w>3?wagonTrack:0)
    else for(let i=0;i<n;i++)item(s.len*((i+.5)/n-.5),-.088,0,s.len/n-.005,.177,s.w,concrete?'stone':'oak',concrete?0x8a8982:i%3?0xb79a72:0x93724d)
    if(concrete){
      const lane=crossings[j][6]/1.028085
      item(0,.009,0,s.len,.018,lane,'plain',0x66696a)
      if(lane>5.5)for(let i=0;i<s.len-1.7;i+=5.6)item(i-s.len*.5+1,.024,0,1.7,.018,.113,'plain',0xe0ddd1)
      for(let sign of [-1,1]){
       let extra=(s.w-lane)/2
       item(0,.046,sign*(lane+extra)*.5,s.len,.092,extra,'stone',0xbab7ab)
       item(0,.068,sign*(lane/2+.077),s.len,.14,.154,'stone',0xd2d0c7)
       item(0,-.6,sign*(s.w*.5-.28),s.len,.94,.44,'stone',0x918879)
       if(lane>5.5)item(0,.023,sign*(lane*.5-.38),s.len,.015,.112,'plain',0xe1e0d3)
      }
    }
    for(let j of [-1,1]){
      let z=j*(s.w/2-.095),m=concrete?'metal':'oak',f=concrete?0x48635e:0x755437
     // Terminate railings at the bank. Beyond it the deck flares into
     // intersecting pedestrian paths instead of fencing off their entrances.
     const apron=now?({'60335229':5.6,'277881852':7.55,'1529391293':2.18}[s.id]??Math.min(1.1,s.len*.09)):0
     const rail=s.len-apron*2
     for(let y of [.54,1.04,-.24]){
      for(let i=0;i<4;i++)item((i-1.5)*rail/4,y,z,rail/4+.017,y<0?.29:.085,.13,m,f)
     }
     for(let i=0;i<=12;i++)item(rail*(i/12-.5),.36,z,.16,1.45,.15,m,f)
     for(let i=0;i<6;i++)work.rect(rail*((i+.5)/6-.5),.53,z,rail/6,1.06,.126)
     for(const x of [-s.len*.18,s.len*.18]){
       if(!timber){item(x,-1.57,z*.87,.34,2.83,.44,concrete?'stone':m,f);continue}
       // Keep the head seated in the deck. Follow the surveyed bed under
       // the whole post, including the deck grade across its width.
       const top=-.155,centre=z*.87
       let bottom=top-.25
       for(const dx of [-.17,0,.17])for(const dz of [-.22,0,.22]){
         const [X,Y,Z]=work.xyz(x+dx,0,centre+dz)
         bottom=Math.min(bottom,surveySurface(X,Z)-Y-.25)
       }
       item(x,(top+bottom)/2,centre,.34,top-bottom,.44,m,f)
       s.footings.push({x,z:centre,bottom})
     }
    }
  }
  if(carpentry)carpentry.finish(local,historicFinishes,{label:'Crossings'})
  else work.finish()
  let building=painter(maps,local,solids,'Farmsteads'),fine=painter(maps,local,fences,'Joinery')
  const amber=[0xebe0c6,0xc8c2ac,0xd6c7b2,0xd5ba98,0xb6aa93,0xe7e1d4,0xecce9f],rooftone=[0x604f40,0x786c5b,0x66584b,0x755845,0x594e43]
  const roads=roadSegments(layout.r)
  const precincts=[{x:1,z:.86,w:28,d:18,a:.08},{x:26,z:162,w:24,d:19,a:.205},{x:96,z:-333,w:38,d:17,a:.22},{x:76,z:-316,w:9,d:9,a:0}]
  const noBuild=[...precincts,...crossings.map(([a,b,x,z,w])=>({x:(x+a)/2,z:(z+b)/2,a:Math.atan2(b-z,x-a),w:hypot(x-a,z-b),d:w+.62}))]
  // Resolve the current street before clearance, placement and collision.
  // Frozen study exports have their own registered cameras and receiver layout.
  const currentStreet=now&&!maps.study&&!maps.atlasReference
  const plans=currentStreet&&villageProperties()
  if(currentStreet)layout={...layout,b:plans.polygons(layout.b,id=>{
    const p=properties.get(id)
    if(p)return [id,p.x,p.z,p.w,p.d,p.a,p.eave+p.rise]
  })}
  const exclusion=now?noBuild:[...noBuild,...roadSegments([[2*channelRadius/.85,channel]])]
  const {lots,collides,free,reduced}=settleSites(layout.b,{
    overhang:.37,margins:now?[]:roads.map(r=>({...r,d:r.d/.85})),
    reserved:[...exclusion,...roads],omitted:layout.omitted,surveyed:now,fitEdges:!now,include:now&&maps.study?.include
  })
  const orient=now?null:entrySide(lots,exclusion)
  const doors=[],architecture=[],regionalBatch=construction(),streetNumbers=new Set()
  const network=currentStreet?propertyNetwork(layout,regionalBatch,fences,maps.recordPaving,plans):null
  const regional=maps.study?null:regionalBuilder(regionalBatch,architecture,roads,building,free,network)
  // Resolve height independently of footprint order. A roof continuing
  // across a party wall uses the same two slopes even when the smaller
  // part is encountered first. The archived survey keeps separate fits.
  function dimensions(id,depth,peak,F,record=false){
    const front=F?.s?.[0]?F.s:null
    return roofProfile({depth,peak,storeys:front&&(front[2]===2?2:1),flat:front?.[3]===0,
      gutter:id==='51103271'&&front?.[2]===2?7.45:undefined,
      observed:currentStreet?surveyHeights.get(id):undefined,wall:currentStreet?fronts[id]?.eave:undefined},
      record?((...args)=>maps.recordPitch?.(id,...args)):undefined)
  }
  const joinedRoofs=new Map()
  if(currentStreet){
    const mains=new Set(Object.keys(joined))
    for(const [id,x,z,w,d,a,ht] of layout.b)if(mains.has(id)){
      const {e,rise}=dimensions(id,d,ht,frontage(id,x,z,a,w,d))
      const fit=continuedRoof({data:traced,boxes},id,ridges[id],H(...at(x,z))+e,rise)
      const {parts,stacks,patch}=joined[id],faces=[]
      const main={id,stacks:stacks[id]??[],faces,wings:[]}
      joinedRoofs.set(id,main)
      for(const part of parts)joinedRoofs.set(part,{stacks:stacks[part]??[],fit,patch,faces,main})
    }
  }
  const terraces=currentStreet&&partyGables(layout.b.flatMap(([id,x,z,w,depth,angle])=>{
    if(surveyHeights.has(id)||joinedRoofs.has(id)||ridges[id]||properties.has(id)||coveredBy.has(id)||
       sarisById.has(id)||byId.has(id)||fronts[id]||!traced[id])return []
    const [ring,,shared]=traced[id]
    return shared.length?[{id,ring,shared,angle,depth}]:[]
  }))
  function surveyed(p,id,party){
    const [,eaves,shared]=traced[id]
    const ring=p.ring
    return {...p,id,party,ring,eaves,shared}
  }
  const site={building,fine,dress,terrainAt:(x,z)=>H(...at(x,z)),clear:r=>!collides(r),regional}
  for(const {id,x,z,w,d,a,peak:ht} of lots){
    const seed=hash(~~x,~~z)
    let detail=hypot(x-40,z)<(now?220:323)
    const p={x,z,w,d,a}
    if(now){
      const lot=currentStreet&&properties.get(id)
      p.ring=lot?.house?[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>lotPoint(lot,i*w/2,j*d/2)):
        lot?.ring??(currentStreet?plans.sites.get(id).source.ring:traced[id][0])
    }
    if(!fronts[id]&&joinedRoofs.get(id)?.main)p.attachedTo=joinedRoofs.get(id).main.id
    if(currentStreet&&coveredBy.has(id))p.coveredBy=coveredBy.get(id)
    accepted.push({...p,id})
    const [X,Z]=at(x,z),floor=H(X,Z),b=building.block
    const fit=layout.fits?.[id]
    let barn=now?ht<3.5:fit?.template?familyById.get(fit.template).kind==='service':inferService(w,d,seed>.84)
    let e=barn?2.84:3.48+seed*.67
    let rise=d*(barn?.39:.55)
    let wood=barn||!now&&seed<.16,face=wood?0x815e3f:amber[~~(seed*amber.length)]
    let tile=now?seed>.35:seed>.71&&!barn
    let tone=tile?seed>.8?0xefab85:0xffd4ba:now?0x656671:rooftone[~~(seed*5)]
    if(now)building.trace(id)
    building.frame(x,z,a,floor);fine.frame(x,z,a,floor)
    const corners=[]
    for(let side of [-1,1])for(let end of [-1,1]){
      let [xx,,zz]=building.xyz(side*w*.5,0,end*d*.5);corners.push(H(xx,zz))
    }
    let base=Math.min(...corners,floor)-floor-.46
    if(now&&sarisById.has(id)){
      const form=sarisById.get(id)
      const pitch=surveyHeights.get(id)-form[7]
      // Retain the surveyed gutter and flat roofs, including custom shells.
      const q=currentStreet&&form[0]!==9&&form[8]>=.5&&pitch>=.5
        ?form.with(8,pitch):form
      if(q!==form)maps.recordPitch?.(id,q[7],form[8],q[8],'saris')
      const skin=network?.includes(id)&&q[0]!==9?buildFootprint(site,surveyed(p,id),{
        eave:q[7],rise:q[8],face,tone,mat:'metal',detail:true,seed,front:frontage(id,x,z,a,w,d),
        sampledTone:roofTones[samples[id]?.[0]],shellOnly:true
      }):null
      sarHouse(building,q,base,maps.study?.variant(id),fine,skin)
      if(currentStreet)plans.built(id,'street-fit',p.ring)
      continue
    }
    if(now&&byId.has(id)){
      const q=byId.get(id)
      const lot=currentStreet&&properties.get(id)
      if(lot){
        // Consume only the old light-chart slots, without geometry or solids.
        building.reserve(()=>renderHouse(building,q,base))
        building.frame(x,z,a,floor)
        if(lot.house){
          building.rect(0,(ht+base)/2,0,w,ht-base,d)
          if(lot.return){
            const {width,depth}=lot.return
            building.rect(-(w+width)/2,(4.61+base)/2,(d-depth)/2,width,4.61-base,depth)
          }
        }
        else{
          building.frame(x,z,0,floor)
          building.prism(lot.ring.map(([u,v])=>[u-x,v-z]),base,ht)
        }
        const batch=maps.recordFace?{quad(m,c,A,B,C,D,...rest){
          maps.recordFace(id,m,A,B,C,D)
          regionalBatch.quad(m,c,A,B,C,D,...rest)
        }}:regionalBatch
        const result=construct(lot,batch,base)
        plans.built(id,'house-fit',p.ring)
        streetNumbers.add(lot.number)
        if(lot.house?.template)architecture.push({...lot.house,street:'Duklianska',tag:lot.tag,
          entrance:result.entrance.point,camera:propertyPose(streetBuildings.get(id))})
        continue
      }
      building.zone(q[0]);renderHouse(building,q,base);building.zone(0)
      if(currentStreet)plans.built(id,'street-fit',p.ring)
      continue
    }
    const booth=now&&id==="1574826700"
    if(booth){
      if(currentStreet)plans.built(id,'booth',p.ring)
      // The small roof on the parcel boundary is distinct from house 8.
      // Use the mapped height and pale zinc tone. Side cladding is uncertain.
      b('wall',0xe5d4be,0,(2.52+base)/2,0,w,2.52-base,d,0,true)
      b('stone',0x968279,0,(.38+base)/2,0,w+.06,.38-base,d+.06)
      building.roof('metal',0x9f8884,0,2.48,0,w+.86,d+.86,.72,w-.86,.02)
      for(let k of [-1,1]){
        b('oak',0x836a54,k*1.28,1.2,d/2+.037,2.38,2.27,.076)
        for(let j of [-1,1])b('metal',0x4a4b44,k*1.28,1.23+j*.65,d/2+.083,2.34,.044,.021)
      }
      continue
    }
    const F=now&&!barn&&frontage(id,x,z,a,w,d)
    detail=detail||!!F
    if(now){
      if(F?.s?.[0])face=F.s[0]
      const sample=samples[id]?.[0]
      tone=F?.s?.[1]??roofTones[sample]??tone
      const fit=dimensions(id,d,ht,F,true)
      const assembly=joinedRoofs.get(id)
      const common=assembly?.fit?.({...p,id},floor)
      if(common){common.group=assembly.main;common.tint=assembly.patch?roofTones[sample]:undefined}
      // Independently surveyed fronts can share a roof. Where a
      // deep rear return extends past the slope, keep a low flat roof.
      if(common&&fronts[id]){
        common.rise+=common.e-fit.e
        common.e=fit.e
        common.returnLevel=fit.e
      }
      e=common?.e??fit.e
      rise=common?.rise??fit.rise
      const variant=maps.study?.variant(id)
      const party=currentStreet&&terraces.get(id)
      const draw=builder=>buildFootprint({...site,regional:builder},surveyed(p,id,party),{
        eave:e,rise,face:variant?.wall??face,tone,front:F,
        mat:sample==='red'?'ceramic':sample?'metal':tile?'tile':'slate',
        barn,wood,detail,seed,variant,sampledTone:roofTones[sample],
        ridge:currentStreet?ridges[id]:undefined,common,joined:!!assembly,
        stacks:party?(rowStacks[id]??[]):assembly?.stacks
      })
      if(p.coveredBy){
        building.reserve(()=>fine.reserve(()=>draw(null)))
        plans.built(id,'shared-roof',p.ring)
        continue
      }
      const skin=draw(regional)
      if(currentStreet)plans.built(id,skin?.house?.template??'polygon',p.ring)
      if(skin?.pitchedSoffit)maps.recordSoffit?.(id)
      if(party)maps.recordParty?.(id,party)
      if(skin?.entry)maps.recordEave?.(id,e,skin.entry.required,skin.entry.fit.sill)
      if(assembly&&!common)assembly.house=skin.house
      continue
    }
    if(!regional?.historical(p,id,e,base,fit,doors,layout,orient))
      simpleBuilding(building,fine,{w,d,e,base,rise,wood,face,tile,tone,barn,detail,seed})
  }
  // The inferred public footway follows the guided walk up to the
  // landing. The bridge and its approaches already have a road surface.
  if(!now)layout={...layout,fields:layout.cultivation.flatMap(fieldStrips),footways:[...layout.footways,[1.55,walkLine(year).slice(0,-3)]]}
  const yards=!now&&!maps.study?fitYards({lots:accepted,doors,roads,reserved:noBuild,layout,channel,batch:regionalBatch,painter:fine}):null
  // Keep world-space texture coordinates continuous across the join.
  // The main finish can be resolved after its neighbours in layout.b.
  for(const {faces,house,wings} of joinedRoofs.values()){
    if(!wings)continue
    for(const [tint,...args] of faces)roofPatch(regionalBatch,house.parts.material,tint??house.tone,...args)
    for(const finish of wings)finish(house)
  }
  if(now&&!network)sidewalks(fine,(x,z,h)=>{let [X,Z]=at(x,z);return [X,H(X,Z)+h,Z]},p=>!collides(p))
  if(now){forecourts(fine);sophiaYard(fine)}
  if(currentStreet)plans.finish()
  network?.assemble(fine)
  network?.yardCover(p=>!collides(p))
  // BEL-01 and the public canopy survey describe the approach only.
  // A visitor package with its own memorial grounds supplies this planting.
  const entrance=network&&!Object.keys(memorial.areas).length?planting.belfry:undefined
  for(const {id,at:[x,z],form,...options} of entrance?.shrubs??[]){
    const [u,v]=at(x,z),y=H(u,v)
    network.plant((i,h,j)=>[u+i,y+h,v+j],id,form,{...options,compact:true})
  }
  const buildingFinishes=now&&typeof window!=='undefined'&&!maps.surveyOnly?finishLibrary():null
  building.finish({library:buildingFinishes,timber:'upright'})
  fine.finish({library:buildingFinishes,timber:'joinery'})
  const regionalMeshes=now?layer.flatMap(group=>group.children.filter(mesh=>mesh.material?.userData.windowPane)):[]
  if(architecture.length){
    const live=typeof window!=='undefined'&&!maps.surveyOnly
    const parts=assembly.layer(undefined,null,{parent:local,batch:regionalBatch,finish:historicFinishes??(live?finishLibrary(true):null)})
    for(const mesh of parts.children){
      if(now)regionalMeshes.push(mesh)
      if(coverings.includes(mesh.name.split(' · ')[1]))roofs.push(mesh)
      if(live)sectors(mesh,false,175)
    }
  }
  // The two small monuments cast live shadows outside the baked chart stream.
  // Use the same survey transform for meshes and pedestrian clearance.
  if(now){
    const finishes=typeof window!=='undefined'&&!maps.surveyOnly?finishLibrary(true):null
    const frame=painter(maps,local,fences,'Monuments')
    for(const monument of wayside){
      const [u,v,a]=monument.anchor
      if(maps.study&&!maps.study.include(u,v))continue
      // Leave the coping above the high side of the sloping riverbank.
      frame.frame(u,v,a,H(...at(u,v))+(monument.rise??0))
      const coat={origin:frame.xyz(0,0,0),grain:1.05,roll:.008,splash:.36}
      const place=assembly.layer(monument.id,b=>monument.build(b,frame.xyz,frame.rect),{parent:local,finish:finishes,coat})
      for(const mesh of place.children)if(/ · (oldShake|standing)$/.test(mesh.name))roofs.push(mesh)
    }
  }
  const treeData=[[],[],[]]
  function tree(x,z,h,i,clearance=0,form){
   if(now&&maps.study&&!maps.study.include(x,z))return
   if(now&&x>447&&x<583&&z> -50&&z<65&&z> -44-(x-510)*.38&&z<51-(x-453)*.26)return
   const span=Math.max(clearance,now&&x>207?1.74:0),root={x,z,w:span,d:span,a:0}
   const omitted=!!span&&collides(root)||currentStreet&&(obstructs([x,z],.42)||network.blocked([x,z],.45))
   if(omitted||yards&&span&&yards.blocked(root))return
   const [u,v]=at(x,z)
   treeData[i%3].push(form?[u,H(u,v)-.31,v,h,form]:[u,H(u,v)-.31,v,h])
   groves.push([x,z,h])
  }
  if(now){detailStreet(maps,local,fences,tree);tree(43.3,10.2,12.6,1);tree(36.5,9.35,8.41,2);tree(45,15.3,11,0);tree(37.3,13.6,9.2,1);tree(31.6,12.1,7.3,0);tree(34.6,6.74,7.95,2);tree(46.62,-7.2,4.1,0);tree(38.71,-7.72,4.72,0)}
  for(const {x,z,height} of yards?.trees??[])tree(x,z,height,groves.length)
  let fixed=[[-37,137,12],[-32,187,13],[4,195,16],[46,145,12],[57,185,11],[84,36,9],[16,-30,11],[27,-55,9],[112,-320,9],[56,-328,11],[131,-323,9],[26,121,9],[78,107,13],[87,129,8]]
  for(let [x,z,h,form]of layout.planting?.trees??fixed)tree(x,z,h,groves.length,2,form)
  const paths=yards?.access.filter(e=>!e.unresolved).map(e=>[e.width,e.points,undefined,e.drive])
  const lanes=paths?[...layout.r,...layout.footways,...paths]:layout.r
  const strips=now?null:fieldCover(layout.fields)
  for(let i=0;i<(now?canopy.length:2000);i+=now?3:1){
    let [x,z,h]=now?canopy[i]:[hash(i,41)*936-467,hash(i,443)*1376-608,4.4+hash(291,i)*9]
    if(x>-41&&x<128&&z>-54&&z<220||x>39&&x<119&&z>-380&&z< -310)continue
    if(now&&x>441&&Math.abs(.46*(x-512)+.888*(z+90))<58)continue
    if(now&&x>238&&x<446&&z>-93&&z<120)continue
    // Retain mature standards in grassy islands and smaller trees where
    // the crown reaches a strip boundary. Clear saplings from worked ground.
    if(!now&&(noise(x*.014,z*.014)<.44||(h<11&&strips(x,z)?.side>h*.35)))continue
    if(channel.some(([a,b])=>abs(x-a)<9&&abs(z-b)<9))continue
    tree(x,z,h,i,4.45)
  }
  const recovered=network?.recover(canopy,groves,(x,z,h)=>{
    const span=max(2.5,min(5.4,h*.44))
    return !collides({x,z,w:span,d:span,a:0})&&
      !channel.some(([a,b])=>abs(x-a)<9&&abs(z-b)<9)
  })??[]
  for(const [x,z,h] of recovered){
    const [u,v]=at(x,z)
    treeData[Math.floor(hash(Math.round(x*10),Math.round(z*10))*3)%3].push([u,H(u,v)-.31,v,h])
    groves.push([x,z,h])
  }
  // Append so the existing planted trees keep their stable layer indices.
  for(const [x,z,h,form] of entrance?.trees??[]){
    if(!groves.some(([u,v])=>hypot(x-u,z-v)<1.5))tree(x,z,h,groves.length,2,form)
  }
  if(network){
    const planting=construction()
    network.frontGardens(planting,groves,p=>!collides(p))
    const border=planting.finish(group(gardens),null,{label:'Garden borders'})
    for(const mesh of border.children){
      mesh.castShadow=mesh.receiveShadow=true
      sectors(mesh,false,135)
    }
  }
  if(now){
   const bed=painter(maps,local,[],'Plantings')
   understory(bed,groves,at,H,hash);bed.finish()
  }
  // The shared visitor layer owns all tree distances, including silhouettes.
  if(!maps.sharedLandscape)for(let [j,trees]of treeData.entries()){
    const mat=new T.MeshLambertMaterial({map:maps['tree'+j]||null,alphaTest:.38,side:T.DoubleSide})
    // Light a crown as one canopy. Crossed planes with opposite normals create
    // dark, rotating wedges at eye height. The trees still cast ground shadows.
    mat.onBeforeCompile=shader=>{
      shader.vertexShader=shader.vertexShader.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = mat3(viewMatrix)*vec3(0.,1.,0.);')
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;')
    }
    const layer=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,trees.length*3)
    let tmp=new T.Object3D(),i=0
    for(let [x,y,z,h]of trees){
     for(let t=0;t<3;t++){
      tmp.position.set(x,y+.47*h,z);tmp.rotation.set(t===2?-.27:0,t*1.047198+.54*hash(Math.floor(i/3),8),0,'YXZ')
      tmp.scale.set(h*.9,h,1);tmp.updateMatrix()
      // Offset the tilted canopy plane. Trunks share one root.
      if(t===2){
        const m=tmp.matrix.elements
        m[12]+=.415*m[4];m[14]+=.415*m[6]
      }
      layer.setMatrixAt(i,tmp.matrix);layer.setColorAt(i++,new T.Color(1.24,1.28,1.06).multiplyScalar(.8+hash(i,3)*.42))
     }
    }
    layer.castShadow=true;layer.receiveShadow=false;gardens.add(layer)
  }
  const crops=now?null:fieldCover(layout.fields,{lots:accepted,paths:roadSegments(lanes),trees:groves})
  estates[year]={yards,crops,network,recovered,architecture,accepted,groves,reduced,roads,layout,solids,fences}
  // Use the rendered roof surfaces for flight, including the unusual spires.
  for(let g of [local,...layer])for(let child of g.children)
    if(/ · (ceramic|tile|slate|metal)$/.test(child.name)||child.name.startsWith('Crossings'))roofs.push(child)
  layer[2].traverse(mesh=>{
    if(mesh.isMesh&&mesh.parent!==layer[2]&&/ · (metal|panRoof|hipCap|tile|slate)$/.test(mesh.name))roofs.push(mesh)
  })
  let street,historicPlanting
  if(!now&&typeof window!=='undefined'&&!maps.surveyOnly){
   // The shared sampler receives only this period's placements and lanes.
   let plants
   historicPlanting=(camera,settings)=>{
     const {x,y,z}=camera.position
     if(settings.original||y-H(x,z)>90||!gardens.visible){
       plants?.toggle(false)
       return
     }
     if(!plants){
       const sample=historicCover(estates[year],collides)
       plants=streetTrees(gardens,treeData,'historic',refresh,{sample,beds:yards?.beds3D??[]})
     }
     plants.toggle(true)
     drawTrees(plants,camera,settings)
   }
   // Historical shells have their own paint and roofs, with live light.
   const finishes=historicFinishes
   layer.forEach((group,i)=>group.traverse(mesh=>{
    if(!mesh.isMesh||!(mesh.geometry.userData.plaster||mesh.name.endsWith(' · metal')))return
    pigment(mesh)
    applyLandmarkFinish(finishes,mesh,i,year)
   }))
  }
  // Historical buildings and crossings are created after the renderer
  // first traverses the scene. Include nested parts in live lighting,
  // keeping the modern baked receiver order independent of this list.
  if(!now)for(const group of [local,...layer])group.traverse(mesh=>{
    if(mesh.isMesh&&mesh.material?.isMeshStandardMaterial)regionalMeshes.push(mesh)
  })
  if(now&&typeof window!=='undefined'&&!maps.surveyOnly){
   const meshes=[local,...layer].flatMap(g=>g.children.filter(o=>o.isMesh))
   const finishes=buildingFinishes,details=[]
   if(maps.sharedLandscape){
     const materials={wall:'render',worn:'roughcast',metal:'standing',ceramic:'ceramic',tile:'clay',
       slate:'shake',wood:'joinery',stone:'ashlar',oak:'upright'}
     for(const mesh of local.children){
       if(!mesh.isMesh||mesh.material.map)continue
       const recipe=materials[mesh.name.split(' · ').at(-1)]
       if(recipe)finishes.apply(mesh,recipe)
     }
   }
   const {church,chapel,doors}=village.parish
   parishMaterials(church,refresh)
   parishMaterials(doors,refresh)
   // The church and its doors already have their shared surface recipes.
   // Only the precinct wall belongs to the village's top-level batches.
   const finish=(mesh,i,detail)=>{
    if(!mesh.isMesh)return
    applyLandmarkFinish(finishes,mesh,i)
    if(detail)details.push(mesh)
   }
   layer.slice(0,2).forEach((group,i)=>group.traverse(m=>finish(m,i,m.parent!==group)))
   layer[2].children.forEach(m=>finish(m,2,false))
   chapel.traverse(m=>finish(m,3,true))
   // Relief added after the village bake receives dynamic light. Keep its
   // panels out of the original chart stream, including on the archive build.
   const receivers=meshes.filter(m=>!m.userData.dynamicBoundary)
   finishPanels([...meshes,...details],maps)
   for(let o of meshes)sectors(o,false,235)
   if(maps.sharedLandscape){
     maps.sharedLandscape({treeData,sample:network.groundCover(collides,groves,channel,entrance,accepted,true)})
   }else if(!maps.study){
     street=streetLayer(local,meshes,gardens,treeData,refresh,streetNumbers,regionalMeshes,receivers,network&&{sample:network.groundCover(collides,groves,channel,entrance,accepted),beds:network.beds3D})
     // Use the actual assembled surfaces, including regional houses. The
     // URL comes from the same asset manifest as the rest of the renderer.
     street.receivers=[...receivers,...street.regionalMeshes]
     street.daylight=illuminate(street.receivers,daylightURL,refresh)
   }
  }
  registry.set(year,{solids,fences,roofs,walkingHeight:network?.walkingHeight})
  return {parent,local,gardens,layer,yards,network,regionalMeshes,lanes,crops,layout,accepted,groves,street,historicPlanting,currentStreet}
 }
 const periods=datedSettlement(year=>year===1680?null:make(year),(item,year)=>{
   bank.visible=!!item
   if(item)mask.paint(item,year)
   else mask.clear()
 })
 function show(plate,trees,camera,settings){
  const item=periods.current;if(!item)return
  item.gardens.visible=!plate&&trees;item.local.visible=!plate
  if(camera)item.historicPlanting?.(camera,settings)
  for(const [i,o]of item.layer.entries())o.visible=!plate||i===(plate[0]==='M'?2:plate[0]==='R'?1:0)
 }
 const reach=waterProfile(channel,channelRadius,475,55)
 function waterAt(u,v){
   const {edge,rise}=reach(u,v,0)
   return {level:-rise,edge,width:2*channelRadius}
 }
 return {water:bank.children[0],waterAt,select:periods.select,show,get regionalMeshes(){return periods.current?.street?.regionalMeshes??periods.current?.regionalMeshes},get street(){return periods.current?.street}}
}
export function groundPaint({landcover=true}={}){
 const roads=roadField()
 let el=document.createElement('canvas');el.width=2000;el.height=2304
 let g=el.getContext('2d',{alpha:false}),map=new T.CanvasTexture(el)
 map.flipY=false;map.anisotropy=4
 function clear(){roads.clear();g.setTransform(1,0,0,1,0,0);g.fillStyle='#000000';g.fillRect(0,0,2000,2304);map.needsUpdate=true}
 clear()
 function paint({lanes,crops,accepted,groves,currentStreet,yards,network},year){
  clear();g.setTransform(1,0,0,1,1000,900)
  g.fillStyle='#000031';g.fillRect(-1000,-900,2000,2304)
  if(year===2026&&landcover){
   const src=Uint8Array.from(atob(assets['landcover.bin'].split(',')[1]),s=>s.charCodeAt(0))
   let raster=document.createElement('canvas');raster.width=1000;raster.height=1152
   const r=raster.getContext('2d'),v=r.createImageData(1000,1152)
   for(let i=0;i<src.length;i++){v.data[4*i+2]=src[i];v.data[4*i+3]=255}
   r.putImageData(v,0,0);g.drawImage(raster,-1000,-900,2000,2304)
  }else if(year!==2026){
   // One metre per texel. Sample at pixel centres using the same
   // field margins and access clearances as the near vegetation.
   const plan=g.getImageData(0,0,el.width,el.height)
   for(let j=0;j<el.height;j++)for(let i=0;i<el.width;i++){
    const crop=crops(i+.5-1000,j+.5-900)
    if(!crop)continue
    const k=4*(j*el.width+i)
    plan.data[k]=255*crop.strength*crop.coverage
    plan.data[k+2]=35+183*crop.groundTone
   }
   g.putImageData(plan,0,0)
  }
  for(let [x,z,h]of groves){
   let r=h*.6;const gr=g.createRadialGradient(x,z,0,x,z,r);gr.addColorStop(0,'#00e81d');gr.addColorStop(1,'#00c02b00');g.fillStyle=gr;g.fillRect(x-r,z-r,r*2,r*2)
  }
  for(let p of [...accepted,{x:1,z:1,a:.077,w:28,d:17},{x:26,z:162,a:.21,w:22,d:20},{x:96,z:-333,a:.23,w:37,d:14}]){
   if(p.ring){
    g.save();g.beginPath();for(const [x,z]of p.ring)g.lineTo(x,z);g.closePath()
    g.fillStyle='#00d92d';g.shadowColor='#00d922';g.shadowBlur=6;g.fill();g.restore()
    continue
   }
   g.save();g.translate(p.x,p.z);g.rotate(-p.a)
   g.fillStyle='#00d92d';g.shadowColor='#00d922';g.shadowBlur=6;g.fillRect(-p.w/2-.5,-p.d/2-.5,p.w+1,p.d+1);g.restore()
  }
  if(yards||network){
   // Reuse the contact field from the village studies. Store the deepest
   // occlusion in the existing green channel, preserving crop and soil data.
   const {width,height}=el
   const {shade,map:visibility}=groundVisibility({width,height,x0:-1000,z0:-900})
   for(const {x,z,w,d,a} of yards?.beds??[]){
    const along=Math.max(0,w-d)/2,dx=Math.cos(a)*along,dz=-Math.sin(a)*along
    shade([x-dx,z-dz],[x+dx,z+dz],d*.8+.55,.83)
   }
   for(const {l,r} of yards?.rails??[])shade(l,r,1.12,.48)
   // The same indirect contact belongs beneath modern boundary walls
   // and low plants. Distance to the axis avoids seams between sections.
   network?.shadeGround(shade)
   if(currentStreet)for(const {a,b} of accessEdges())shade(a,b,.94,.46)
   const plan=g.getImageData(0,0,width,height),light=visibility.image.data
   for(let i=0;i<light.length;i++)plan.data[i*4+1]=Math.max(plan.data[i*4+1],255-light[i])
   g.putImageData(plan,0,0);visibility.dispose()
  }
  if(currentStreet)paintCourts(g)
  roads.build({r:lanes,streets:network?.streets,aprons:yards?.aprons},year)
  map.needsUpdate=true
 }
 return {map,road:roads.tex,paint,clear}
}
