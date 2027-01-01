import {apronWear} from '../../assets/ground/settlement.js'
import {wagonTrack} from '../../assets/vehicles/types.js'
import {k as gridScaleSquared} from './atlas.js'
import {tarVariation} from './streetFinish.js'
import * as T from 'three'
// E to W. Small lateral shifts come from the two paint edges on BARDEJOV 2-3.
// The centreline, paint, sidewalk and side lots use the same stations.
export const road=[[892,-287],[792.39,-235.5],[712.17,-194.16],[511.6,-89.9],[496.7,-82.3],[448.9,-59.0],[448,-58.5],[434,-51.9],[424,-47.2],[415,-42.35],[407.6,-37.9],[400.4,-32.7],[393.1,-26.55],[383.7,-17.55],[369.25,-3.55],[354.85,10.3],[333.4,31.2],[312,52.1],[290.45,73.05],[276.1,87],[261.8,100.94],[246.85,114.18],[238.3,121.1],[231,125.8],[222.1,131.15],[212.95,135.45],[203.4,138.7],[184.2,144.2],[169.8,148.3]]
export const guide=road.slice().reverse()
const sums=[0]
for(let i=1;i<guide.length;i++)sums.push(sums.at(-1)+Math.hypot(...guide[i].map((x,j)=>x-guide[i-1][j])))
const arcEnd=sums.at(-1)
export function station(s,lateral=0){
 let i=1
 while(i<guide.length-1&&s>sums[i])i++
 let [x,z]=guide[i-1],dx=guide[i][0]-x,dz=guide[i][1]-z,r=sums[i]-sums[i-1],w=(s-sums[i-1])/r
 return [x+dx*w-lateral*dz/r,z+dz*w+lateral*dx/r]
}
// An interpolated distance to a road edge keeps the paint crisp at eye level.
// Channels store union clearance, lateral displacement, dash phase (wheel wear on dirt) and surface.
// Widen by a subpixel in the fragment shader to preserve continuous white lines.
const cartRoad=83
const nowDuk=(year,pts)=>year===2026&&pts[0][0]===892&&pts[0][1]===-287
export function roadField(){
 const w=3000,h=3456,bytes=new Uint8Array(w*h*4)
 const tex=new T.DataTexture(bytes,w,h)
 tex.minFilter=tex.magFilter=T.LinearFilter
 function clear(){bytes.fill(0);tex.needsUpdate=true}
 function build(layout,year){
  clear()
  let hasCartRoads=false
  for(const [index,[width,pts,widths,drive]] of layout.r.entries()){
   let duk=pts===road||nowDuk(year,pts),main=width>=6.6,now=year===2026
   // The terrain shader packs dirt, paved surface and marked highway in alpha.
   const street=layout.streets?.[index]
   const dirt=street?street.material==='gravel':width<3
   let arc=0,kind=now?(dirt?48:main?255:165):(width>=4||drive?cartRoad:47)
   if(kind===cartRoad)hasCartRoads=true
   for(let i=1;i<pts.length;i++){
    let [x,z]=pts[i-1],[X,Z]=pts[i],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz)
    if(len<.001)continue
    // At a sharp corner the wheel marks fan out. Let the packed
    // surface continue through the join without a hinge in the grooves.
    const alignment=(p,q)=>{
      if(!p||!q)return 0
      const a=q[0]-p[0],b=q[1]-p[1]
      return Math.min(1,Math.max(0,((dx*a+dz*b)/(len*Math.hypot(a,b)||1)-.72)*4))
    }
    const start=alignment(pts[i-2],pts[i-1]),end=alignment(pts[i],pts[i+1])
    let r=(widths?.[i-1]??width)*.5,pad=r+2.1
    for(let j=Math.max(0,Math.floor((Math.min(z,Z)+900-pad)*1.5));j<Math.min(h,(Math.max(z,Z)+900+pad)*1.5);j++){
     let v=(j+.5)/1.5-900-z
     for(let a=Math.max(0,Math.floor((Math.min(x,X)+1000-pad)*1.5));a<Math.min(w,(Math.max(x,X)+1000+pad)*1.5);a++){
      let u=(a+.5)/1.5-1000-x,t=(u*dx+v*dz)/len,lat=(v*dx-u*dz)/len,clamped=Math.max(0,Math.min(t,len))
      let d=r-Math.sqrt(lat*lat+(clamped-t)**2),k=(j*w+a)*4,red=Math.round((d+2)*38)
      if(red<=bytes[k])continue
      bytes[k]=Math.min(255,red)
      bytes[k+1]=Math.round(128+Math.max(-124,Math.min(124,lat*19)))
      let s=arc+clamped,double=duk&&s>arcEnd-389&&s<arcEnd-218
      // Clear wheel data one metre past the edge, before the surface
      // code blends into open terrain and blue means entrance wear.
      bytes[k+2]=now?Math.round(131+120*Math.cos(s*.785398)):
        kind===cartRoad&&red>=38?Math.round(255*Math.min(1,start+clamped/5,end+(len-clamped)/5)):0
      bytes[k+3]=double?255:kind===255?228:kind
     }
    }
    arc+=len
   }
  }
  if(hasCartRoads)fadeTrackJoins(bytes,w,h)
  // Blue carries wheel continuity on cart roads and entrance wear
  // elsewhere on dirt. Modern roads retain their original dash phase.
  if(year===1955)for(const site of layout.aprons??[]){
    const {x,z,r}=site
    for(let j=Math.max(0,Math.floor((z+900-r)*1.5));j<Math.min(h,(z+900+r)*1.5);j++)
      for(let i=Math.max(0,Math.floor((x+1000-r)*1.5));i<Math.min(w,(x+1000+r)*1.5);i++){
        const k=(j*w+i)*4
        if(bytes[k+3]===cartRoad)continue
        const pressure=apronWear(site,(i+.5)/1.5-1000,(j+.5)/1.5-900)
        bytes[k+2]=Math.max(bytes[k+2],Math.round(255*pressure))
      }
  }
  tex.needsUpdate=true
 }
 return {tex,build,clear}
}
// The road union may switch to a different centreline at a junction.
// Signed lateral distance is locally linear along a straight road. Suppress
// the wheel relief around a break, before the GPU interpolates the field.
function fadeTrackJoins(data,w,h){
 const row=4*w
 for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){
   const k=y*row+x*4
   // Include half a metre of shoulder. The red channel stores (edge + 2) × 38.
   if(data[k+3]!==cartRoad||data[k]<57)continue
   const l=2*data[k+1]
   const bend=Math.max(Math.abs(l-data[k-3]-data[k+5]),
     Math.abs(l-data[k+1-row]-data[k+1+row]))
   if(bend<6)continue
   // One texel is 2/3 m. Leave a soft transition over two metres.
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
     const p=k+j*row+i*4+2
     data[p]=Math.min(data[p],Math.max(0,(i*i+j*j-2)*32))
   }
 }
}
// The road field is in survey coordinates. The vehicle is in world metres.
export const rutOffset=wagonTrack*Math.sqrt(gridScaleSquared)/2
export const streetShader=`
 vec4 roadData=texture2D(roadField,tc);
 // Eight-bit hardware interpolation steps are visible on narrow painted
 // lines viewed along the road. Refine only the marked carriageway nearby.
 if(currentSurvey>.5 && roadData.a>.74 && length(cameraPosition-vWorldP)<85.){
   ivec2 bounds=textureSize(roadField,0)-1;
   vec2 st=tc*vec2(bounds+1)-.5;
   ivec2 lo=clamp(ivec2(floor(st)),ivec2(0),bounds);
   ivec2 hi=clamp(ivec2(floor(st))+1,ivec2(0),bounds);
   vec2 f=fract(st);
   roadData=mix(
     mix(texelFetch(roadField,lo,0),texelFetch(roadField,ivec2(hi.x,lo.y),0),f.x),
     mix(texelFetch(roadField,ivec2(lo.x,hi.y),0),texelFetch(roadField,hi,0),f.x),f.y);
 }
 float edgeM=roadData.r*6.7105263-2.;
 float lat=(roadData.g*255.-128.)/19.;
 float aa=clamp(fwidth(edgeM)*.68,.024,.72);
 float trackWidth=clamp(fwidth(lat)*.62,.022,1.4);
 float paved=smoothstep(.45,.6,roadData.a);
 float highway=smoothstep(.75,.89,roadData.a);
 float spread=1.-smoothstep(.11,.78,trackWidth);
 float mainLine=1.-smoothstep(.045-trackWidth,.085+trackWidth,abs(lat));
 float dash=smoothstep(.34,.51,roadData.b);
 float auxiliary=smoothstep(.91,.98,roadData.a);
 float secondLine=1.-smoothstep(.033-trackWidth,.079+trackWidth,abs(lat-.215));
 float margin=(1.-smoothstep(.038-aa,.087+aa,abs(edgeM-.205)));
 float driveZone=smoothstep(442.,448.,coord.x)*(1.-smoothstep(492.,498.,coord.x))*smoothstep(2.,3.,-lat);
 margin*=mix(1.,dash,driveZone);
 float paint=max(margin,max(mainLine*max(dash,auxiliary),secondLine*auxiliary*dash))*highway*spread;
 float trackNoise=layer(xz*3.2);
 float grain=(wobble(xz*36.)-.5)*(1.-smoothstep(.02,.15,fwidth(xz.x)+fwidth(xz.y)));
 float abrasion=1.-smoothstep(.06,.46,abs(abs(lat)-1.05));
 float seam=1.-smoothstep(.01,.045+trackWidth,abs(lat+.15+.13*(thing-.5)));
 float repair=1.-smoothstep(.024,.06+trackWidth,abs(abs(lat)-2.78+.1*thing));
 float cut=abs(lat+.09+.21*(layer(xz*.6)-.5)+.11*(layer(xz*2.6)-.5));
 float seal=(1.-smoothstep(.021,.055+trackWidth,cut))*(1.-smoothstep(.055,.19,trackWidth))*.31;
 float gritDetail=(texture2D(grit,xz*.36).r-.35)*.17;
 float wear=1.-smoothstep(.08,.57,abs(abs(lat)-2.49));
 float tire=.82-seal+.78*grain+.024*wear+gritDetail+.18*thing+.12*scuff+.14*trackNoise+.32*grain-.051*abrasion-.11*seam-.08*repair;
 float tarChip=texture2D(grit,xz*.85).g-.36;
 float longCrack=abs(lat+.5+.14*(layer(xz*.81)-.4)+.05*trackNoise);
 float crack=(1.-smoothstep(.006,.031+trackWidth*.5,longCrack))*(1.-smoothstep(.025,.12,trackWidth))*smoothstep(.28,.54,thing);
 vec3 tar=vec3(.141,.147,.153)*(tire+.19*tarChip-.28*crack)+.012*(c-.3);
 ${tarVariation}
 tar=roadFinish(tar,coord,lat,edgeM,currentSurvey*paved*enabled*.85);
 tar=mix(tar,vec3(.59,.60,.562)*(.79+.26*trackNoise+.24*grain),paint*(.65+.21*scuff+.19*grain+.12*trackNoise));
 // Wide unsurfaced roads carry broken pairs of wheel marks. Leave
 // footpaths untracked and filter the groove edges at grazing angles.
 float packedSoil=(1.-currentSurvey)*(1.-paved);
 float apron=packedSoil*roadData.b*(1.-smoothstep(.185,.235,roadData.a));
 float cart=smoothstep(.24,.30,roadData.a)*packedSoil*roadData.b*smoothstep(-.25,.18,edgeM);
 float drift=.38*(thing-.5)+.44*(traffic-.5);
 float groove=abs(abs(lat+drift)-${rutOffset.toFixed(7)});
 // A compacted stretch leaves less relief and less contrast. Small
 // breaks in either wheel path follow local soil, including at junctions.
 float looseSoil=smoothstep(.27,.71,scuff+.33*(micro-.5));
 float worn=cart*smoothstep(.19,.76,traffic+.36*(trackNoise-.5))*(.28+.72*looseSoil);
 float rutWidth=.135+.12*looseSoil;
 float track=(1.-smoothstep(.03,rutWidth,groove))*worn;
 float lip=(1.-smoothstep(.01,.093,abs(groove-.78*rutWidth)))*worn;
 float rutHeight=.009*lip-.036*track;
 vec3 dustRoad=mix(c*vec3(1.17,1.12,1.05),vec3(.25,.194,.131),.35)*(.78+.24*thing+.25*trackNoise+.15*grain+.38*tarChip);
 dustRoad*=1.+(.14*lip-.46*track)*spread;
 // Vary compaction independently of wheel direction.
 float damp=1.-smoothstep(.21,.56,.54*thing+.27*traffic+.19*trackNoise);
 dustRoad*=1.+packedSoil*(.58*tarChip+.32*(scuff-.5)-.34*damp);
 // Exposed fines gather at the margins and on the raised lips. Use
 // the same stochastic aggregate as the ground and fade it with distance.
 float fines=enabled*clamp(grain26.b-.63,-.26,.26);
 float gritBed=smoothstep(-.32,.12,edgeM)*clamp(.48+.45*looseSoil+.42*lip-.72*track,0.,1.);
 dustRoad*=1.+packedSoil*gritBed*fines*1.8;
 float crown=(1.-smoothstep(.12,.68,abs(lat+drift)))*cart*spread;
 float grassBreak=smoothstep(.31,.71,thing+.28*(scuff-.5)+.28*(traffic-.5));
 float medianWear=crown*grassBreak*(.92-.48*traffic);
 dustRoad=mix(dustRoad,garden,medianWear);
 // On a wide bed the distance between wheel and verge leaves room
 // for islands of turf. Fade the extra width at joins and on paths.
 float spare=clamp(edgeM+abs(lat)-2.,0.,.98)*cart;
 float overgrowth=smoothstep(.26,.73,.55*thing+.45*micro+.38*(scuff-.5));
 float shoulder=1.-smoothstep(-.12,.62+spare*(.31+1.16*overgrowth),edgeM);
 float marginGravel=spare*smoothstep(1.18,1.68,abs(lat))*smoothstep(.04,.39,edgeM);
 dustRoad*=1.+marginGravel*(1.45*fines-.36*damp+.31*(trackNoise-.5));
 float tufts=smoothstep(.39,.72,scuff+.38*(thing-.5)+.38*(micro-.5));
 dustRoad=mix(dustRoad,garden,packedSoil*shoulder*tufts*(.74+.24*overgrowth));
 // Keep broad crop colour visible through the near grass grain. The
 // modern mask uses this channel for hard surfaces instead.
 vec3 fieldTone=mix(vec3(.054,.098,.025),vec3(.28,.199,.078),zmap.b);
 garden=mix(garden,fieldTone*(.58+.6*thing+.29*trackNoise+.45*tarChip),zmap.r*(1.-currentSurvey)*.82);
 // Irregular turf survives on the edges of paths. Use distance from
 // the union boundary so intersecting paths share a worn centre.
 float foot=packedSoil*(1.-smoothstep(.19,.30,roadData.a));
 float brokenEdge=.53*(thing-.5)+.49*(scuff-.5)+.38*(trackNoise-.5)+.29*(tips26.g-.5)*enabled;
 // Carry a thin thread of packed earth along even the narrowest
 // route, but let turf take back the shoulders away from thresholds.
 float edgeWear=edgeM+packedSoil*brokenEdge;
 float imprint=smoothstep(.015,.53,apron*(1.+.55*brokenEdge));
 float inset=foot*(1.-imprint)*(.21+.31*tufts);
 edgeWear-=inset;
 float soilMix=smoothstep(-1.04+.76*foot,-.12+.25*foot,edgeWear+.44*(scuff-.52))*.79;
 // Fine deposits and rooted grass break up the last handspan beside
 // asphalt. Vary the shoulder only. Keep the traffic surface in place.
 float gravel=smoothstep(-.73,-.06,edgeM+.39*(scuff-.5)+.34*(trackNoise-.5)+.32*(tips26.g-.5));
 soilMix=mix(soilMix,.84*gravel,currentSurvey*enabled*paved);
 vec3 verge=mix(garden,mix(dustRoad*.77,c*.65,paved),max(soilMix,.88*imprint));
 dustRoad*=1.+packedSoil*(.15*(dryTurf-.5)+.28*(tips26.g-.5)*enabled-.14*imprint);
 // Use the street aggregate without longitudinal tyre tracks in yards.
 // Lane markings, raised footways and individual paths stay above it.
 vec3 hardSurface=mix(chip26,bitumen,.45+.23*traffic)*(.89+.23*thing);
 verge=mix(verge,hardSurface,currentSurvey*smoothstep(.23,.74,zmap.r));
 float lane=smoothstep(-aa-.4*(1.-paved),aa+.13*(1.-paved),edgeM+(.48-.46*paved)*(trackNoise-.5)+packedSoil*(.42*(thing-.5)+.25*tarChip));
 // Eroded tar at the shoulder. Keep the markings and driving width
 // stable and fade out all granular breakup below the pixel scale.
 float fray=(.16*(trackNoise-.5)+.24*crushed+.1*grain)*(1.-smoothstep(.08,.31,aa));
 lane=mix(lane,smoothstep(-aa-.034,aa+.024,edgeM+fray),currentSurvey*enabled*paved);
 float pathEdge=smoothstep(-aa-.14,aa+.19,edgeWear-.07+.13*imprint);
 lane=mix(lane,max(pathEdge,.64*smoothstep(.10,.41,edgeM)),foot);
 vec3 town=mix(verge,mix(dustRoad,tar,paved),lane)*(1.-.65*zmap.g*(1.-lane));
`


export function curbHeight(s){
 return [84,139,156,179,215,271,302,352,403,482,509,531,543,564,576,598,609,631,643,665].some(c=>Math.abs(s-c)<1.7)?.046:.117
}
export function pavingHeight(x,z){
 if(x<166||x>782||z< -232||z>159)return
 for(let i=1;i<guide.length;i++){
   let [u,v]=guide[i-1],[a,b]=guide[i],l=sums[i]-sums[i-1],dx=(a-u)/l,dz=(b-v)/l
   let along=(x-u)*dx+(z-v)*dz,lat=(z-v)*dx-(x-u)*dz
   if(along<-.48||along>l+.48||lat<3.54||lat>5.17)continue
   let s=sums[i-1]+along,j=Math.floor(s)
   if(s<7||s>678)continue
   return curbHeight(j)+(s-j)*(curbHeight(j+1)-curbHeight(j))
 }
}
