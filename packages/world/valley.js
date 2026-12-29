import {partyGables} from './geo/terraces.js'
import {roofPatch} from '../../assets/architecture/components.js'
import {fronts} from './geo/fronts.js'
import {wayside} from '../../assets/architecture/wayside.js'
import {construction} from '../../assets/architecture/batch.js'
import {coverings} from '../../assets/architecture/catalog.js'
import {propertyNetwork,paintCourts} from './propertyNetwork.js'
import {regionalBuilder} from './regional.js'
import {streetLayer} from './streetLayer.js'
import {forecourts} from './precincts.js'
import {finishLibrary,applyLandmarkFinish} from '../../assets/materials/architecture.js'
import {illuminate,finishPanels} from './studio/light.js'
import {sectors} from './sector.js'
import {understory,sophiaYard} from './studio/add.js'
import {frontage,sidewalks} from './frontage.js'
import {sarHouse,sarisById} from './sariska.js'
import canopy from '../../places/sk/localities/zborov/geo/tree25.json' with {type:'json'}
import {propertyPose} from './streetRoute.js'
import {properties,construct,lotPoint,streetBuildings,coveredBy} from './duklianska2026.js'
import {byId,renderHouse} from './duklianska.js'
import {roadField} from './roads.js'
import {obstructs} from './streetAccess.js'
import {detailStreet} from './streetCraft.js'
import samples from '../../places/sk/localities/zborov/geo/roof25.json' with {type:'json'}
export const roofTones={red:0xb95743,rust:0x976353,silver:0xbdc1bf,zinc:0x84888b,graphite:0x54575a,coal:0x36383c}
import * as T from 'three'
import {at,grid,angle} from './atlas.js'
import {H,hash,noise} from './land.js'
import joined from '../../places/sk/localities/zborov/geo/joined25.json' with {type:'json'}
import ridges from '../../places/sk/localities/zborov/geo/ridges25.json' with {type:'json'}
import {old,modern,surveyHeights} from './rooftops.js'
import {landmarks} from './heritage.js'
import {pigment} from './landmarkFinish.js'
import {painter,tint} from './villageCraft.js'
import {span,bridges,registry} from './ford.js'
import channel from '../../places/sk/localities/zborov/geo/channel.json' with {type:'json'}
const {sqrt,cos,sin,min,max,abs,PI,hypot}=Math
const group=parent=>{let o=new T.Group();parent.add(o);return o}
import {fitted,continuedRoof,data as traced,spans,spatial} from './geo/district.js'
const historicCrossings=[[125,52,154,48,2.45],[41,-458,67,-456,4.68],[73,-241,77,-209,4.56],[132,161,166,150,6.1],[151,302,173,300,2.1]]
export {registry}
export const estates={}
export function settlement(scene,maps,mask,refresh=()=>{},daylightURL){
 const bank=group(scene)
 let root=painter(maps,bank,[],'Kamenec'),B=root.block
 // The shore is cut into the survey. This strip intersects the banks below the bridges.
 root.world(0,0,0,0)
 let last
 for(let i=0;i<channel.length;i++){
   let [a,b]=channel[max(i-1,0)],[c,d]=channel[min(i+1,channel.length-1)],[x,z,y]=channel[i]
   let w=7.5/hypot(d-b,c-a)
   let sides=[-1,1].map(s=>{let [u,v]=at(x+s*(d-b)*w,z-s*(c-a)*w);return [u,y-475,v]})
   if(last)root.quad('metal',0x487572,last[0],last[1],sides[1],sides[0],.95)
   last=sides
 }
 root.finish()
 for(const item of bank.children){item.material.roughness=.28;item.castShadow=false}
 function make(year){
  let now=year===2026,layout=now?modern:old,parent=group(scene),local=group(parent),gardens=group(parent),layer=[group(parent),group(parent),group(parent)]
  const crossings=now?spans:historicCrossings.slice(0,4)
  const solids=[],fences=[],roofs=[],accepted=[],groves=[]
  landmarks(maps,layer,solids,now)
  const work=painter(maps,local,fences,'Crossings'),deck=work.block
  for(const [j,[u,v,c,d,w]]of crossings.entries()){

    let s=span(u,v,c,d,now?w/Math.sqrt(1.02802445**2+.01115528**2):w,year)
    s.id=now?crossings[j][5]:'old-'+j
    if(now)work.trace(s.id)
    work.world(s.x,s.z,s.y,s.a,now?s.rise:0)
    let concrete=now&&s.w>3,n=Math.ceil(s.len/(concrete?2.5:.36))
    const item=(x,y,z,l,h,b,m,col,collide=false)=>deck(m,col,x,y+(now?0:x*s.rise),z,l,h,b,0,collide)
    for(let i=0;i<n;i++)item(s.len*((i+.5)/n-.5),-.088,0,s.len/n-.005,.177,s.w,concrete?'stone':'oak',concrete?0x8a8982:i%3?0xb79a72:0x93724d)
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
     for(let i=0;i<6;i++)work.rect(rail*((i+.5)/6-.5),.53+(now?0:s.rise*s.len*((i+.5)/6-.5)),z,rail/6,1.06,.126)
     for(let x of [-s.len*.18,s.len*.18])item(x,-1.57,z*.87,.34,2.83,.44,concrete?'stone':m,f)
    }
  }
  work.finish()
  let building=painter(maps,local,solids,'Farmsteads'),fine=painter(maps,local,fences,'Joinery')
  const amber=[0xebe0c6,0xc8c2ac,0xd6c7b2,0xd5ba98,0xb6aa93,0xe7e1d4,0xecce9f],rooftone=[0x604f40,0x786c5b,0x66584b,0x755845,0x594e43]
  const axes=o=>[[cos(o.a),-sin(o.a)],[sin(o.a),cos(o.a)]]
  function overlaps(p,q){
    let x=q.x-p.x,z=q.z-p.z
    if(abs(x)+abs(z)>p.w+p.d+q.w+q.d)return false
    const ext=(t,u,v)=>(t.w*abs(u*cos(t.a)-v*sin(t.a))+t.d*abs(u*sin(t.a)+v*cos(t.a)))/2
    for(let [u,v] of [...axes(p),...axes(q)])if(abs(u*x+v*z)>ext(p,u,v)+ext(q,u,v)+.37)return false
    return true
  }
  const roads=[]
  for(let [w,path,widths]of layout.r)for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[x,z]=path[i]
   roads.push({x:(x+a)/2,z:(z+b)/2,a:Math.atan2(b-z,x-a),w:hypot(x-a,z-b),d:(widths?.[i-1]??w)*.85})
  }
  const precincts=[{x:1,z:.86,w:28,d:18,a:.08},{x:26,z:162,w:24,d:19,a:.205},{x:96,z:-333,w:38,d:17,a:.22},{x:76,z:-316,w:9,d:9,a:0}]
  const noBuild=[...precincts,...crossings.map(([a,b,x,z,w])=>({x:(x+a)/2,z:(z+b)/2,a:Math.atan2(b-z,x-a),w:hypot(x-a,z-b),d:w+.62}))]
  // Resolve the current street before clearance, placement and collision.
  // Frozen study exports have their own registered cameras and receiver layout.
  const currentStreet=now&&!maps.study&&!maps.atlasReference
  if(currentStreet)layout={...layout,b:layout.b.map(row=>{
    const p=properties.get(row[0])
    return p?[p.id,p.x,p.z,p.w,p.d,p.a,p.eave+p.rise]:row
  })}
  const index=spatial([...noBuild,...roads])
  if(now)for(let [id,x,z,w,d,a]of layout.b)index.add({id,x,z,w,d,a})
  const collides=p=>index.hit(p,overlaps)
  const architecture=[],regionalBatch=construction(),streetNumbers=new Set()
  const free=(r,id)=>!index.hit(r,(q,o)=>o.id!==id&&overlaps(q,o))&&
    (now||!layout.b.some(([k,x,z,w,d,a])=>k!==id&&overlaps(r,{x,z,w,d,a})))
  const network=currentStreet?propertyNetwork(layout,regionalBatch,fences,maps.recordPaving):null
  const regional=maps.study?null:regionalBuilder(regionalBatch,architecture,roads,building,free,network)
  // Resolve height independently of footprint order. A roof continuing
  // across a party wall uses the same two slopes even when the smaller
  // part is encountered first. The archived survey keeps separate fits.
  function dimensions(id,d,ht,F,record=false){
    let e=Math.min(12,Math.max(2.65,ht-.23*d)),rise=min(d*.38,ht*.42)
    if(F?.s?.[0]){
      e=F.s[2]===2?(id==='51103271'?7.45:6.36):3.58
      rise=F.s[3]===0?.15:Math.min(3.9,d*.38)
    }
    if(ht<3.1){e=2.3;rise=min(.68,d*.27)}
    if(currentStreet&&!F?.s?.[0]&&surveyHeights.has(id)){
      const limit=surveyHeights.get(id)-e
      if(limit>=.3&&limit<rise){
        if(record)maps.recordPitch?.(id,e,rise,limit)
        rise=limit
      }
    }
    if(currentStreet&&surveyHeights.has(id)){
      const peak=surveyHeights.get(id)
      // A storey count fixes the eave, not the inclination. On deep
      // plans solve the pitch independently of the wall and entry geometry.
      const storeys=F?.s?.[0]&&F.s[3]!==0&&peak-e>=.3
      const capped=!F?.s?.[0]&&peak>e+rise&&rise===ht*.42
      if(storeys||capped){
        if(record)maps.recordPitch?.(id,e,rise,peak-e,storeys?'frontage':'deep')
        rise=peak-e
      }
    }
    if(currentStreet&&fronts[id]){
      // Fit the gutter independently of the registered peak.
      rise+=e-fronts[id].eave
      e=fronts[id].eave
    }
    return {e,rise}
  }
  const joinedRoofs=new Map()
  if(currentStreet){
    const mains=new Set(Object.keys(joined))
    for(const [id,x,z,w,d,a,ht] of layout.b)if(mains.has(id)){
      const {e,rise}=dimensions(id,d,ht,frontage(id,x,z,a,w,d))
      const fit=continuedRoof(id,ridges[id],H(...at(x,z))+e,rise)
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
  let reduced=0
  for(let [id,x,z,W,L,a,ht]of layout.b){
    if(now&&maps.study&&!maps.study.include(x,z))continue
    let w=W,d=L,seed=hash(~~x,~~z),detail=hypot(x-40,z)<(now?220:323)
    let p={x,z,w,d,a}
    if(!now&&collides(p)){
     p={x,z,w:W*.76,d:L*.78,a}
     if(collides(p))continue
     reduced++
    }
    if(!now)index.add({...p,id})
    if(now){
      const lot=currentStreet&&properties.get(id)
      p.ring=lot?.house?[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>lotPoint(lot,i*w/2,j*d/2)):
        lot?.ring??traced[id][0]
    }
    w=p.w;d=p.d
    if(!fronts[id]&&joinedRoofs.get(id)?.main)p.attachedTo=joinedRoofs.get(id).main.id
    if(currentStreet&&coveredBy.has(id))p.coveredBy=coveredBy.get(id)
    accepted.push({...p,id})
    const [X,Z]=at(x,z),floor=H(X,Z),b=building.block
    let barn=now?ht<3.5:seed>.84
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
      const skin=network?.includes(id)&&q[0]!==9?fitted(building,fine,{...p,id},q[7],q[8],face,tone,'metal',false,false,true,seed,
        r=>!collides(r),null,regional,roofTones[samples[id]?.[0]],true):null
      sarHouse(building,q,base,maps.study?.variant(id),fine,skin)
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
        streetNumbers.add(lot.number)
        if(lot.house?.template)architecture.push({...lot.house,street:'Duklianska',tag:lot.tag,
          entrance:result.entrance.point,camera:propertyPose(streetBuildings.get(id))})
        continue
      }
      building.zone(q[0]);renderHouse(building,q,base);building.zone(0);continue
    }
    const booth=now&&id==="1574826700"
    if(booth){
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
      const draw=builder=>fitted(building,fine,{...p,id,party},e,rise,variant?.wall??face,tone,sample==='red'?'ceramic':sample?'metal':tile?'tile':'slate',barn,wood,detail,seed,r=>!collides(r),variant,builder,roofTones[sample],false,currentStreet?ridges[id]:undefined,common,assembly?.stacks)
      if(p.coveredBy){
        building.reserve(()=>fine.reserve(()=>draw(null)))
        continue
      }
      const skin=draw(regional)
      if(skin?.pitchedSoffit)maps.recordSoffit?.(id)
      if(party)maps.recordParty?.(id,party)
      if(skin?.entry)maps.recordEave?.(id,e,skin.entry.required,skin.entry.fit.sill)
      if(assembly&&!common)assembly.house=skin.house
      continue
    }
    if(!regional?.historical(p,id,e,base)){
      b(wood?'oak':'wall',face,0,(e+base)*.5,0,w,e-base,d,0,true,.59)
      if(detail)b('stone',0x907a65,0,(.51+base)/2,0,w+.11,.51-base,d+.11)
      let hip=seed<.34?.32:.96
      building.roof(tile?'tile':'slate',tone,0,e,0,w+.86,d+.86,rise,w*hip,.02)
      if(!barn){
        b('wall',0xa8856d,-w*.19,e+rise*.83,0,.58,1.72+rise*.36,.73)
        if(detail)b('stone',0x77544a,-w*.19,e+rise*1.01+.87,0,.73,.16,.85)
      }
      for(let [t,g,l] of [[0,d,w],[PI,d,w],[PI*.5,w,d],[-PI*.5,w,d]]){
       const {B,Q}=fine.turned(sin(t)*g/2,cos(t)*g/2,t)
       const panes=min(7,max(1,~~(l/3)))
       for(let j=0;j<panes;j++){
         let u=l*((j+.5)/panes-.5),door=j===1&&t===0,oy=door?1.21:1.84
         if(barn&&!door)continue
         const ww=door?1.23:1.12,h=door?2.39:1.45
         const patch=(col,xx,yy,v,W,Y)=>Q('plain',col,[xx-W/2,yy-Y/2,v],[xx+W/2,yy-Y/2,v],[xx+W/2,yy+Y/2,v],[xx-W/2,yy+Y/2,v])
         if(detail){
          B('oak',wood?0xd5ceb0:seed>.5?0x5f4937:0x45574f,u,oy,.055,ww+.23,h+.24,.13)
          if(!door)B('wall',0xddccac,u,oy-h/2-.13,.17,ww+.37,.12,.31)
          patch(door?0x714d35:0x293537,u,oy,.128,ww,h)
          if(!door){patch(0xe4d5b2,u,oy,.151,.067,h);patch(0xe4d5b2,u,oy+.24,.148,ww,.058)}
         }else patch(door?0x644739:0x273136,u,oy,.076,ww,h)
       }
      }
    }
    if(detail&&seed>.4){
     for(const s of [-1,1]){
      let z1=(d/2+1.6)*s
      let rail={x:x+sin(a)*z1,z:z+cos(a)*z1,w:w-.85,d:.15,a}
      if(collides(rail)||layout.b.some(([,x,z,w,d,a])=>overlaps(rail,{x,z,w,d,a})))continue
      fine.rect(0,.44,z1,w-.85,1.05,.1)
      for(let i=-2;i<=2;i++)fine.block('oak',0x83694e,i*(w-1)/4,.43,z1,.12,1.3,.12)
      for(let y of [.38,.81])fine.block('oak',0x765335,0,y,z1,w-.94,.1,.084)
     }
    }
  }
  // Keep world-space texture coordinates continuous across the join.
  // The main finish can be resolved after its neighbours in layout.b.
  for(const {faces,house,wings} of joinedRoofs.values()){
    if(!wings)continue
    for(const [tint,...args] of faces)roofPatch(regionalBatch,house.parts.material,tint??house.tone,...args)
    for(const finish of wings)finish(house)
  }
  if(now&&!network)sidewalks(fine,(x,z,h)=>{let [X,Z]=at(x,z);return [X,H(X,Z)+h,Z]},p=>!collides(p))
  if(now){forecourts(fine);sophiaYard(fine)}
  network?.assemble(fine)
  network?.yardCover(p=>!collides(p))
  const buildingFinishes=now&&typeof window!=='undefined'&&!maps.surveyOnly?finishLibrary():null
  building.finish({library:buildingFinishes,timber:'upright'})
  fine.finish({library:buildingFinishes,timber:'joinery'})
  const regionalMeshes=[]
  if(architecture.length){
    const live=typeof window!=='undefined'&&!maps.surveyOnly
    const parts=regionalBatch.finish(group(local),live?finishLibrary(true):null)
    for(const mesh of parts.children){
      regionalMeshes.push(mesh)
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
      const batch=construction()
      monument.build(batch,frame.xyz,frame.rect)
      const coat={origin:frame.xyz(0,0,0),grain:1.05,roll:.008,splash:.36}
      const place=batch.finish(group(local),finishes,{label:monument.id,coat})
      place.name=monument.id
      for(const mesh of place.children)if(/ · (oldShake|standing)$/.test(mesh.name))roofs.push(mesh)
    }
  }
  const treeData=[[],[],[]]
  function tree(x,z,h,i,clearance=0){
   if(now&&maps.study&&!maps.study.include(x,z))return
   if(now&&x>447&&x<583&&z> -50&&z<65&&z> -44-(x-510)*.38&&z<51-(x-453)*.26)return
   const span=Math.max(clearance,now&&x>207?1.74:0),root={x,z,w:span,d:span,a:0}
   const omitted=!!span&&collides(root)||currentStreet&&(obstructs([x,z],.42)||network.blocked([x,z],.45))
   if(omitted)return
   const [u,v]=at(x,z)
   treeData[i%3].push([u,H(u,v)-.31,v,h])
   groves.push([x,z,h])
  }
  if(now){detailStreet(maps,local,fences,tree);tree(43.3,10.2,12.6,1);tree(36.5,9.35,8.41,2);tree(45,15.3,11,0);tree(37.3,13.6,9.2,1);tree(31.6,12.1,7.3,0);tree(34.6,6.74,7.95,2);tree(46.62,-7.2,4.1,0);tree(38.71,-7.72,4.72,0)}
  let fixed=[[-37,137,12],[-32,187,13],[4,195,16],[46,145,12],[57,185,11],[84,36,9],[16,-30,11],[27,-55,9],[112,-320,9],[56,-328,11],[131,-323,9],[26,121,9],[78,107,13],[87,129,8]]
  for(let [x,z,h]of fixed)tree(x,z,h,groves.length,2)
  for(let i=0;i<(now?canopy.length:2000);i+=now?3:1){
    let [x,z,h]=now?canopy[i]:[hash(i,41)*936-467,hash(i,443)*1376-608,4.4+hash(291,i)*9]
    if(x>-41&&x<128&&z>-54&&z<220||x>39&&x<119&&z>-380&&z< -310)continue
    if(now&&x>441&&Math.abs(.46*(x-512)+.888*(z+90))<58)continue
    if(now&&x>238&&x<446&&z>-93&&z<120)continue
    if(!now&&noise(x*.014,z*.014)<.44)continue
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
  if(now){
   const bed=painter(maps,local,[],'Plantings')
   understory(bed,groves,at,H,hash);bed.finish()
  }
  for(let [j,trees]of treeData.entries()){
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
  estates[year]={network,recovered,architecture,accepted,groves,reduced,roads,layout,solids,fences}
  // Use the rendered roof surfaces for flight, including the unusual spires.
  for(let g of [local,...layer])for(let child of g.children)
    if(/ · (ceramic|tile|slate|metal)$/.test(child.name)||child.name.startsWith('Crossings'))roofs.push(child)
  for(const detail of layer[2].children)if(detail.isGroup)for(const child of detail.children)
    if(child.name.endsWith(' · metal'))roofs.push(child)
  let street
  if(!now&&typeof window!=='undefined'&&!maps.surveyOnly){
   // Historical shells have their own paint and roofs, with live light.
   const finishes=finishLibrary()
   layer.forEach((group,i)=>group.traverse(mesh=>{
    if(!mesh.isMesh||!(mesh.geometry.userData.plaster||mesh.name.endsWith(' · metal')))return
    pigment(mesh)
    applyLandmarkFinish(finishes,mesh,i,year)
   }))
  }
  if(now&&typeof window!=='undefined'&&!maps.surveyOnly){
   const meshes=[local,...layer].flatMap(g=>g.children.filter(o=>o.isMesh))
   const finishes=buildingFinishes,details=[]
   layer.forEach((group,i)=>group.traverse(mesh=>{
    if(!mesh.isMesh)return
    applyLandmarkFinish(finishes,mesh,i)
    if(mesh.parent!==group)details.push(mesh)
   }))
   // Relief added after the village bake receives dynamic light. Keep its
   // panels out of the original chart stream, including on the archive build.
   const receivers=meshes.filter(m=>!m.userData.dynamicBoundary)
   finishPanels([...meshes,...details],maps)
   for(let o of meshes)sectors(o,false,235)
   if(!maps.study){
     street=streetLayer(local,meshes,gardens,treeData,refresh,streetNumbers,regionalMeshes,receivers,network&&{sample:network.groundCover(collides,groves,channel),beds:network.beds3D})
     // Use the actual assembled surfaces, including regional houses. The
     // URL comes from the same asset manifest as the rest of the renderer.
     street.receivers=[...receivers,...street.regionalMeshes]
     street.daylight=illuminate(street.receivers,daylightURL,refresh)
   }
  }
  registry.set(year,{solids,fences,roofs,walkingHeight:network?.walkingHeight})
  return {parent,local,gardens,layer,layout,accepted,groves,street,currentStreet}
 }
 let current=0,cached={}
 function select(year){
   if(current===year)return
   if(cached[current])cached[current].parent.visible=false
   current=year
   if(year===1680){mask.clear();bank.visible=false;return}
   let l=cached[year]??=make(year)
   l.parent.visible=bank.visible=true;mask.paint(l,year)
 }
 function show(plate,trees){
  const item=cached[current];if(!item)return
  item.gardens.visible=!plate&&trees;item.local.visible=!plate
  for(const [i,o]of item.layer.entries())o.visible=!plate||i===(plate[0]==='M'?2:plate[0]==='R'?1:0)
 }
 return {select,show,get street(){return cached[current]?.street}}
}
export function groundPaint(){
 const roads=roadField()
 let el=document.createElement('canvas');el.width=2000;el.height=2304
 let g=el.getContext('2d',{alpha:false}),map=new T.CanvasTexture(el)
 map.flipY=false;map.anisotropy=4
 function clear(){roads.clear();g.setTransform(1,0,0,1,0,0);g.fillStyle='#000000';g.fillRect(0,0,2000,2304);map.needsUpdate=true}
 clear()
 function paint({layout,accepted,groves,currentStreet},year){
  clear();g.setTransform(1,0,0,1,1000,900)
  g.fillStyle='#000031';g.fillRect(-1000,-900,2000,2304)
  if(year===2026){
   const src=Uint8Array.from(atob(assets['landcover.bin'].split(',')[1]),s=>s.charCodeAt(0))
   let raster=document.createElement('canvas');raster.width=1000;raster.height=1152
   const r=raster.getContext('2d'),v=r.createImageData(1000,1152)
   for(let i=0;i<src.length;i++){v.data[4*i+2]=src[i];v.data[4*i+3]=255}
   r.putImageData(v,0,0);g.drawImage(raster,-1000,-900,2000,2304)
  }else for(let i=0;i<650;i++){
   g.save();g.translate(hash(i,66)*1040-512,hash(871,i)*1550-680);g.rotate(-.196+.12*noise(i,2))
   g.fillStyle='rgb(0,0,'+~~(35+hash(23,i)*159)+')';g.fillRect(0,0,42+hash(1,i)*123,8+hash(i,59)*18);g.restore()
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
  if(currentStreet)paintCourts(g)
  roads.build(layout,year)
  map.needsUpdate=true
 }
 return {map,road:roads.tex,paint,clear}
}
