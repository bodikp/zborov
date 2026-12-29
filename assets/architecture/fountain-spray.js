import {Float32BufferAttribute,Frustum,Matrix4} from 'three';

// Each streak is a short exposure of a single drop. Its four vertices
// share the launch vector and phase, so the quad travels as a unit.
export function fountainSpray(batch,finish='spray'){
  const paths=[];
  function drop(start,end,height,phase,width,angle,colour){
    const [x,y,z]=start,dx=end[0]-x,dz=end[2]-z;
    const t=phase,dy=4*height*(1-2*t)-.18;
    const centre=[x+t*dx,y+4*height*t*(1-t)-.18*t,z+t*dz];
    const d=(i,j)=>[
      centre[0]+i*width*Math.cos(angle)+j*dx*.003,
      centre[1]+j*dy*.003,
      centre[2]+i*width*Math.sin(angle)+j*dz*.003
    ];
    for(let k=0;k<4;k++)paths.push(dx,height,dz,t);
    batch.quad(finish,colour,d(-1,0),d(0,1),d(1,0),d(0,-1));
  }
  function attach(group){
    const mesh=group.children.find(o=>o.name.endsWith(' · '+finish));
    if(!mesh)return;
    const {geometry,material}=mesh;
    if(geometry.attributes.position.count*4!==paths.length)throw Error('Incomplete jet paths');
    geometry.setAttribute('jetPath',new Float32BufferAttribute(paths,4));
    mesh.castShadow=false;
    material.roughness=.15;
    material.transparent=true;
    material.opacity=.69;
    material.depthWrite=false;
    const time={value:0};
    material.onBeforeCompile=shader=>{
      shader.uniforms.jetTime=time;
      shader.vertexShader='uniform float jetTime;\nattribute vec4 jetPath;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',`
        #include <begin_vertex>
        float h=jetPath.y;
        float t0=jetPath.w;
        float t=fract(t0+jetTime*sqrt(9.81/(8.*h)));
        transformed.xz+=jetPath.xz*(t-t0);
        transformed.y+=(4.*h*(1.-t-t0)-.18)*(t-t0);`);
    };
    // Only this compact mesh uses motion. No new shadow or environment
    // captures are needed. Keep distant or off-screen street views idle.
    const frustum=new Frustum(),matrix=new Matrix4();
    geometry.computeBoundingSphere();
    geometry.boundingSphere.radius+=.6;
    const animate=(camera,seconds)=>{
      if(!group.visible||camera.position.distanceToSquared(geometry.boundingSphere.center)>55**2)return false;
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      if(!frustum.intersectsObject(mesh))return false;
      time.value=seconds;
      return true;
    };
    const previous=group.userData.animate;
    group.userData.animate=previous?(camera,seconds)=>{
      const active=previous(camera,seconds);
      return animate(camera,seconds)||active;
    }:animate;
  }
  return {drop,attach};
}

// Keep the surveyed water levels and the raycast surface flat. The arcs
// and splash geometry share this batch but lie above the two planes.
export function poolRipples(group,levels){
  const mesh=group.children.find(o=>o.name.endsWith(' · glass'));
  const time={value:0},animate=group.userData.animate;
  group.userData.animate=(camera,seconds)=>{
    const active=animate(camera,seconds);
    if(active)time.value=seconds;
    return active;
  };
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.poolTime=time;
    shader.uniforms.poolLevels={value:levels};
    shader.vertexShader='varying vec3 poolPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n poolPoint=position;');
    shader.fragmentShader='varying vec3 poolPoint; uniform float poolTime; uniform vec2 poolLevels;\n'+
      shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec2 offset=abs(poolPoint.y-poolLevels);
      if(min(offset.x,offset.y)<.001){
        vec2 p=poolPoint.xz;
        float t=poolTime;
        vec2 swell=sin(p*vec2(3.2,5.1)+p.yx*1.7+t*vec2(.8,-1.3));
        vec2 waves=sin(p*vec2(25.,17.)+p.yx*13.+3.*swell+t*vec2(3.,-4.));
        vec2 chop=sin(p.yx*47.-p*19.+waves*2.+t*6.);
        vec2 slope=.045*swell+.097*waves+.078*chop;
        normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
        float glint=smoothstep(.11,.23,dot(slope,vec2(.62,.78)));
        diffuseColor.rgb*=.54+.19*swell.y+.13*waves.x;
        diffuseColor.rgb+=vec3(.33,.36,.37)*glint;
        roughnessFactor=.16;
      }`);
  };
}
