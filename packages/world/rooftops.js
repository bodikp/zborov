// Observations made by eye at the historical aerial viewer, HOFM, grayscale level 18.
// Each set is a group of roof centres with a similar rake on a 1.0043 m display grid.
// No image data are shipped. Shadows, outbuildings and party walls are ambiguous.
import placements from '../../places/sk/localities/zborov/worlds/1955/placements.json' with {type:'json'}
import district from '../../places/sk/localities/zborov/geo/district.json' with {type:'json'}
import inputSurvey from '../../places/sk/localities/zborov/geo/modern.json' with {type:'json'}
import river from '../../places/sk/localities/zborov/geo/water.json' with {type:'json'}
// Keep the imported survey available to evidence consumers regardless of
// module evaluation order. The solver edits both roads and building rows.
const modern=structuredClone(inputSurvey)
// The solver adds footprints and substitutes oriented boxes. Only the
// original register has independent above-ground height estimates.
export const surveyHeights=new Map(inputSurvey.b.map(([id,,,,,,h])=>[id,h]))
export {modern,river}
export const old=placements

import {road} from './roads.js'
import {houses,byId,footprint} from './duklianska.js'
// Always process the measured street first, including both halves of attached houses.
import {saris,sarisById,lane} from './sariska.js'
modern.b=[...houses.map(footprint), ...saris.map(q=>[q[1],...q.slice(2,7),q[7]+q[8]]), ...modern.b.filter(([id])=>!byId.has(id)&&!sarisById.has(id))]
modern.b.push(...district.extras.filter(([id])=>!byId.has(id)&&!sarisById.has(id)))
// The cemetery service loop wraps the railing. End the mapped spur at the building.
for(const [w,p] of district.roads){
 if(p[0][0]===496.72&&p.length===4)p.splice(2,2,[467,-52])
 if(p[0][0]===512.66&&p.length===4)p[1]=[490,-24]
}
modern.r.push(...district.roads)
const priority=([id])=>byId.has(id)||sarisById.has(id)?0:district.names.slice(0,6).includes(district.lots[id]?.[0])?1:2
modern.b.sort((a,b)=>priority(a)-priority(b))
import {bend} from './sariska.js'
modern.r[2]=[4.54,lane.slice(0,7)]
modern.r.push([3.98,bend],[4.54,lane.slice(5+bend.length)])
modern.r[0]=[7.04,road]
// Extend the approach and footpath to the terrain fade beyond the original study clip.
for(const [w,p] of modern.r){
 if(w===1.8&&p[0][0]===427.1&&p[0][1]===70.1)p.splice(-1,1,[456,50.4],[472.6,46.7],[512,34.4])
 if(w===5&&p[0][0]===448&&p[0][1]===120.6)p.splice(0,1,[507.7,164.6],[489.2,162.5],[476.8,154.4],[450.9,122.5])
}
import {registerSites} from './precincts.js'
registerSites(modern)
import {solved} from './geo/district.js'
if(typeof process==='undefined'||process.env.ZBOROV_BASE!=='1')solved(modern)
