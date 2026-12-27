import {wayside} from '../../assets/architecture/wayside.js'
import {villageOrigins,villageView,monumentStop,monumentView} from './waypoints.js'
import {streets} from './streetAtlas.js'
import {surveyNames,surveyCam,surveyStart} from './streetUI.js'
import {saris,lane} from './sariska.js'
import {insideNames,insideVisit} from './insideVillage.js'
import {streetLine} from './villageWalk.js'
import {streetCamera,streetNames,sarNames,sarStart,sarCamera,sarWalk,roofs,extraStart,interiorStart} from './streetUI.js'
import {station} from './roads.js'
import {at} from './atlas.js'
import {H} from './land.js'
import {villageStep} from './ford.js'
export const destinations=[
 ...villageOrigins,
 ...streetNames.slice(0,14),
 ['Above Duklianska',[399,77,135],[347,-13,0],52,0,'The road and its gardens'],
 ['Walk Duklianska',[...station(8,4.34),1.7],[...station(47,4.34),2.1],60,0,'Uphill from the Kamenec'],
 ...roofs.map(([n,,x,z,w,d])=>['Duklianska '+n,[x+8,z+15,Math.max(23,Math.max(w,d)*1.45)],[x,z,3],53,0,'Above the roof']),
 ...streetNames.slice(14),...insideNames,...sarNames,
 ['Walk Šarišská',[...lane[0],1.66],[...lane[1],2.25],62,0,'North along the Kamenec'],
 ...saris.map(([n,,x,z,w,d,a,e,h,c,t,k])=>['Šarišská '+k+'/'+n,[x+8,z+15,Math.max(25,Math.max(w,d)*1.45)],[x,z,3],53,0,[23,33].includes(n)?'Provisional attribution':'Above the roof'])
]
export const atlasStart=destinations.length+surveyNames.length
destinations.push(...surveyNames,...streets)
export const memorialStart=destinations.length
destinations.push(
 ['Municipal cemetery',[435,-117,88],[500,12,0],55,0,'Duklianska · Plot groups estimated from above'],
 ['Cemetery path',[509.31,-52.44,1.71],[522,-17,1.28],64,0,'From the funeral hall towards the main rows'],
 ['Military cemetery',[530,-51,7.6],[540,-71,1.4],52,0,'Four fields · Approximate memorials'],
 ['Jewish cemetery',[-337,-249.5,12.3],[-331,-270,1],48,0,'Mlynská · Stones visible in the clearing']
)
// Append after the four atlas stops to keep existing shares stable.
destinations.push(...wayside.map(monumentStop))
export function visit(i,aspect,n){
 if(n===2026&&destinations[i]?.[6]?.landmark)return monumentView(destinations[i],aspect)
 if(i>=surveyStart&&i<atlasStart)return surveyCam(i-surveyStart,aspect)
 if(i>=sarStart&&i<sarWalk)return sarCamera(i-sarStart,aspect)
 if(i>=interiorStart&&i<sarStart){
  if(n===2026)return insideVisit(i-interiorStart,aspect)
  return visit([0,0,1,1,5,5,6][i-interiorStart],aspect,n)
 }
 if(i>=9&&i<23||i>=extraStart&&i<interiorStart){
   const pose=streetCamera(i>=extraStart?14+i-extraStart:i-9,aspect)
   // Tighten the opening view for the house tour. Comparison uses the full measured lens.
   if(i===9){
     const [x,z]=at(352.5,-33.7)
     pose[1]=[x,H(x,z)+4.1,z]
     // Width of the facade and garden gate determines portrait framing.
     pose[2]=Math.min(94,2*Math.atan(.42/Math.max(aspect,.36))*180/Math.PI)
   }
   return pose
 }
 let [,p,q,f]=villageView(destinations,i,n)
 if(i===24&&n===1955){const r=streetLine(n);p=[...r[0],1.7];q=[...r[1],2.1]}
 function pt([a,b,h]){
  let [x,z]=at(a,b)
  return [x,(villageStep(x,z,n)??H(x,z))+h,z]
 }
 return [pt(p),i===8?[0,2,0]:pt(q),aspect<1?Math.min(91,2*Math.atan(Math.tan(f*Math.PI/360)*.98/aspect)*180/Math.PI):f]
}
