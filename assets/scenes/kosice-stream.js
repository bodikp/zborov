import {finishField} from '../materials/finish-field.js';
// Čermeľský potôčik. The two mapped runs progress south, with a few
// short doglegs at the bridge pairs. Cut the pavement at the water line
// so the pedestrian grid sees open water between the actual crossings.
import {ShapeUtils,Vector2,Vector3,Sphere,Box3,Frustum,Matrix4} from 'three';
import {elevation,wall} from '../architecture/stonework.js';

const half=.35;
function banks(line){
  const dx=line.slice(1).map(([x,z],i)=>Math.hypot(1,(x-line[i][0])/(z-line[i][1])));
  return line.map(([x,z],i)=>({x,z,k:((dx[i-1]??dx[0])+(dx[i]??dx.at(-1)))/2}));
}

export function granitePavement(b,level,channels){
  const edges=channels.map(banks);
  for(const [start,end] of [[-860,-109],[91,464]]){
    const cuts=new Set([end]);
    for(let z=start;z<end;z+=2)cuts.add(z);
    for(const line of edges)for(const {z} of line)if(z>start&&z<end)cuts.add(z);
    const sorted=[...cuts].sort((a,b)=>a-b);
    for(let i=1;i<sorted.length;i++){
      const z=sorted[i-1],Z=sorted[i];
      if((z>=133&&z<143)||(z>=159&&z<169))continue;
      const edge=(y,side)=>44+y*.35+side*115;
      const slab=(l,L,r,R)=>b.quad('graniteSetts',0xb6aba0,[l,level(z),z],[L,level(Z),Z],
        [R,level(Z),Z],[r,level(z),z]);
      const line=edges.find(row=>z>=row[0].z&&Z<=row.at(-1).z);
      if(!line){slab(edge(z,-1),edge(Z,-1),edge(z,1),edge(Z,1));continue}
      const j=line.findIndex(p=>p.z>=Z),a=line[j-1],c=line[j];
      const bank=(v,s)=>{
        const t=(v-a.z)/(c.z-a.z);
        return (a.x+s*half*a.k)*(1-t)+(c.x+s*half*c.k)*t;
      };
      slab(edge(z,-1),edge(Z,-1),bank(z,-1),bank(Z,-1));
      slab(bank(z,1),bank(Z,1),edge(z,1),edge(Z,1));
    }
  }
}

export function stream(b,level,{channels,bridges}){
  for(const line of channels){
    const row=banks(line);
    const decks=bridges.map(path=>path.map(p=>p[1])).map(z=>[Math.min(...z),Math.max(...z)]);
    for(let i=1;i<row.length;i++){
      const a=row[i-1],c=row[i],length=Math.hypot(a.x-c.x,a.z-c.z);
      const p=(t,u,h)=>{
        const z=a.z+(c.z-a.z)*t;
        return [(a.x+a.k*u)*(1-t)+(c.x+c.k*u)*t,level(z)+h,z];
      };
      const n=Math.max(1,Math.round(length/.37));
      for(let j=0;j<n;j++){
        const t=j/n,T=(j+1)/n,z=a.z+(c.z-a.z)*(j+.5)/n;
        const under=decks.some(([lo,hi])=>z>=lo&&z<=hi);
        // Submerge the vertical edges. Leave the top of each stone dry.
        for(const side of [-1,1]){
          const l=side*half,r=side*(half+.184);
          const k=t+.003/length,K=T-.003/length;
          const top=under?.047:.086+.009*Math.sin(91*j+37*i+2*side);
          const stone=[0x817b70,0x756e65,0x928b7f,0x7d7973,0x92877a][(j+7*i+side+1)%5];
          b.quad('bandStone',0x433f32,p(t,l,-.133),p(T,l,-.133),p(T,l,top-.012),p(t,l,top-.012));
          b.quad('bandStone',stone,p(k,l,top-.014),p(K,l,top-.014),p(K,l+.019*side,top),p(k,l+.019*side,top));
          b.quad('bandStone',stone,p(k,l+.019*side,top),p(K,l+.019*side,top),p(K,r,top),p(k,r,top));
          b.quad('bandStone',stone,p(k,r,top),p(K,r,top),p(K,r,-.012),p(k,r,-.012),.72);
          b.quad('bandStone',0x514f46,p(t,l,top-.015),p(T,l,top-.015),p(T,r,top-.015),p(t,r,top-.015));
        }
        const shade=under?.38:1;
        b.quad('glass',0x645f42,p(t,-half,-.072),p(T,-half,-.072),p(T,half,-.072),p(t,half,-.072),shade);
      }
    }
    for(const end of [row[0],row.at(-1)]){
      const f=elevation(b,wall(end.x,end.z));
      f.box('bandStone',0x81776a,0,level(end.z)-.029,0,1.085,.229,.18);
    }
  }
  for(const deck of bridges){
    const p=deck.map(([x,z])=>[x,level(z)+.102,z]);
    for(const [a,c,d] of ShapeUtils.triangulateShape(deck.map(q=>new Vector2(...q)),[]))
      b.quad('paving',0xbcb4a8,p[a],p[d],p[c],p[c]);
    for(let j=0;j<p.length;j++){
      const a=p[j],c=p[(j+1)%p.length],low=([x,y,z])=>[x,y-.128,z];
      b.quad('bandStone',0x696258,a,c,low(c),low(a));
    }
  }
}

export function flowingWater(group,garden){
  const mesh=group.children.find(m=>m.name.endsWith(' · glass'));
  const time={value:0},m=mesh.material;
  mesh.castShadow=false;
  m.roughness=.164;
  m.envMapIntensity=1.25;
  m.onBeforeCompile=shader=>{
    shader.uniforms.streamTime=time;
    shader.vertexShader='varying vec3 streamPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n streamPoint=position;');
    shader.fragmentShader=finishField+'varying vec3 streamPoint; uniform float streamTime;\n'+
      shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 p=streamPoint.xz;
      float u=p.x-(p.y<0. ? .323 : .372)*p.y;
      float v=p.y-.43*streamTime;
      vec2 flow=vec2(u,v);
      vec2 bend=vec2(coverage(flow*vec2(4.,9.)),coverage(flow*vec2(9.,6.)));
      vec2 small=flow*vec2(22.,43.)+2.*bend;
      vec2 ripple=bend*.31+.138*vec2(coverage(small),coverage(small.yx));
      normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x,0.,ripple.y));
      float caustic=1.-smoothstep(.01,.105,abs(coverage(flow*8.+bend)));
      vec2 bed=p*9.+ripple;
      diffuseColor.rgb*=.66+.47*coverage(bed)+.29*coverage(bed*3.5)+.32*caustic;
      diffuseColor.rgb+=vec3(.14,.18,.21)*smoothstep(.13,.245,ripple.x+ripple.y);
      `);
  };
  // The full channel spans several city blocks. Bound short sections
  // separately so looking away lets an idle visitor stop rendering.
  const animate=garden.userData.animate,sections=[];
  const points=mesh.geometry.attributes.position;
  const bounds=new Box3(),v=new Vector3();
  for(let i=0;i<points.count;i+=4){
    v.fromBufferAttribute(points,i);
    if(!bounds.isEmpty()&&(bounds.distanceToPoint(v)>1||bounds.max.z-bounds.min.z>5)){
      sections.push(bounds.getBoundingSphere(new Sphere()));
      bounds.makeEmpty();
    }
    for(let j=i;j<i+4;j++)bounds.expandByPoint(v.fromBufferAttribute(points,j));
  }
  if(!bounds.isEmpty())sections.push(bounds.getBoundingSphere(new Sphere()));
  const frustum=new Frustum(),matrix=new Matrix4();
  garden.userData.animate=(camera,seconds)=>{
    const fountains=animate(camera,seconds);
    if(!group.visible)return fountains;
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    for(const sphere of sections){
      if(camera.position.distanceToSquared(sphere.center)<34**2&&frustum.intersectsSphere(sphere)){
        time.value=seconds;
        return true;
      }
    }
    return fountains;
  };
}
