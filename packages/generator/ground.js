import * as T from 'three';
import {grasses,patchNoise,random,tau} from '../../assets/ground/catalog.js';

const {min,max,floor,ceil,sin,cos,hypot}=Math;

// Reuse the grass palette and metre-scale cover fields from property studies.
// The terrain is split on a diagonal. Interpolate the actual rendered triangles
// rather than rooting a blade in a nearby sample of the original height map.
function closeGrass(scene,center,g,mask){
  const {left,top,w,h,step,height}=g;
  const tufts=[],colors=[],tint=new T.Color(),straw=new T.Color(0xb39e4d);
  function elevation(x,z){
    const x0=left+step*floor((x-left)/step),z0=top+step*floor((z-top)/step);
    const u=(x-x0)/step,v=(z-z0)/step;
    const a=height(x0+step,z0),b=height(x0,z0+step);
    return u+v<1?a*u+b*v+height(x0,z0)*(1-u-v):
      a*(1-v)+b*(1-u)+height(x0+step,z0+step)*(u+v-1);
  }
  const [cx,cz]=center;
  for(let i=floor(cx)-17;i<=floor(cx)+17;i++)for(let j=floor(cz)-17;j<=floor(cz)+17;j++){
    const distance=hypot(i+.5-cx,j+.5-cz);
    if(distance>17)continue;
    const rng=random(Math.imul(i,73856093)^Math.imul(j,19349663));
    for(let k=0;k<50;k++){
      const x=i+rng(),z=j+rng();
      const u=floor((x-left)*mask.width/(w*step)),v=floor((z-top)*mask.height/(h*step));
      if(u<0||v<0||u>=mask.width||v>=mask.height)continue;
      const pixel=4*(u+v*mask.width);
      const r=mask.data[pixel],green=mask.data[pixel+1],blue=mask.data[pixel+2];
      if(green-r<7||green-blue<27)continue;
      const patch=patchNoise(x,z,1.5,28);
      const species=grasses[patch>.69?2:patch>.43?1:0];
      const size=(.55+.45*rng())*min(.25,species.height)*(.44+patch)*min(1,(17-distance)/5);
      const y=elevation(x,z)-.012,angle=rng()*tau;
      tint.set(species.color).lerp(straw,rng()*.58);
      for(let b=0;b<5;b++){
        const a=angle+2.4*b,dx=cos(a),dz=sin(a),l=size*(1-.09*b);
        const half=.005+species.width;
        tufts.push(x-half*dz,y,z+half*dx,x+half*dz,y,z-half*dx,x+dx*l*.6,y+l,z+dz*l*.6);
        for(const f of [.43,.5,1.12])colors.push(tint.r*f,tint.g*f,tint.b*f);
      }
    }
  }
  if(!tufts.length)return;
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(tufts,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.computeVertexNormals();
  const blades=new T.Mesh(geom,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}));
  blades.receiveShadow=true;scene.add(blades);
}

// Paint all surfaces in one projection on the terrain. Every crossing shares
// the same triangles, including on steep side slopes.
export function ground(scene,plan,center,height,radius,overview){
  const g=plan.terrain,[x,z]=center;
  const step=overview?6:2;
  const left=max(g.x,floor((x-radius)/step)*step),top=max(g.z,floor((z-radius)/step)*step);
  const w=ceil((min(g.x+(g.w-1)*g.step,x+radius)-left)/step);
  const h=ceil((min(g.z+(g.h-1)*g.step,z+radius)-top)/step);
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  canvas.width=canvas.height=overview?2048:4096;
  ctx.scale(canvas.width/(w*step),canvas.height/(h*step));
  ctx.translate(-left,-top);
  ctx.fillStyle='#829156';ctx.fillRect(left,top,w*step,h*step);
  ctx.lineJoin=ctx.lineCap='round';
  function line({points,width,bridges},tone,margin=0){
    if(bridges?.length&&!overview){
      // Leave the stream bed visible under a separate raised deck.
      let s=0;
      for(let j=1;j<points.length;j++){
        const [x,z]=points[j-1],[u,v]=points[j];
        const l=hypot(u-x,v-z);
        if(l<.001)continue;
        const at=t=>[x+(u-x)*(t-s)/l,z+(v-z)*(t-s)/l];
        let cursor=s;
        for(const [start,end] of [...bridges].sort((a,b)=>a[0]-b[0])){
          if(end<=cursor||start>=s+l)continue;
          if(cursor<start)line({points:[at(cursor),at(start)],width},tone,margin);
          cursor=max(cursor,end);
        }
        if(cursor<s+l)line({points:[at(cursor),[u,v]],width},tone,margin);
        s+=l;
      }
      return;
    }
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
    ctx.strokeStyle=tone;ctx.lineWidth=width+margin;ctx.stroke();
  }
  for(const b of plan.buildings){
    if(hypot(x-b.center[0],z-b.center[1])>radius*1.5)continue;
    line({points:[...b.ring,b.ring[0]],width:1.45},'#978c67');
  }
  for(const w of plan.water){
    line(w,'#5a713d',4);line(w,'#887e5e',1);line(w,'#426c6b');
  }
  // Fill only closed stone squares, including the public apron between
  // peripheral streets and the street wall. Separate paving from asphalt.
  for(const points of plan.squares??[]){
    line({points,width:24},'#b8b2a3');ctx.fillStyle='#aca395';ctx.fill();
    line({points,width:9.7},'#989181');
  }
  for(const r of plan.roads)line(r,r.surface==='sett'?'#a59f92':'#a09774',1.28);
  for(const p of plan.paths){
    if(p.surface==='trail'){
      line(p,'#928864');line({...p,width:.52},'#a09672');continue;
    }
    if(p.surface==='tracks'){
      const [[x,z],[u,v]]=p.points;
      const d=hypot(u-x,v-z);
      for(const offset of [-.79,.79]){
        const points=p.points.map(([a,b])=>[a+(v-z)/d*offset,b-(u-x)/d*offset]);
        line({points,width:.68},'#9f946e');line({points,width:.51},'#b3aa91');
      }
      continue;
    }
    line(p,'#746c56',.18);line(p,p.width>2?'#a49e8d':'#bebaae');
    if(p.width>2)line({...p,width:.82},'#979478');
  }
  const foot=r=>['footway','path','steps','cycleway','pedestrian'].includes(r.kind);
  for(const r of [...plan.sidewalks,...plan.roads.filter(foot)]){
    line(r,'#736f60',.24);line(r,'#bcb7a8');
  }
  for(const p of plan.paths)if(p.width>2&&p.surface!=='tracks')line(p,'#9d998f');
  const roads=plan.roads.filter(r=>!foot(r));
  for(const r of roads)line(r,'#878274',.38);
  for(const r of roads)line(r,r.surface==='sett'?'#a69e91':r.kind==='track'?'#998c74':r.kind==='service'?'#76736b':'#60605e');
  ctx.lineCap='butt';
  for(const r of roads)if(r.kind==='primary'){
    line({...r,width:r.width-.42},'#c7c2b0');
    line({...r,width:r.width-.65},'#696967');
  }
  for(const r of roads)if(['primary','secondary'].includes(r.kind)){
    ctx.setLineDash([4,6]);line({...r,width:.14},'#ddd8c3');ctx.setLineDash([]);
  }
  // Ambient contact at walls, planting and tree bases.
  function shadow(x,z,r,alpha){
    const grad=ctx.createRadialGradient(x,z,.01,x,z,r);
    grad.addColorStop(0,'rgba(28,27,16,'+alpha+')');grad.addColorStop(1,'rgba(24,21,14,0)');
    ctx.fillStyle=grad;ctx.fillRect(x-r,z-r,2*r,2*r);
  }
  if(!overview){
    for(const b of plan.buildings)if(hypot(b.center[0]-x,b.center[1]-z)<radius){
      for(const width of [2.3,1.35,.62,.28])line({points:[...b.ring,b.ring[0]],width},'rgba(45,35,26,.135)');
    }
    for(const [u,v,h] of plan.shrubs??[])if(hypot(u-x,v-z)<radius)shadow(u,v,h*.86,.55);
    for(const [u,v,h] of plan.trees)if(hypot(u-x,v-z)<radius)shadow(u,v,h*.35,.62);
    for(const f of plan.fences)line({...f,width:.44},'rgba(39,33,24,.18)');
  }
  if(!overview){
    // Patchy low growth along fence bases. Keep this in
    // the terrain layer so it cannot float or obstruct walking.
    for(const f of plan.fences){
      const [a,b]=f.points;
      if(hypot(a[0]-x,a[1]-z)>radius)continue;
      const count=ceil(hypot(b[0]-a[0],b[1]-a[1])*3);
      for(let i=0;i<count;i++){
        const t=i/count,r=.12+.18*(.5+.5*cos(i*32+a[1]));
        ctx.fillStyle='rgba(68,79,34,.36)';ctx.beginPath();
        ctx.arc(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),r,0,Math.PI*2);ctx.fill();
      }
    }
  }
  const protectedWalls=new Set(plan.roads.flatMap(r=>r.cutouts??[]));
  for(const b of plan.buildings)if(protectedWalls.has(b.id)){
    const points=[...b.ring,b.ring[0]];
    line({points,width:.56},'#998f7c');
    ctx.fillStyle='#998f7c';ctx.fill();
  }
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  if(!overview)closeGrass(scene,center,{left,top,w,h,step,height},pixels);
  let seed=35;
  for(let i=0;i<pixels.data.length;i+=4){
    seed=Math.imul(seed,1664525)+1013904223|0;
    const k=seed/2147483648*9;
    for(let j=i;j<i+3;j++)pixels.data[j]+=k;
  }
  ctx.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
  const geom=new T.PlaneGeometry(w*step,h*step,w,h);
  geom.rotateX(-Math.PI/2);geom.translate(left+w*step/2,0,top+h*step/2);
  const pos=geom.attributes.position;
  const shade=new Float32Array(pos.count*3);
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getZ(i);
    pos.setY(i,height(u,v));
    const k=.77+.25*patchNoise(u,v,8,11)+.14*patchNoise(u,v,3,12);
    shade.set([k,k,k],3*i);
  }
  geom.setAttribute('color',new T.BufferAttribute(shade,3));geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({map,vertexColors:true,roughness:1}));
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.fieldOrigin={value:new T.Vector2(left,top+h*step)};
    shader.uniforms.fieldSize={value:new T.Vector2(w*step,h*step)};
    shader.fragmentShader='uniform vec2 fieldOrigin,fieldSize;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>', `
      #include <map_fragment>
      vec2 plane=vMapUv*fieldSize;
      // Anchor the grain across camera moves and changes of tile size.
      plane=fieldOrigin+vec2(plane.x,-plane.y);
      vec2 xy = plane*48.;
      // Staggered stone courses, in metres. Only the square paving and
      // warm flagstone tones receive joints, never lawns or asphalt.
      vec3 color=diffuseColor.rgb;
      float lawn=smoothstep(.012,.041,color.g-color.r)*smoothstep(.03,.10,color.g-color.b);
      vec2 coarse=plane*2.65;
      vec2 f=fract(coarse);
      f=f*f*(3.-2.*f);
      // Hash the four corners independently. Linear offsets in the
      // high-frequency grain form a visible lattice from above.
      vec2 baseCell=floor(coarse);
      vec4 ax=baseCell.x+vec4(0.,1.,0.,1.);
      vec4 az=baseCell.y+vec4(0.,0.,1.,1.);
      vec4 n=fract(ax*.1031+az*.11369);
      n=fract(n*(n+33.33)*(n+17.71));
      float growth=mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y)-.5;
      diffuseColor.rgb*=1.+growth*mix(.058,.29,lawn)*(1.-smoothstep(.46,1.2,length(fwidth(coarse))));
      float stone=smoothstep(.275,.33,color.r)*smoothstep(.03,.065,color.r-color.b)
        *(1.-smoothstep(.11,.17,color.r-color.b));
      vec2 cell=plane/vec2(.275,.185);
      cell.x+=mod(floor(cell.y),2.)*.5;
      vec2 joint=abs(fract(cell)-.5);
      float edge=smoothstep(.425,.5,max(joint.x,joint.y));
      float variation=fract(52.982*fract(dot(floor(cell),vec2(.06711,.005837))));
      diffuseColor.rgb*=1.+stone*(1.-smoothstep(.28,.9,length(fwidth(cell))))*(.28*(variation-.5)-.21*edge);

      float fine=fract(52.982*fract(dot(floor(xy),vec2(0.06711,0.005837))));
      float detail=1.-smoothstep(0.6,3.,length(fwidth(xy)));
      diffuseColor.rgb *= 1.+(fine-.5)*.5*detail;
    `);
  };
  mesh.name="terrain";mesh.receiveShadow=true;scene.add(mesh);
}

export function decks(t,roads,height){
  for(const road of roads)for(const [lo,hi] of road.bridges){
    const point=s=>{
      for(let i=1;i<road.points.length;i++){
        const [x,z]=road.points[i-1],[u,v]=road.points[i],d=hypot(u-x,v-z);
        if(d&&s<=d)return [x+(u-x)*s/d,z+(v-z)*s/d];
        s-=d;
      }
      return road.points.at(-1);
    };
    const a=point(lo),b=point(hi),l=hypot(b[0]-a[0],b[1]-a[1]);
    if(l<.5)continue;
    const y=height(...a)+.05,slope=(height(...b)+.05-y)/l;
    const deck=t.at(a[0],y,a[1],Math.atan2(a[1]-b[1],b[0]-a[0]));
    const w=road.width/2;
    deck.quad('slab',0x827e74,[0,0,-w],[0,0,w],[l,l*slope,w],[l,l*slope,-w]);
    for(const side of [-w,w]){
      deck.quad('slab',0xa59881,[0,-.45,side],[0,0,side],[l,l*slope,side],[l,l*slope-.45,side]);
      for(let j=0;j<=ceil(l/1.6);j++){
        const x=l*j/ceil(l/1.6);
        deck.box('enamel',0x595f59,x,slope*x+.52,side,.085,1.06,.085);
      }
      for(const h of [.44,1.04])deck.pipe('enamel',0x62675c,[0,h,side],[l,slope*l+h,side],.05);
    }
  }
}
