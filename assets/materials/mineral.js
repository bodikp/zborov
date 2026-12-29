import {finishField} from './finish-field.js';
// Quad-based architectural plaster, in metres. A single draw may contain
// several buildings. Material history follows each range of original vertices.
import {Vector3,BufferAttribute} from 'three';
import {span} from './catalog.js';

const dry={origin:[0,0,0],sills:[],grain:1,roll:.007,splash:0,runoff:0};
const key=v=>v.toArray().map(c=>Math.round(c*1000)).join(',');

// Project only sill ends in this wall plane onto its horizontal axis. Limit
// each face to sources whose footprint actually intersects it. Sharing the
// records across cuts avoids repeating the same sill in the uniform array.
function sources(coat,p,n,u,origin,records,cache){
  const xs=p.map(v=>v.dot(u)),ys=p.map(v=>v.y);
  const lo=Math.min(...xs)-.18,hi=Math.max(...xs)+.18;
  const bottom=Math.min(...ys),top=Math.max(...ys)+1.25;
  const row=[];
  for(const ends of coat.sills){
    const [l,r]=ends.map(e=>new Vector3().fromArray(e).sub(origin));
    if(l.y<bottom||l.y>top||[l,r].some(v=>Math.abs(n.dot(v)-n.dot(p[0]))>.045))continue;
    const a=l.dot(u),b=r.dot(u);
    if((a>=lo&&a<=hi)||(b>=lo&&b<=hi))row.push(a,b,l.y);
  }
  // Village elevations are cut into short strips. Pack the closest
  // sill directly in unused mark channels, without growing a uniform
  // array with the size of the village. Landmark marks keep their table.
  if(coat.localDrips){
    const mid=(lo+hi)*.5;
    let best=Infinity,index=-1;
    for(let j=0;j<row.length;j+=3){
      const d=Math.min(Math.abs(mid-row[j]),Math.abs(mid-row[j+1]));
      if(d<best){best=d;index=j}
    }
    return index<0?[0,0]:[row[index],row[index+1],row[index+2]];
  }
  const id=row.map(x=>Math.round(x*1000)).join(',');
  if(!cache.has(id)){
    cache.set(id,[records.length/3,row.length/3]);
    records.push(...row);
  }
  return cache.get(id);
}

export function mineralGeometry(geometry){
  const {position,uv}=geometry.attributes;
  const {ranges=[],exterior=[]}=geometry.userData.plaster??{};
  const exposed=new Set(exterior),edges=new Map(),cache=new Map(),records=[];
  const turns=new Float32Array(position.count*4).fill(1);
  const settings=new Float32Array(position.count*4),local=new Float32Array(position.count*4);
  const rain=new Float32Array(position.count*4),marks=[];
  let markStart=0;
  // Old receiver slots in the village have positions but no triangles.
  const active=new Uint8Array(position.count/4);
  if(geometry.index)for(const i of geometry.index.array)active[i>>2]=1;
  else active.fill(1);
  let range=-1,coat=dry;
  const origin=new Vector3();
  for(let i=0;i<position.count;i+=4){
    if(!active[i>>2])continue;
    while(ranges[range+1]?.start<=i){
      coat={...dry,...ranges[++range].coat};
      origin.fromArray(coat.origin);
      markStart=marks.length/8;
      for(const {point,radius,height,amount} of coat.marks??[]){
        const p=new Vector3().fromArray(point).sub(origin);
        marks.push(...p.toArray(),amount,1/radius,1/height,1/radius,0);
      }
    }
    const p=[0,1,2,3].map(k=>new Vector3().fromBufferAttribute(position,i+k).sub(origin));
    const n=p[1].clone().sub(p[0]).cross(p[3].clone().sub(p[0])).normalize();
    if(n.lengthSq()<.5)continue;
    const centre=p.reduce((a,b)=>a.add(b),new Vector3()).multiplyScalar(.25);
    const u=Math.abs(n.y)>.98?new Vector3(1,0,0):new Vector3(n.z,0,-n.x).normalize();
    const v=n.clone().cross(u).normalize();
    const outside=exposed.has(i)&&Math.abs(n.y)<.1;
    const [first,count,sillHeight]=outside&&coat.runoff?sources(coat,p,n,u,origin,records,cache):[0,0];
    for(let k=0;k<4;k++){
      const a=p[k],b=p[(k+1)%4],j=i+k;
      uv.setXY(j,a.dot(u)*1000/span,a.dot(v)*1000/span);
      local.set([a.x,a.y,a.z,markStart],j*4);
      settings.set([outside?coat.grain:coat.shelteredGrain??coat.grain,coat.roll,outside?coat.splash:0,outside?coat.runoff:0],j*4);
      rain.set([a.dot(u),first,count,sillHeight==null?(outside?marks.length/8-markStart:0):-1],j*4);
      if(sillHeight!=null)local[j*4+3]=sillHeight;
      if(a.distanceToSquared(b)<1e-8)continue;
      const id=range+':'+[key(a),key(b)].sort().join('/');
      if(!edges.has(id))edges.set(id,[]);
      edges.get(id).push({i,k,p,a,b,n,centre});
    }
  }
  // Unambiguous convex pairs only. Leave boundaries, concave corners and
  // coincident cap faces alone. A 1 m sentinel puts them beyond any roll.
  for(const row of edges.values()){
    if(row.length!==2)continue;
    const [a,b]=row;
    if(Math.abs(a.n.dot(b.n))>.91)continue;
    if(a.n.dot(b.centre.clone().sub(a.a))>=-.0001||b.n.dot(a.centre.clone().sub(b.a))>=-.0001)continue;
    for(const {i,k,p,a,b,n} of row){
      const across=n.clone().cross(b.clone().sub(a)).normalize();
      for(let j=0;j<4;j++)turns[(i+j)*4+k]=Math.abs(across.dot(p[j].clone().sub(a)));
    }
  }
  geometry.setAttribute('turnDistance',new BufferAttribute(turns,4));
  geometry.setAttribute('coatSettings',new BufferAttribute(settings,4));
  geometry.setAttribute('coatPosition',new BufferAttribute(local,4));
  geometry.setAttribute('sillRange',new BufferAttribute(rain,4));
  uv.needsUpdate=true;
  return {sills:new Float32Array(records),marks:new Float32Array(marks)};
}

export function mineralWall(mesh,handApplied=false,wornLime=false){
  const m=mesh.material,{sills,marks}=mineralGeometry(mesh.geometry);
  const prior=m.onBeforeCompile,program=m.customProgramCacheKey();
  m.userData.continuousMineral=true;
  m.customProgramCacheKey=()=>program+'-mineral-4-'+wornLime+'-'+handApplied+'-'+sills.length+'-'+marks.length;
  m.onBeforeCompile=function(shader,renderer){
    prior.call(this,shader,renderer);
    const vars='varying vec3 mineralAt; varying float markStart; varying vec4 turn,coat,sillAt;\n';
    shader.vertexShader=vars+'attribute vec4 turnDistance,coatSettings,coatPosition,sillRange;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        mineralAt=coatPosition.xyz; markStart=coatPosition.w; turn=turnDistance; coat=coatSettings; sillAt=sillRange;`);
    if(marks.length)shader.uniforms.mineralMarks={value:marks};
    if(sills.length)shader.uniforms.sillEnds={value:sills};
    shader.fragmentShader=vars+`
      ${sills.length?'uniform vec3 sillEnds['+sills.length/3+'];':''}
      ${marks.length?'uniform vec4 mineralMarks['+marks.length/4+'];':''}
      ${finishField}
      float sillTrace(vec3 ends,vec2 p,float waviness,float pixel){
        float fall=ends.z-p.y;
        vec2 d=abs(p.x-ends.xy+.035*waviness);
        float width=.038+.085*clamp(fall,0.,1.);
        ${wornLime?`
        // Each corner sheds a different share of the rain. Quantize the
        // source before hashing so interpolation cannot flicker in motion.
        float endX=d.x<d.y?ends.x:ends.y;
        vec2 source=floor(vec2(endX,ends.z)*100.+.5);
        float flow=mineralHash(source+floor(1000.*coat.x+.5));
        float strength=smoothstep(.12,.81,flow);
        float reach=mix(.16,1.12,flow);
        `:'float strength=1.,reach=1.25;'}
        return strength*(1.-smoothstep(.015,width,min(d.x,d.y)))*(1.-smoothstep(.0,reach,fall))*
          step(0.,fall)*(1.-smoothstep(.05,.24,pixel));
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 a=vec2(mineralAt.x+.38*mineralAt.z,mineralAt.y);
      vec2 b=vec2(mineralAt.z-.38*mineralAt.x,mineralAt.y);
      ${wornLime?`
      // The horizontal wall coordinate stays metric even on an oblique
      // elevation. Its seed is constant across door and window cuts.
      vec2 limeUV=vec2(sillAt.x,mineralAt.y)+vec2(19.3,-7.4)*coat.x;
      a=limeUV;
      b=mat2(.8,-.6,.6,.8)*limeUV;
      `:''}
      float pixel=length(fwidth(mineralAt));
      float plaster=.60*coverage(a*.85)+.46*coverage(b*1.57)+.41*coverage(a*3.6+b*.17);
      float drag=(coverage((a+b*.28)*vec2(3.1,7.5))+.64*coverage(b*vec2(13.8,7.2)))*(1.-smoothstep(.025,.11,pixel));
      float fine=coverage((a-b*.41)*52.)*(1.-smoothstep(.004,.023,pixel));
      ${handApplied?`
      // Slow trowel passes and a broken edge to the second coat. Use the
      // building frame and filter the grain independently of the brush map.
      vec2 sweep=vec2(a.x+.64*b.x,a.y)+.14*vec2(plaster,drag);
      vec2 turnUV=mat2(.82,.57,-.57,.82)*sweep;
      float broken=coverage(turnUV*4.2)+.52*coverage(sweep*11.6)+.34*fine;
      float patchiness=smoothstep(.035,.19,broken-.22*plaster)*(1.-smoothstep(.036,.11,pixel));
      diffuseColor.rgb*=1.+coat.x*(vec3(.099,.092,.081)*plaster+
        .052*drag+.055*fine+.059*broken+.054*(patchiness-.36));
      `:'diffuseColor.rgb*=1.+coat.x*(vec3(.131,.116,.095)*plaster+.088*drag+.071*fine);'}
      float deposit=0.;
      if(gl_FrontFacing&&(coat.z>0.||coat.w>0.||sillAt.w>.5)){
        vec2 p=vec2(sillAt.x,mineralAt.y);
        float waviness=coverage(p*5.8)+.48*coverage(p*28.)+.45*fine;
        float base=1.-smoothstep(.015,.46,p.y+.19*waviness+.1*coverage(p*1.75));
        deposit=coat.z*base*clamp(.67+.49*waviness+coverage(p*1.6),.05,1.);
        if(sillAt.w<-.5){
          deposit=max(deposit,coat.w*sillTrace(vec3(sillAt.yz,markStart),p,waviness,pixel));
        }${sills.length?`else{
          int start=int(sillAt.y+.5),count=int(sillAt.z+.5);
          for(int j=0;j<count;j++){
            deposit=max(deposit,coat.w*sillTrace(sillEnds[start+j],p,waviness,pixel));
          }
        }`:''}
        ${marks.length?`
        for(int j=0;j<int(sillAt.w+.5);j++){
          int k=2*(int(markStart+.5)+j);
          vec4 mark=mineralMarks[k];
          vec3 offset=(mineralAt-mark.xyz)*mineralMarks[k+1].xyz;
          float trace=coverage(p*vec2(11.,2.7))+.48*waviness+.33*coverage(p*vec2(2.4,.74));
          float fade=1.-smoothstep(.05,1.,length(offset)+.35*trace);
          deposit=max(deposit,mark.w*fade*clamp(.73+1.46*trace,.08,1.));
        }`:''}
        ${wornLime&&handApplied?`
        // Where damp reaches the surface, thin lime exposes the warmer
        // undercoat. Break the drying front across, never along, wall cuts.
        float tide=coverage(limeUV*vec2(1.35,3.2))+.55*plaster;
        float rise=1.-smoothstep(.04,.71,p.y+.53*tide+.12*broken);
        float damp=coat.z*rise*clamp(.76-1.12*tide,.06,1.);
        float loss=smoothstep(.17,.4,max(damp,deposit)+.17*broken+.1*fine);
        diffuseColor.rgb*=1.-vec3(.18,.24,.32)*loss;
        deposit=max(deposit,damp);
        `:''}
        diffuseColor.rgb*=1.-vec3(.48,.51,.55)*deposit;
      }
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+coat.x*(.055*plaster+.045*drag)+.04*deposit,.45,.99);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 axis=cross(dx,dy);
      vec3 face=axis/max(1.e-10,length(axis));
      float d=min(min(turn.x,turn.y),min(turn.z,turn.w));
      float fw=max(.00003,fwidth(d));
      float radius=coat.y;
      float bevel=(1.-smoothstep(.0,radius+fw*.45,d))*min(1.,radius/fw);
      vec3 grad=cross(dy,face)*dFdx(d)+cross(face,dx)*dFdy(d);
      normal=normalize(normal-.59*bevel*grad/max(1.e-10,length(grad)));
    `);
  };
  m.needsUpdate=true;
}
