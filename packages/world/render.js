import {streamReflection} from '../../assets/materials/stream-reflection.js'
import {streetProbe} from '../renderer/probe.js'
import {daylightSky} from '../renderer/sky.js'
import {outdoorLighting} from '../renderer/lighting.js'
import {dust,surface,textureSet} from '../renderer/materials.js'
import {streetShader} from './roads.js'
import {grid} from './atlas.js'
import {settlement,groundPaint} from './valley.js'
import {roomGlow} from './insideVillage.js'
import {shadowCenter as snapSun} from './display.js'
import {lightAt} from './lightzones.js'
import {sectors} from './sector.js'
import {lighting} from './radiance.js'
import {grove} from './grove.js'
import {woodlandPlacement,drawTrees} from './streetTrees.js'
import {treeLayer} from '../../assets/vegetation/tree-layer.js'
import {finery} from './finery.js'
import {household as rework} from './lifeFine.js'
import {coppice} from './winter.js'
import {layers,choose,records,portals} from './fabric.js'
import {castle,places} from './fortress.js'
import {trail,local,gateApproach} from './geography.js'
import * as T from 'three'
import {H,noise,sm,fb,rand,crest,clamp,outside,ao,landMesh,makeHeight} from './land.js'
import {rubble,sprigs,makeCastle} from './ruin.js'
const {sin,cos,PI}=Math, V=T.Vector3
import {turfTexture} from '../../assets/ground/turf.js'
import {groundVariation,sampling} from './streetFinish.js'
export async function world(R,scene,assets,small,shared,settings){
 const {maps,late}=await textureSet(assets,small,shared)
 let requestFrame=()=>{},riverRevision=0
 // A stationary camera can still receive new bark, terrain and sky maps.
 function redraw(){riverRevision++;requestFrame()}
 function refine(done){
  requestFrame=done
  illumination.begin(redraw)
  if(!late.length)return
  const queue=late.splice(0)
  requestAnimationFrame(()=>Promise.all(queue.map(f=>f())).then(()=>{R.shadowMap.needsUpdate=true;redraw()}))
 }
 makeHeight(Uint8Array.from(atob(assets['relief.bin'].split(',')[1]),x=>x.charCodeAt(0)).buffer)
 maps.sky.wrapS=T.RepeatWrapping;scene.fog=new T.FogExp2(0xb5c6cf,.00098)
 scene.background=new T.Color(0xdee5eb)
 const sky=daylightSky(maps,scene)
 const {hemi,sun,focus,preset}=outdoorLighting(R,scene,small,settings)
 const rock=surface(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:maps.stones,normalMap:maps.normal,roughness:.96}),
 {mortar:maps.plaster,mortarN:maps.plastern,moss:maps.cliff},`
 vec3 loc=vWorldP;
 vec2 m=vec2(loc.x+loc.z*.77,loc.y);
 float pat=layer(m*.31)+.18*layer(m*2.37);
 float stain=layer(m*vec2(.95,.29));
 float lime=smoothstep(.66,1.23,vColor.g*.84+pat*.76+stain*.14);
 vec2 stoneUV=vMapUv*1.33;
 float wash=smoothstep(.49,.81,stain*.52+.48*layer(m*vec2(2.86,.205)));
 float flake=smoothstep(.37,.72,pat*.67+.33*wobble(m*.96));
 float detailLevel=finishWeight*(1.-smoothstep(30.,95.,distance(cameraPosition,vWorldP)));
 vec2 offsetUV=vec2(.476,.243);
 vec3 A=mix(texture2D(map,stoneUV).rgb,texture2D(map,stoneUV+offsetUV).rgb,detailLevel*flake);
 A*=mix(vec3(1.),mix(vec3(1.07,1.04,.995),vec3(.69,.695,.65),wash),detailLevel);
 A=mix(A,vec3(dot(A,vec3(.28,.54,.18))),.34);
 vec3 B=texture2D(mortar,vMapUv*.91+vec2(.3,.5)).rgb;
 vec3 C=texture2D(moss,vMapUv*.68).rgb;
 vec3 tint=mix(vec3(.67,.68,.67),vec3(1.2,1.18,1.14),stain);
 float green=smoothstep(.57,.92,vColor.b*.64+(1.-pat)*.68+wobble(m*5.)*.13);
 diffuseColor.rgb=diffuse*mix(mix(A*1.27,B*1.31,lime),C*.69,green*.87)*tint*vColor.r*(.74+1.05*pat);
 `,`
 vec3 sty=mix(mix(texture2D(normalMap,vNormalMapUv*1.33).xyz,texture2D(normalMap,vNormalMapUv*1.33+offsetUV).xyz,detailLevel*flake),texture2D(mortarN,vMapUv*.91+vec2(.3,.5)).xyz,lime);
 vec3 mNorm=sty*2.-1.;mNorm.xy*=1.33;normal=normalize(tbn*mNorm);
 `)
 const mask=groundPaint()
 const ground=villageGround(maps,mask)
 const trim=new T.MeshStandardMaterial({roughness:.97,map:maps.plaster,normalMap:maps.plastern,color:new T.Color(2.32,2.12,2.05)})
 makeCastle(scene,rock,trim)
 const land=landMesh(T,ground);scene.add(land)
 const town=settlement(scene,maps,mask,()=>redraw(),assets['valley-gi.lut'])
 const obj=new T.Object3D()
 function instance(geom,mat,list,fn,shadow=true,receive=true){
 let M=new T.InstancedMesh(geom,mat,list.length)
 list.forEach((e,i)=>{obj.position.set(0,0,0);obj.rotation.set(0,0,0);obj.scale.setScalar(1)
 let col=fn(e,i);obj.updateMatrix();M.setMatrixAt(i,obj.matrix);if(col)M.setColorAt(i,col)})
 M.castShadow=shadow;M.receiveShadow=receive;scene.add(M);return M
 }
 let trees=[[],[],[],[]],weeds=[],clumps=[],leaves=[]
 for(let i=0;i<790;i++){
 const x=rand()*222-111,z=rand()*242-115,r=outside(x,z)
 if(trail(x,z)<1.4||crest(x,z)>H(x,z)+.3)continue
 if(r<25&&rand()<.58){
 let size=.12+rand()**3*(r>0?1.2:.26)
 rubble.push([x,H(x,z)-.08,z,size*1.68,size*.74,size*1.3,1])
 }
 }
 let stoneGeom=new T.DodecahedronGeometry(1,0)
 const st=stoneGeom.attributes.position
 for(let i=0;i<st.count;i++)st.setXYZ(i,st.getX(i)*(1+.16*sin(st.getZ(i)*18)),st.getY(i)*(1+.24*cos(st.getX(i)*9)),st.getZ(i))
 stoneGeom.computeVertexNormals()
 const rubblePile=instance(stoneGeom,new T.MeshStandardMaterial({roughness:1,map:maps.cliff,normalMap:maps.cliffn}),rubble,([x,y,z,sx,sy,sz,w])=>{
 obj.position.set(x,y,z);obj.scale.set(sx,sy,sz)
 obj.rotation.set(.3-rand()*.6,rand()*PI,.24-rand()*.48)
 const c=(.86+rand()*.8)*(w?.82:1.17)
 return new T.Color(c*1.14,c,c*.88)
 })
 // A distant canopy and individual gaps in the woods, not a repeated flat tree line.
 for(let i=0;i<(small?4500:8800);i++){
 const d=51+Math.pow(rand(),1.26)*1490,t=rand()*6.283,x=sin(t)*d,z=cos(t)*d,
 edge=d<180?outside(x,z):d-78
 if(d>1120&&z<-990&&Math.abs(x)<260)continue
 if(z< -741&&x>126&&x<1310)continue
 if(z>73&&z<154&&x>11&&x<58||edge<6||edge<18&&rand()<.59||noise(x*.014,z*.014)<.15)continue
 if(d>570&&H(x,z)<-118+13*noise(x*.009,z*.011)&&noise(.02*x,.02*z)<.73)continue
 let h=(8+rand()*11)*sm(-7,22,edge)*(1+sm(175,670,d)*1.33)
 trees[i%3].push([x,H(x,z)-1.8,z,h,h*(.75+rand()*.51),.55+noise(x*.021,z*.021)*.78])
 }
 for(let i=0;i<1600;i++){
 let x=rand()*191-105,z=rand()*208-74,y=H(x,z),d=outside(x,z)
 if(d<2||z>75&&x>11&&x<50||crest(x,z)>y-.4||d>18||d>0&&d<12||d<0&&x>4&&z<21)continue
 let chance=fb(x*.052,z*.052),size=d>1?4+rand()*10:1.9+rand()**2*7.5
 if(d<0&&(chance<.61||Math.hypot(x,z)<25))continue
 trees[i%4].push([x,y-.36,z,size,size*(.7+rand()*.47),.85+rand()*.51])
 if(d<10)clumps.push([x,y,z,1.6*rand()+.5])
 }
 const forest=new T.Group();scene.add(forest)
 trees.forEach((list,i)=>{
 const mat=new T.MeshBasicMaterial({map:maps['tree'+i],alphaTest:.24,alphaToCoverage:!!settings.samples,side:T.DoubleSide})
 mat.onBeforeCompile=S=>{S.vertexShader=S.vertexShader.replace('#include <project_vertex>',`
 vec3 anchor=instanceMatrix[3].xyz;
 float h=instanceMatrix[1].y;
 vec4 mvPosition=viewMatrix*vec4(anchor+vec3(0.,h*.461,0.),1.);
 mvPosition.xy+=vec2(position.x*instanceMatrix[0].x,position.y*h);
 gl_Position=projectionMatrix*mvPosition;
 `)}
 let canopy=instance(new T.PlaneGeometry(),mat,list,([x,y,z,h,w,c])=>{
 obj.position.set(x,y,z);obj.scale.set(w,h,1)
 let light=(.78+rand()*.45)*c
 return new T.Color((1.49+rand()*1.06)*light,1.81*light,(1.98+rand()*1.06)*light)
 },false,false)
 canopy.renderOrder=6;canopy.frustumCulled=false;forest.add(canopy)
 })
 const gates=Object.values(portals)
 const overgrowth=new T.Group(),legacyGrowth=new T.Group(),regrowth=[]
 forest.add(overgrowth);overgrowth.add(legacyGrowth)
 let woodland
 // Canopy in the 1991 aerial visibly extends well into the wards.
 for(let i=0;i<4;i++){
 const A=[]
 for(let j=0;j<215;j++){
  let x=rand()*138-88,z=rand()*154-59,ground=H(x,z)
  if(z>74&&x>9&&x<42||outside(x,z)>-2.4||crest(x,z)>ground+1||Math.hypot(x,z)<12)continue
  let h=(3+rand()*7.2)*sm(8,22,Math.hypot(x,z))
  A.push([x,ground-.47,z,h])
 }
 const mat=forest.children[i].material
 // Assign colours before excluding roots so all other trees, rubble
 // and ground cover retain their original random sequence.
 const trees=A.map(p=>[...p,new T.Color(.83+rand()*.78,1.14+rand()*.44,1.21+rand()*.67)])
   .filter(([x,,z])=>!gates.some(g=>gateApproach(g,x,z)))
 for(const [x,,z,h] of trees)regrowth.push(woodlandPlacement(x,z,h))
 const v=instance(new T.PlaneGeometry(),mat,trees,([x,y,z,h,tint])=>{
  obj.position.set(x,y,z);obj.scale.set(h*.96,h,1)
  return tint
 },false,false);v.renderOrder=6;v.frustumCulled=false;legacyGrowth.add(v)
 }
 overgrowth.visible=false
 const proxy=new T.MeshBasicMaterial({depthWrite:false,colorWrite:false})
 const shade=instance(new T.IcosahedronGeometry(1),proxy,trees.flat().filter(([x,y,z])=>x*x+z*z<19000),([x,y,z,h,w])=>{
 obj.position.set(x,y+.64*h,z);obj.scale.set(w*.41,h*.392,w*.42)
 },true,false);forest.add(shade)
 // Geometry foliage at arm's length and rock cap plants.
 for(let i=0;i<900;i++){
 const x=rand()*149-89,z=rand()*161-59,y=H(x,z)
 if(trail(x,z)>1.8&&z<84&&crest(x,z)<y+.04&&fb(x*.17,z*.17)>.52)clumps.push([x,y,z,.15+rand()**2*1.46])
 }
 for(let [x,y,z,s]of sprigs.concat(clumps)){
 const count=5+Math.floor(s*5)
 for(let i=0;i<count;i++){
 let a=rand()*6.28,b=rand()*s*.53
 leaves.push([x+b*sin(a),y+rand()*.44*s,z+b*cos(a),s*(.62+rand()*.98),a])
 }
 }
 const leafMats=instance(new T.PlaneGeometry(),new T.MeshLambertMaterial({map:maps.oak,alphaTest:.21,alphaToCoverage:!!settings.samples,side:T.DoubleSide}),leaves,([x,y,z,s,a])=>{
 obj.position.set(x,y+.16*s,z);obj.scale.set(s,s,1);obj.rotation.set(-rand()*1.15,a,rand()*2-1,'YXZ')
 let k=.44+rand()*.85;return new T.Color(k*1.41,k,k*.53)
 })
 const blade=new T.BufferGeometry()
 let pp=[],cc=[]
 for(let i=0;i<7;i++){
 const x=rand()*.44,z=rand()*.44,l=.46+rand()*.66
 pp.push(x-.037,-.24,z-.014,x+.037,-.24,z+.014,x+rand()*.5-.25,l,z+rand()*.48-.24)
 cc.push(.32,.34,.22,.32,.34,.22,1.2,1.13,.77)
 }
 blade.setAttribute('position',new T.Float32BufferAttribute(pp,3));blade.setAttribute('color',new T.Float32BufferAttribute(cc,3));blade.computeVertexNormals()
 for(let i=0;i<(small?9200:19000);i++){
 const x=rand()*135-83,z=rand()*164-60,y=H(x,z),n=fb(x*.14,z*.14)
 if(trail(x,z)>1.14&&n>.30&&!(z>80&&Math.abs(local(x,z)[0])<8)&&crest(x,z)<y+.16)weeds.push([x,y,z,n])
 }
 const grass=instance(blade,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),weeds,([x,y,z,n])=>{
 obj.position.set(x,y-.037,z);obj.scale.setScalar(.14+rand()*.44*n*1.6);obj.rotation.y=rand()*6
 const k=.57+rand()*.76;return new T.Color((.17+.10*noise(x,z))*k,.289*k,.058*k)
 },false)
 let currentPreset=0,ambient=1.44
 let setLight=n=>{
  currentPreset=n
  sun.target.position.set(0,0,0)
  sky.rotation.y=preset(n)
  ambient=hemi.intensity;R.shadowMap.needsUpdate=true
 }
 setLight(0)

 const xyz=new Float32Array(Uint8Array.from(atob(assets['cloud.bin'].split(',')[1]),s=>s.charCodeAt(0)).buffer)
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(xyz,3))
 const cloud=new T.Group()
 for(let [size,color,order] of [[5.5,0x09262e,17],[3,0x59f8ec,18]]){
  const o=new T.Points(geo,new T.PointsMaterial({size,color,depthTest:false,depthWrite:false,transparent:true,opacity:.93,fog:false,toneMapped:false,sizeAttenuation:false}))
  o.renderOrder=order;cloud.add(o)
 }
 cloud.visible=false;scene.add(cloud)
 const surfaceHeights=new Int16Array(Uint8Array.from(atob(assets['surface.bin'].split(',')[1]),s=>s.charCodeAt(0)).buffer)
 const peaks=[]
 for(let z=-70;z<=107;z++)for(let x=-91;x<=44;x++){
 const h=surfaceHeights[x+170+341*(z+170)]/100
 if(h<21&&h>H(x,z)+.65&&outside(x,z)<3)peaks.push(x,h,z)}
 const measured=new T.BufferGeometry();measured.setAttribute('position',new T.Float32BufferAttribute(peaks,3))
 const laser=new T.Points(measured,new T.PointsMaterial({size:3.4,color:0xffb039,depthTest:false,depthWrite:false,transparent:true,opacity:.83,fog:false,toneMapped:false,sizeAttenuation:false}))
 laser.visible=false;laser.renderOrder=16;scene.add(laser)
 layers.survival.add(leafMats,rubblePile)
 const costumes=[],tailor=rework(maps)
 castle(maps,(base,parent,kind,id)=>{
   const sewn=tailor(parent,kind,id)
   costumes.push([base,sewn])
 })
 const extra=finery(T,scene,maps)
 const green=grove(T,scene,{H,crest,outside,trail,small,maps,settings})
 const dates=records(land)
 sectors(land,true)
 for(const layer of [layers.shared,layers.lost,layers.repair,layers.fittings])for(const mesh of layer.children.slice())if(mesh.isMesh)sectors(mesh)
 // Direct skylight and warm bounce near the room the camera occupies.
 const lamp=new T.PointLight(0xffcb86,0,10,1.74)
 // The fill has a bounded response even when the eye is close to stone.
 const fill=new T.PointLight(0xffdbac,0,4.8,0)
 scene.add(lamp,fill)
 // Interior lights and contact shadows are distinct from the wide outdoor shadow map.
 const pad=document.createElement('canvas');pad.width=pad.height=96
 const paintPad=pad.getContext('2d'),fall=paintPad.createRadialGradient(48,48,1,48,48,48)
 for(const [r,v] of [[0,.79],[.38,.51],[.62,.22],[1,0]])fall.addColorStop(r,'rgba(23,12,7,'+v+')')
 paintPad.fillStyle=fall;paintPad.fillRect(0,0,96,96)
 const padMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 const footprint=new T.PlaneGeometry()
 layers.actors.children.forEach(actor=>{
  const shadow=new T.Mesh(footprint,padMat)
  shadow.rotation.x=-Math.PI/2;shadow.scale.set(actor.name==='Supply cart'?3.8:.92,actor.name==='Supply cart'?2.4:1.14,1)
  shadow.position.set(.029,.023,.055);actor.add(shadow)
 })
 const bounce=new T.SpotLight(0xffd29a,0,11,1.19,.81,1.84)
 scene.add(bounce,bounce.target)
 bounce.castShadow=true;bounce.shadow.mapSize.setScalar(small?512:1024)
 bounce.shadow.bias=-.00034;bounce.shadow.normalBias=.009;bounce.shadow.camera.near=.16
 const illumination=lighting(R,scene,maps,sun,assets,small,settings)
 const windows=streetProbe(R,scene,sky)
 let river
 let registered=null
 let options={},lastSource=null
 let activeYear=1680,treeSetting=true
 const boughs=[coppice(34),coppice(1258),coppice(538)]
 const paint={shared:0x3eae9f,lost:0xdd8e4a,roofs:0xb75a33,repair:0x839dd4,modern:0x88b9e7,fittings:0xdba868,interiors:0xe6c394}
 const colors={}
 for(const [k,v]of Object.entries(paint)){
  colors[k]=new T.MeshStandardMaterial({color:v,roughness:1,side:T.DoubleSide})
 }
 function evidence(enabled){
   for(const k in paint)layers[k].traverse(o=>{
     if(!o.isMesh||o.material.transparent||o.material.alphaTest)return
     if(enabled){o.userData.usual??=o.material;o.material=colors[k]}
     else if(o.userData.usual){o.material=o.userData.usual;delete o.userData.usual}
   })
 }
 function interior(camera,n,plate){
   const p=camera.position
   town.show(plate,treeSetting,camera,settings)
   if(town.regionalMeshes&&town.regionalMeshes!==registered){
     // The village is built lazily, after the initial scene traversal.
     registered=town.regionalMeshes
     for(const mesh of registered)illumination.upgrade(mesh)
     windows.register(registered)
   }
   if(town.street)town.street.update(camera,settings,illumination.upgrade,R,!!plate)
   const active=town.street?.stats.active,opts=town.street?.options
   // Use the full registered village survey, including the southern
   // terraces and western approaches. The castle is in a separate frame.
   const [u,v]=grid(p.x,p.z)
   const surveyed=u>=-988&&u<-988+13*153.6&&v>=-868&&v<-868+15*153.6
   const modern=active||n===2026&&!plate&&opts?.enabled&&opts.scope==='street'&&surveyed
   const historic=n===1955&&surveyed&&!plate&&!settings.original&&!options.evidence
   const streetView=modern||historic
   settings.streetRange=historic||modern&&opts.lighting?Math.max(0,H(p.x,p.z)+55-p.y):0
   // The historical road field supplies dirt tracks. It can use the
   // same metre-scale grass and soil grain without the modern land cover.
   const groundDetail=modern&&opts.materials||historic
   if(groundDetail&&!maps.streetPack){
     const loader=new T.TextureLoader()
     maps.streetPack=loader.load('street/grain.png',tex=>{
       tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
       ground.userData.aggregate.value=tex;maps.streetReady=true;redraw()
     })
   }
   ground.userData.streetFinish.value.set(groundDetail&&maps.streetReady?1:0,opts?.scope==='pilot'?1:0)
   sky.position.copy(p)
   const radius=Math.hypot(p.x,p.z)
   scene.fog.density=.00098-.00059*sm(210,1080,radius)
   const remote=streetView||p.z<-700&&p.x>110
   if(!remote&&sun.target.position.lengthSq()>1||remote&&sun.target.position.distanceToSquared(p)>47*47){
     const dir=sun.position.clone().sub(sun.target.position)
     focus(remote?snapSun(p,dir,236,sun.shadow.mapSize.x).toArray():[0,0,0])
   }
   const finely=!settings.original&&settings.detail&&!options.evidence
   const inspection=options.evidence||R.clippingPlanes.length>0||n===1680&&(options.cut||options.bare)
   for(const [old,now]of costumes){
     const close=finely&&p.distanceToSquared(old.parent.position)<55**2
     old.visible=!close;now.visible=close
   }
   extra.update(n,finely,options.cut,p)
   green.update(n,!settings.original&&settings.woodland&&treeSetting&&!options.evidence,p)
   if(n===1955&&treeSetting){
     legacyGrowth.visible=settings.original||!settings.woodland||!!options.evidence
     if(!legacyGrowth.visible){
       if(!woodland){
         woodland=treeLayer(regrowth,redraw)
         overgrowth.add(woodland.root)
       }
       drawTrees(woodland,camera,settings)
     }
     if(woodland)woodland.root.visible=!legacyGrowth.visible
   }
   const lightState=illumination.render(camera,sky.rotation.y,inspection)
   const village=n===2026&&town.street?.daylight
   if(village)village.mode.value=inspection||settings.original||!settings.sky?0:(settings.chartView??1)
   settings.volume=lightState
   settings.field=inspection?'Inspection light':village&&surveyed?
     (settings.software?'Basic lighting':!village.mode.value?'Live light':village.label):lightState

   const light=lightAt(p,n,inspection)
   forest.visible=treeSetting
   grass.visible=n!==1680
   hemi.intensity=ambient*light.ambient*(!settings.original&&settings.reflections?.85:1)
   const {source,gain}=light
   if(source&&lastSource!==source){
     // Move the pooled lights only across an unlit gap. Keep shadow
     // transforms unchanged for the whole approach, visit and exit.
     const cell=places[source.key],m=cell.position
     lamp.position.copy(m).add(new V(.5,2.8,.5))
     lamp.color.set(source.color)
     bounce.position.set(...source.origin).applyQuaternion(cell.quaternion).add(m)
     bounce.target.position.set(...source.aim).applyQuaternion(cell.quaternion).add(m)
     bounce.color.set(source.tint)
     bounce.shadow.needsUpdate=true;R.shadowMap.needsUpdate=true
   }
   lastSource=source
   lamp.intensity=source?source.power*gain:0
   bounce.intensity=source?source.spot*gain:0
   fill.position.copy(p);fill.position.y+=.17
   fill.intensity=light.fill
   if(n===2026&&p.z< -1250&&!plate)roomGlow(p,lamp,fill)
   const nearStreet=!plate&&streetView&&!inspection&&!settings.original&&settings.reflections&&
     !town.street?.gpu?.info&&Math.abs(p.y-H(p.x,p.z))<12
   const lightingKey=[n,currentPreset,treeSetting,opts?.edition,opts?.materials,
     opts?.planting,village?.status,!!maps.streetSky?.image].join('/')
   // Window probes must not sample the previous camera's planar reflection.
   river?.disable()
   windows.update(p,nearStreet,lightingKey)
   if(nearStreet&&town.water?.parent.visible){
     const {edge,level,width}=town.waterAt(u,v)
     if(edge<55&&p.y>level+.02){
       if(!river){
         river=streamReflection(town.water,level,width)
         town.water.geometry.addEventListener('dispose',()=>river.dispose())
       }
       river.draw(R,scene,camera,lightingKey+'/'+riverRevision,level,1-sm(30,55,edge))
     }
   }
   settings.windowProbe=windows.active
   // Never hide fitted rooms or trees when a label changes. The renderer
   // culls the individual room batches against the viewing frustum.
   return light
 }
 function year(n,opts){town.select(n);treeSetting=opts.trees!==false;activeYear=n
  options=opts
  illumination.preset(currentPreset,n)
  choose(n,opts)
  overgrowth.visible=n===1955
  dust.value=n===1680&&opts.snow?1:0
  forest.children.slice(0,4).forEach((c,i)=>{
    const cold=n===1680&&i!==2
    c.material.map=cold?boughs[i===3?2:i]:maps['tree'+i]
    c.material.alphaTest=cold?.085:.24
    c.material.color.set(cold?[0x746e55,0x656854,0x797b69,0x756345][i]:n===1680?0x9e9d90:0xffffff)
  })
  evidence(opts.evidence)
  grass.visible=n!==1680
  ground.userData.currentSurvey.value=n===2026?1:0
  ground.color.set(n===1680?0xcbb698:0xffffff)
  rock.color.set(n===1680?0xffefda:0xffffff)
  R.shadowMap.needsUpdate=true
 }
 year(1680,{})
 return {road:mask.road,get street(){return town.street},refine,setLight:n=>{setLight(n);illumination.preset(n,activeYear)},forest,land,maps,laser,cloud,overgrowth,year,dates,interior,sun,hemi}
}

export function villageGround(maps,mask){
 const turfStressMap=turfTexture()
 const terrain=surface(new T.MeshStandardMaterial({map:maps.grass,vertexColors:true,roughness:1,normalMap:maps.cliffn,normalScale:new T.Vector2(.38,.38)}),
 {turfStressMap,grit:maps.path,dry:maps.leaves,stone:maps.cliff,villagePlan:mask.map,roadField:mask.road,meadowClass:maps.meadow},`
 vec2 xz=vWorldP.xz;
 float thing=layer(xz*.21);
 float slope=1.-abs(vRawN.y);
 float mud=smoothstep(.57,.89,1.-vColor.g+thing*.15);
 float cliff=smoothstep(.04,.29,slope+(thing-.48)*.24);
 vec3 a=diffuseColor.rgb*vec3(1.56,1.65,1.19);
 vec3 b=texture2D(dry,vMapUv*.79).rgb;
 vec3 c=texture2D(grit,vMapUv*.7).rgb;
 vec3 e=texture2D(stone,vec2(xz.x+xz.y*.69,vWorldP.y*.85+xz.y*.25)/8.).rgb;
 vec3 closeup=mix(mix(a*vec3(.88,1.11,.85),b*vec3(.57,.95,.49),.32),c*.91,mud*.88);
 vec3 rockX=texture2D(stone,vec2(xz.x,vWorldP.y)/3.7).rgb;
 vec3 rockZ=texture2D(stone,vec2(xz.y,vWorldP.y)/3.7).rgb;
 e=mix(mix(rockX,rockZ,smoothstep(.15,.9,abs(vRawN.x))),e,.31);
 closeup=mix(closeup,e*.82,cliff);
 float channel=smoothstep(.49,.81,thing*.6+.4*layer(xz*vec2(.74,.22)));
 float scuff=layer(xz*1.41+thing*.17);
 closeup=mix(closeup,mix(closeup*(.85+.30*scuff),mix(c*.65,b*.46,scuff),.33*channel*(1.-cliff)),finishWeight);
 float forest=layer(xz*.0025);float micro=layer(xz*.08);
 float openLand=smoothstep(.6,.69,forest+.12*(1.-micro))*smoothstep(900.,2100.,length(xz))*(1.-smoothstep(-175.,-103.,vWorldP.y));
 float field=1.-smoothstep(-139.,-109.,vWorldP.y+12.*micro);
 float along=xz.x*.84+xz.y*.55;
 float across=xz.y*.84-xz.x*.55;
 float parcel=wobble(floor(vec2(along/39.,across/140.))*.23);
 float border=smoothstep(.0,.09,fract(along/39.));
 openLand=max(openLand,field*smoothstep(500.,900.,length(xz))*smoothstep(.22,.36,forest));
 vec3 farCol=mix(vec3(.009,.023,.01),vec3(.039,.064,.027),forest);
 farCol=mix(farCol,mix(vec3(.052,.096,.033),vec3(.25,.197,.092),parcel*parcel)*(.88+.12*border),openLand);
 farCol*=.43+.83*micro+.56*wobble(xz*.39);
 if(frost>0.){
  float edge=thing*.42+micro*.49+.17*wobble(xz*2.15);
  float snow=smoothstep(.34,.58,edge-.28*cliff-.33*mud-.25*slope);
  vec3 pale=vec3(.59,.652,.723)*(.81+.18*thing);
  closeup=mix(closeup*vec3(1.21,.77,.84),pale,snow*.90);
  farCol=mix(farCol*vec3(1.2,.88,1.),vec3(.41,.455,.52),(.17+.49*openLand)*snow);
 }
 vec2 coord=vec2(xz.x*1.02802445-xz.y*.01115528-717.96649,xz.x*.01115528+xz.y*1.02802445+1635.44136);
 vec2 tc=(coord+vec2(1000.,900.))/vec2(2000.,2304.);
 vec3 zmap=texture2D(villagePlan,tc).rgb;
 vec2 fadeEdge=smoothstep(vec2(0.),vec2(.055),min(tc,1.-tc));
 float villageMix=fadeEdge.x*fadeEdge.y*smoothstep(.001,.025,zmap.b+zmap.r+zmap.g);
 vec3 fields=mix(vec3(.46,.72,.45),vec3(1.26,1.48,.97),zmap.b);
 vec3 garden=fields*mix(a*1.16,b*.5,.17)*(.69+.57*micro+.3*thing);
 vec3 meadow=texture2D(meadowClass,vec2(tc.x,1.-tc.y)).rgb;
 float meadowGrain=clamp(dot(garden,vec3(.29,.57,.14))*4.5,.21,1.89);
 vec3 cultivated=meadow*vec3(.96,.91,1.06)*(.36+.58*meadowGrain)*(.73+.45*thing);
 garden=mix(garden,cultivated,currentSurvey*(.48+.48*smoothstep(28.,150.,length(cameraPosition-vWorldP))));
 ${groundVariation}
 // Dry gravel grades into wet silt at the water surface.
 float bankHeight=max(vWaterMargin.y,vWaterMargin.x);
 float highWater=bankHeight+.74*(thing-.5)+.48*(scuff-.5)+.26*(micro-.5);
 float silt=(1.-smoothstep(.08,1.12,highWater))*(1.-currentSurvey);
 silt*=.22+.78*smoothstep(.26,.61,layer(xz*.43)+.27*(scuff-.5));
 float drying=smoothstep(-.08,.52,highWater);
 vec3 shingle=mix(c*vec3(.63,.49,.37),e*.7,smoothstep(.3,.74,scuff+.16*slope));
 garden=mix(garden,shingle*(.44+.56*drying)*(.7+.62*thing),silt);
 // Ground above the gravel line alternates between exposed soil and turf.
 float shelf=(1.-smoothstep(.45,2.35,highWater))*smoothstep(.04,.62,highWater);
 float scour=shelf*smoothstep(.36,.68,thing+.45*(scuff-.5)+.3*(micro-.5));
 garden=mix(garden,c*vec3(.78,.62,.48),scour*.67*(1.-currentSurvey));
 ${streetShader}
 farCol=mix(farCol,town,villageMix);
 diffuseColor.rgb=mix(closeup*(.63+.69*thing),farCol,vColor.b)*vColor.r;
 `,`#include <normal_fragment_maps>
 vec2 localST=(vec2(vWorldP.x*1.02802445-vWorldP.z*.01115528-717.96649,vWorldP.x*.01115528+vWorldP.z*1.02802445+1635.44136)+vec2(1000.,900.))/vec2(2000.,2304.);
 vec4 maskRoad=texture2D(roadField,localST);
 normal=normalize(mix(normal,normalize(mat3(viewMatrix)*vRawN),smoothstep(.22,.35,maskRoad.r)*(.67+.3*maskRoad.a)));
 // Surface-gradient bump mapping in view space. Stay on the surveyed
 // mesh and fade subpixel relief independently of its physical height.
 float cartBed=smoothstep(.24,.30,roadData.a)*roadData.b*smoothstep(-.25,.18,edgeM);
 float furrow=(1.-smoothstep(.035,.24,groove))*(.25+.75*looseSoil);
 float rutHeight=cartBed*(.009*(1.-smoothstep(.018,.095,abs(groove-.18)))-.036*furrow);
 float relief=rutHeight+.018*smoothstep(-.45,.25,edgeM)*(trackNoise-.5)
   +(.038*(scuff-.5)+.021*(trackNoise-.5))*(silt+.4*scour);
 vec3 dxView=dFdx(-vViewPosition), dzView=dFdy(-vViewPosition);
 vec3 alongView=cross(dzView,normal), acrossView=cross(normal,dxView);
 float jac=dot(dxView,alongView);
 vec3 gradient=sign(jac)*(dFdx(relief)*alongView+dFdy(relief)*acrossView)/max(abs(jac),1.e-7);
 float resolved=1.-smoothstep(.04,.23,length(fwidth(xz)));
 normal=normalize(normal-clamp(gradient,vec3(-.38),vec3(.38))*packedSoil*resolved*villageMix);
 `)
 terrain.addEventListener('dispose',()=>turfStressMap.dispose())
 terrain.userData.currentSurvey={value:1}
 terrain.userData.streetFinish={value:new T.Vector2()}
 terrain.userData.aggregate={value:maps.path}
 const base=terrain.onBeforeCompile
 terrain.onBeforeCompile=s=>{
   base(s)
   s.vertexShader='attribute vec2 waterMargin; varying vec2 vWaterMargin;\n'+s.vertexShader.replace('void main() {','void main() { vWaterMargin=waterMargin;')
   s.fragmentShader='varying vec2 vWaterMargin;\n'+s.fragmentShader
   s.uniforms.streetFinish=terrain.userData.streetFinish
   s.uniforms.aggregate=terrain.userData.aggregate
   s.fragmentShader=s.fragmentShader.replace('void main() {',sampling+'\nvoid main() {')
 }
 return terrain
}
