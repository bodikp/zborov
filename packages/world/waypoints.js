import {at} from './atlas.js'
import {H} from './land.js'

// Both the village and the Lab use the same map anchors. The local
// camera offsets avoid obstructions at the cemetery and the steep bridge bank.
export function monumentStop(site){
 const [u,v,a]=site.anchor,d=site.height*1.65,angle=a+site.viewOffset
 const eye=[u+d*Math.sin(angle),v+d*Math.cos(angle),1.7]
 const target=[u,v,site.height*.45+(site.rise??0)]
 return [site.name,eye,target,43,0,site.sk+' · Provisional exterior',{landmark:site.id}]
}
export function monumentView(stop,aspect){
 const point=([u,v,h])=>{
  const [x,z]=at(u,v)
  return [x,H(x,z)+h,z]
 }
 const [,eye,target,f]=stop
 const lens=aspect<.94?Math.min(91,2*Math.atan(Math.tan(f*Math.PI/360)*.94/aspect)*180/Math.PI):f
 return [point(eye),point(target),lens]
}

// The street approach to the parish church is behind the 1955 tree canopy.
// Keep the same stop number and look along the opposite return in that era.
export function villageView(stops,i,year){
 // Leave headroom for the restored tower finials in landscape views.
 if(i===1&&year===2026)return [stops[i][0],stops[i][1],[1,1,14.8],48]
 if(i===1&&year===1955)return [stops[i][0],stops[i][1],[1,1,12.8],49]
 if(i===4&&year===1955)return [stops[i][0],[123,142.6,1.7],[174,139,2.2],stops[i][3]]
 if(i===5&&year===1955)return [stops[i][0],[53,-341,3.2],[85,-330,15.8],61]
 return stops[i]
}
export const villageOrigins=[
 ['Šerédy manor',[-7,141,2.05],[26,162,7.7],44,0,'Kaštieľ Šerédiovcov'],
 ['St Sophia’s',[43,34,2.2],[1,1,10],43,4,'Kostol sv. Žofie'],
 ['Kamenec footbridge',[159,47,1.69],[75,59,4.3],53,4,'Kamenec'],
 ['Village centre',[262,205,155],[39,26,4],50,4,'Zborov'],
 ['Main crossing',[106,157,1.7],[174,148,2.2],57,4,'Duklianska'],
 ['St Margaret’s',[54,-293,1.9],[86,-332,15],54,5,'Kostol sv. Margity'],
 ['St Anne’s Chapel',[59,-305,1.72],[76,-316,5],42,5,'Kaplnka sv. Anny'],
 ['Above the valley',[167,-451,282],[56,105,3],49,0,'Zborov & Makovica'],
 ['Castle sightline',[116,318,92],[0,0,0],28,0,'Makovica from the valley'],
]
