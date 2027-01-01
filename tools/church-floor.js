// WebGL secondary light for the nave. The polished centre aisle has one
// reflected view per pose. A top-down occupancy texture places broad contact
// under actual furniture even when the seat or foot is outside the frame.
import * as T from 'three';

export function floorLight(scene,camera,objects,job,uniforms){
  const parish=job.site==='zborov',cathedral=job.site==='kosice';
  const level=parish?.09:cathedral?.055:.24;
  const centre=new T.Vector2(job.origin[0],job.origin[2]);
  const span=parish?36:cathedral?72:56;
  Object.assign(uniforms,{
    floorCentre:{value:centre},span:{value:span},level:{value:level},
    mirror:{value:null},contact:{value:null},reflection:{value:new T.Matrix4()},
    indoors:{value:false},polish:{value:parish?0:cathedral?.32:.33}
  });

  function occupancy(){
    const size=1024,s=size/span;
    const pixels=new Uint8Array(size*size*4);
    const offsetX=size/2-centre.x*s,offsetZ=size/2-centre.y*s;
    const floorZ=parish?-.1:0;
    for(const mesh of objects){
      if(!mesh.visible||mesh.material.transparent||mesh.userData.role==='grade')continue;
      if(/ · (honed|runner|riser|marble|diagonalFlags|limestoneFlags)$/.test(mesh.name))continue;
      const {attributes:{position:p},index}=mesh.geometry;
      for(let i=0;i<index.count;i+=3){
        const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
        const y0=p.getY(a),y1=p.getY(b),y2=p.getY(c);
        const bottom=Math.min(y0,y1,y2),top=Math.max(y0,y1,y2);
        if(bottom>1.7||top<level+.04+floorZ)continue;
        const ax=offsetX+p.getX(a)*s,az=offsetZ+p.getZ(a)*s;
        const bx=offsetX+p.getX(b)*s,bz=offsetZ+p.getZ(b)*s;
        const cx=offsetX+p.getX(c)*s,cz=offsetZ+p.getZ(c)*s;
        const u=bx-ax,v=bz-az,w=cx-ax,t=cz-az;
        const det=u*t-v*w;
        if(Math.abs(det)<.0001)continue;
        const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(size-1,Math.ceil(Math.max(ax,bx,cx)));
        const z0=Math.max(0,Math.floor(Math.min(az,bz,cz))),z1=Math.min(size-1,Math.ceil(Math.max(az,bz,cz)));
        for(let iz=z0;iz<=z1;iz++)for(let ix=x0;ix<=x1;ix++){
          const x=ix+.5-ax,z=iz+.5-az;
          const l=(x*t-z*w)/det,r=(z*u-x*v)/det;
          if(l<0||r<0||l+r>1)continue;
          const y=y0+l*(y1-y0)+r*(y2-y0);
          const j=(iz*size+ix)*4;
          if(y>level+.021)pixels[j]=Math.max(pixels[j],255/(1+(y-level)*1.6));
          if(y>.681&&y<1.22)pixels[j+1]=Math.max(pixels[j+1],255/(1+(y-.66)*1.6));
        }
      }
    }
    const map=new T.DataTexture(pixels,size,size);
    map.generateMipmaps=true;map.magFilter=T.LinearFilter;
    map.minFilter=T.LinearMipmapLinearFilter;
    map.needsUpdate=true;
    return map;
  }

  const reflected=new T.PerspectiveCamera();
  const plane=new T.Plane(new T.Vector3(0,1,0),-level-.012);
  const buffer=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,generateMipmaps:true,
    minFilter:T.LinearMipmapLinearFilter});
  // Reflect the room in the closed glazed leaves, using the actual depth
  // after the site's survey transform. Both leaves share a single plane.
  const glass=objects.filter(m=>m.userData.role==='innerShut'&&m.name.endsWith(' · glass'));
  const pane=new T.Box3();
  for(const obj of glass){
    pane.expandByObject(obj);
    obj.material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,{room:uniforms.mirror,fromRoom:uniforms.reflection});
      shader.vertexShader='varying vec4 reflectedAt; uniform mat4 fromRoom;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n reflectedAt=fromRoom*modelMatrix*vec4(transformed,1.);');
      shader.fragmentShader='varying vec4 reflectedAt; uniform sampler2D room;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`vec2 st=reflectedAt.xy/reflectedAt.w*.5+.5;
          vec3 glint=textureLod(room,st,.17).rgb;
          outgoingLight=outgoingLight*.23+min(glint,vec3(2.))*.47;
          #include <opaque_fragment>`);
    };
  }
  const doorZ=pane.getCenter(new T.Vector3()).z;
  const glassPlane=new T.Plane(new T.Vector3(0,0,-1),doorZ-.018);
  return (renderer,inside,w,h)=>{
    uniforms.indoors.value=inside;
    if(!inside)return;
    uniforms.contact.value??=occupancy();
    const dir=camera.getWorldDirection(new T.Vector3());
    if(parish&&(!glass[0]?.visible||camera.position.z>=doorZ||dir.z<=0))return;
    const resolution=parish?1.3:.62;
    buffer.setSize(Math.ceil(w*resolution),Math.ceil(h*resolution));
    reflected.copy(camera);
    if(parish){
      reflected.position.z=2*doorZ-camera.position.z;
      dir.z*=-1;
      reflected.up.set(0,1,0);
      for(const m of glass)m.visible=false;
    }else{
      reflected.position.y=2*level-camera.position.y;
      dir.y*=-1;
      reflected.up.set(0,-1,0);
    }
    reflected.lookAt(dir.add(reflected.position));
    reflected.updateMatrixWorld(true);
    uniforms.reflection.value.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse);
    uniforms.mirror.value=buffer.texture;
    renderer.clippingPlanes=[parish?glassPlane:plane];
    renderer.setRenderTarget(buffer);
    renderer.render(scene,reflected);
    renderer.clippingPlanes=[];
    if(parish)for(const m of glass)m.visible=true;
  };
}
