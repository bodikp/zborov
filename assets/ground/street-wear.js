// Shared by the packed terrain road field and batched street meshes.
// All distances are metres in the local survey frame. Keep markings above
// the wear layer. Do not bake a light direction into the surface colour.
import {Float32BufferAttribute} from 'three';
import {distance,sub,unit,perp,dot,segmentSearch} from '../architecture/site-plan.js';

export const streetWear = `
float roadHash(vec2 p){
 vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float roadNoise(vec2 p){
 vec2 q=floor(p),s=fract(p);
 s=s*s*(3.-2.*s);
 return mix(mix(roadHash(q),roadHash(q+vec2(1,0)),s.x),
            mix(roadHash(q+vec2(0,1)),roadHash(q+1.),s.x),s.y);
}
vec3 roadFinish(vec3 tar,vec2 p,float lateral,float edge,float strength){
 // Limit narrow repairs and exposed chips to resolvable sizes.
 float pixel=length(fwidth(p));
 float aa=clamp(fwidth(lateral)*.62,.008,.4);
 float detail=1.-smoothstep(.025,.19,pixel);
 float wear=roadNoise(p*.34);
 float grit=roadNoise(p*4.1);
 float fleck=(roadHash(floor(p*65.))-.5)*(1.-smoothstep(.012,.047,pixel));
 float patches=smoothstep(.54,.62,wear+.13*(grit-.5));
 // Two tracks per lane on wide roads, one shared pair on narrow lanes.
 float radius=abs(lateral)+edge;
 float centre=smoothstep(2.1,2.7,radius)*radius*.5;
 float offset=abs(lateral)+.21*(wear-.5);
 float tyres=1.-smoothstep(.08,.49+aa,abs(abs(offset-centre)-.81));
 float split=abs(lateral+.13+.37*(roadNoise(p*.92)-.5)+.084*(grit-.5));
 float seal=(1.-smoothstep(.009,.032+aa,split))*detail*smoothstep(.41,.69,wear);
 float chip=(grit-.5)*.13+fleck*.44;
 float value=.98+.16*(wear-.5)-.12*patches-.13*tyres-.31*seal+chip;
 vec3 worn=tar*value;
 // Loose pale aggregate at the margins, with a darker contact line
 // behind it. Feather over a few centimetres, away from tyre paths.
 float margin=edge+.28*(grit-.5)+.27*(wear-.5)+.14*fleck;
 float dust=1.-smoothstep(.025,.49+aa,margin);
 worn=mix(worn,vec3(.198,.164,.122)*(.76+.46*grit+.8*fleck),dust*.72);
 worn*=.78+.22*smoothstep(-.04,.1+aa,margin);
 return mix(tar,worn,strength*(1.-smoothstep(.3,.95,pixel)));
}
`;

// Only the carriageway uses this finish. The same asphalt batch can also
// contain footways, private drives or an authored parking court. Use the
// original triangle ownership rather than a world-space overlay.
export function finishCarriageways(group,plan){
  const lanes=new Map();
  for(const w of plan.streets){
    if(w.foot||w.exclude||w.material!=='asphalt')continue;
    if(!lanes.has(w.id))lanes.set(w.id,[]);
    lanes.get(w.id).push(...w.segments);
  }
  const queries=new Map([...lanes].map(([id,list])=>[id,segmentSearch(list)]));
  for(const {name,geometry:g,material:m} of group.children){
    if(!name.endsWith(' · asphalt')||!g?.userData.parts||!g.index)continue;
    const {position}=g.attributes,section=new Float32Array(2*position.count);
    const parts=g.userData.parts;
    let used=false;
    for(const [i,{id,first}] of parts.entries()){
      const search=queries.get(id);
      if(!search)continue;
      const end=parts[i+1]?.first*3||g.index.count;
      for(let j=first*3;j<end;j++){
        const k=g.index.getX(j);
        if(section[k*2+1])continue;
        const p=[position.getX(k),position.getZ(k)];
        let best=Infinity;
        for(const span of search(p,1)){
          const d=distance(p,span.a,span.b);
          if(d>=best||d>span.r+1)continue;
          best=d;
          section[k*2]=dot(sub(p,span.a),perp(unit(sub(span.b,span.a))));
          section[k*2+1]=span.r;
          used=true;
        }
      }
    }
    if(!used)continue;
    g.setAttribute('streetSection',new Float32BufferAttribute(section,2));
    const previous=m.onBeforeCompile,cache=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>cache+'/street-wear-1';
    m.onBeforeCompile=function(shader,renderer){
      previous.call(this,shader,renderer);
      shader.vertexShader='attribute vec2 streetSection; varying vec4 vStreet;\n'+
        shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStreet=vec4(position.xz,streetSection);');
      shader.fragmentShader='varying vec4 vStreet;\n'+streetWear+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        diffuseColor.rgb=roadFinish(diffuseColor.rgb,vStreet.xy,vStreet.z,vStreet.w-abs(vStreet.z),step(.5,vStreet.w));
      `);
    };
    m.needsUpdate=true;
  }
}
