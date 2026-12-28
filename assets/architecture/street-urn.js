// Fluted cast iron planter with a rolled lip and a recessed soil surface.
import {turn} from './stonework.js';
import {shrub} from '../vegetation/shrubs.js';

export function streetUrn(batch,x,z,scale=1,planted=false){
  const c=0x383537,lip=0x4b4745;
  const profile=[[0,.332],[.084,.332],[.097,.303],[.128,.164],[.207,.14],
    [.25,.191],[.31,.295],[.442,.394],[.71,.445],[.766,.497],
    [.823,.502],[.854,.472],[.85,.412],[.758,.402],[.758,0]];
  turn(batch,x,z,profile.map(([h,r],i)=>[h*scale,r*scale,i===14?0x443425:i>8?lip:c,
    i===14?'boards':'metal']),32);
  for(let j=0;j<32;j++){
    const angle=2*Math.PI*j/32;
    const p=(k,t)=>{
      const [h,r]=profile[k],radius=(r+(t?.001:.016))*scale;
      return [x+radius*Math.cos(angle+t),h*scale,z+radius*Math.sin(angle+t)];
    };
    for(let k=5;k<9;k++)for(const t of [-.046,.046])
      batch.quad('metal',lip,p(k,0),p(k,t),p(k+1,t),p(k+1,0));
  }
  if(planted)shrub(batch,(u,y,v)=>[x+u*.86*scale,(y+.755)*scale,z+v*.86*scale],
    'urn-'+x+'-'+z,'screen',{count:1,shoots:740});
}
