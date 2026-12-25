import * as T from 'three';

// World-space visibility volume. The coarser mip levels approximate progressively
// wider cones. All three axes fit the minimum WebGL 2 3D texture limit.
const X=256,Y=64,Z=256;
const origin=[-20,-1,-40], size=[40,10,80], cell=size.map((v,i)=>v/[X,Y,Z][i]);
export function occupancy(root){
  const bytes=new Uint8Array(X*Y*Z),matrix=new T.Matrix4(),inverse=new T.Matrix4();
  const pos=new T.Vector3(),scale=new T.Vector3(),quat=new T.Quaternion();
  function stamp(mesh,amount,rounded){
    for(let n=0;n<mesh.count;n++){
      mesh.getMatrixAt(n,matrix);
      matrix.decompose(pos,quat,scale);
      if(Math.max(scale.x,scale.z)<.045||Math.max(scale.y,scale.z)<.055)continue;
      const e=matrix.elements,p=pos.toArray();
      const low=[],high=[];
      for(let k=0;k<3;k++){
        const radius=(Math.abs(e[k])+Math.abs(e[k+4])+Math.abs(e[k+8]))*.5;
        low[k]=Math.max(0,Math.floor((p[k]-radius-origin[k])/cell[k]));
        high[k]=Math.min([X,Y,Z][k]-1,Math.floor((p[k]+radius-origin[k])/cell[k]));
      }
      if(low.some((v,k)=>v>high[k]))continue;
      const f=inverse.copy(matrix).invert().elements;
      const sx=.5+.041/scale.x,sy=.5+.041/scale.y,sz=.5+.071/scale.z;
      for(let k=low[2];k<=high[2];k++){
        const z=origin[2]+(k+.5)*cell[2];
        for(let j=low[1];j<=high[1];j++){
          const y=origin[1]+(j+.5)*cell[1];
          const a=y*f[4]+z*f[8]+f[12],b=y*f[5]+z*f[9]+f[13],c=y*f[6]+z*f[10]+f[14];
          for(let i=low[0];i<=high[0];i++){
            const x=origin[0]+(i+.5)*cell[0];
            const u=x*f[0]+a,v=x*f[1]+b,w=x*f[2]+c;
            if(rounded?u*u+v*v+w*w>.25:Math.abs(u)>sx||Math.abs(v)>sy||Math.abs(w)>sz)continue;
            const index=(k*Y+j)*X+i;
            bytes[index]=Math.max(bytes[index],amount);
          }
        }
      }
    }
  }
  for(const mesh of root.children){
    if(!mesh.isInstancedMesh||!mesh.name.startsWith('Frontage · '))continue;
    const kind=mesh.name.split(' · ')[1];
    if(['shrub','spray','rock'].includes(kind))stamp(mesh,kind==='rock'?218:151,true);
    else if(['wall','solid','stone','tiles','wood','iron'].includes(kind))stamp(mesh,kind==='iron'?145:255,false);
  }
  const texture=new T.Data3DTexture(bytes,X,Y,Z);
  texture.format=T.RedFormat;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.magFilter=T.LinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;
  return texture;
}

const library=`
uniform highp sampler3D streetVolume;
uniform float amount;
varying vec3 vStreet;
float blocked(vec3 p,float lod) {
  vec3 uv=(p+vec3(20.,1.,40.))/vec3(40.,10.,80.);
  vec3 d=min(uv,1.-uv);
  float fade=smoothstep(0.,.035,min(min(d.x,d.z),d.y));
  return textureLod(streetVolume,uv,lod).r*fade;
}
float ambientVisibility(vec3 n){
  vec3 p=vStreet;
  float ao= .78*blocked(p+n*.289,.6)+1.12*blocked(p+n*.51,1.9)
     +1.37*blocked(p+n*1.02,3.1)+1.67*blocked(p+n*2.,4.15);
  // Above-ground bounce falls off under low sills and plinths.
  float foot=1.-smoothstep(.03,.6,p.y);
  return max(.21,exp(-ao)*mix(1.,.72,foot*(1.-abs(n.y))));
}
`;
const glass=`
  vec3 eye=normalize(vStreet-cameraPosition);
  vec3 ray=reflect(eye,Ns);
  float facade=0.;
  for(int i=0;i<10;i++){
    float t=1.7+float(i)*1.58;
    facade=max(facade,blocked(vStreet+t*ray,1.6+.21*float(i)));
  }
  vec3 outdoor=mix(vec3(.115,.123,.084),vec3(.61,.744,.81),smoothstep(-.22,.11,ray.y));
  outdoor=mix(outdoor,vec3(.109,.122,.097),smoothstep(.09,.57,facade));
  float fresnel=.12+.49*pow(1.-max(0.,dot(-eye,Ns)),3.);
  vec2 pane=vPane.xy;
  float curtain=smoothstep(.22,.49,abs(pane.x-.5)+.069*sin(pane.y*5.7));
  float folds=.72+.25*sin(72.*pane.x+2.*sin(pane.y*3.4));
  float drape=mix(curtain,1.,smoothstep(.77,.92,pane.y));
  vec3 interior=diffuseColor.rgb*mix(.39,1.43*folds,drape);
  outgoingLight=mix(interior*visibility,outdoor,fresnel);
`;
const weather=`
  float wn(vec2 p){
    vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float mottling(vec2 p){
    vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
    return mix(mix(wn(a),wn(a+vec2(1.,0.)),b.x),mix(wn(a+vec2(0.,1.)),wn(a+1.),b.x),b.y)-.5;
  }
`;
const asphalt=`
  vec2 m=vPane*1.2;
  float edgeDistance=halfWidth-abs(m.x);
  float large=mottling(m*.58)+.43*mottling(m*1.74);
  float grit=mottling(m*12.)+.64*mottling(m*34.);
  float deposit=(1.-smoothstep(.0,.23+large*.15,edgeDistance+grit*.098));
  float repairDistance=abs(m.x-.36)-.47+.046*grit+.053*large;
  repairDistance=max(repairDistance,abs(m.y+3.7)-1.45+.05*large+.051*grit);
  float tar=(1.-smoothstep(.001,.023,repairDistance))*(1.-smoothstep(2.5,3.25,halfWidth));
  float joint=(1.-smoothstep(.004,.023,abs(repairDistance)))*(1.-smoothstep(2.5,3.25,halfWidth));
  float mottled=1.+large*.26+.12*grit+.095*mottling(m*4.);
  outgoingLight*=mottled*(1.-.31*tar-.32*joint);
  outgoingLight=mix(outgoingLight,vec3(.134,.111,.074)*(.96+grit),deposit*.57);
`;
export function streetLight(root,halfWidth){
  const volume=occupancy(root);
  volume.userData.amount={value:1};
  for(const mesh of root.children){
    if(!mesh.isMesh||!mesh.material.isMeshStandardMaterial)continue;
    const m=mesh.material;
    const road=mesh.name==='Street · road',paving=['Street · concrete','Street · pavers','Street · slab','Street · kerb'].includes(mesh.name);
    const foliage=['Frontage · shrub','Frontage · spray','Frontage · leaves'].includes(mesh.name);
    const pane=mesh.name==='Frontage · glass';
    const wall=mesh.name==='Frontage · wall'||mesh.name==='Frontage · gable';
    const previous=m.onBeforeCompile;
    m.onBeforeCompile=(shader,renderer)=>{
      previous.call(m,shader,renderer);
      shader.uniforms.amount=volume.userData.amount;
      shader.uniforms.halfWidth={value:halfWidth};
      shader.uniforms.streetVolume={value:volume};
      shader.vertexShader='varying vec3 vStreet; varying vec2 vPane;\n'+shader.vertexShader
        .replace('#include <project_vertex>',`
          #include <project_vertex>
          vStreet=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;
          vStreet+=cameraPosition;
          vPane=uv;`);
      shader.fragmentShader=library+weather+'uniform float halfWidth;\nvarying vec2 vPane;\n'+shader.fragmentShader
        .replace('#include <opaque_fragment>',`
          vec3 Ns=inverseTransformDirection(normal,viewMatrix);
          float visibility=mix(1.,ambientVisibility(Ns),amount);
          ${foliage?'visibility=mix(1.,visibility,.23);':''}
          outgoingLight*=mix(visibility,sqrt(visibility),.16);
          ${wall?`
            float damp=1.-smoothstep(.18,.94,vStreet.y+.064*sin(5.*vStreet.x+7.*vStreet.z));
            outgoingLight*=1.-.29*damp;
          `:''}
          ${road?asphalt:''}
          ${paving?`
            vec2 p=vStreet.xz;
            float dark=mottling(.8*p)+.45*mottling(p*4.1)+.37*mottling(19.*p);
            outgoingLight*=.93+.27*dark;
          `:''}
          ${pane?glass:''}
          #include <opaque_fragment>`);
    };
    m.customProgramCacheKey=()=>'street-ambient-v1-'+(foliage?'leaf':pane?'pane':road?'road':paving?'paving':wall?'wall':'base');
  }
  return volume;
}
