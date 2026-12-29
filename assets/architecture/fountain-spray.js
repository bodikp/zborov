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
