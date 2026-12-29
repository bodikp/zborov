// Low resolution orthographic reflections for long streets. Project the
// opaque elevations once. Each reflected ray then finds the opposite row
// at its own height and station, even far from a cubemap capture point.
import {DataTexture,RedFormat,LinearFilter,LinearMipmapLinearFilter} from 'three';

const width=4096,rows=128,scale=4,ground=-5;
export function streetElevations(groups,{offset,slope,start,length}){
  const data=new Uint8Array(width*rows*2*4);
  const depth=new Float32Array(width*rows*2).fill(Infinity);
  const along=width/length;
  for(const group of groups)for(const mesh of group.children){
    if(mesh.material.transparent)continue;
    const {position:p,color}=mesh.geometry.attributes;
    const indices=mesh.geometry.index.array;
    if(!color)continue;
    for(let n=0;n<indices.length;n+=3){
      const a=indices[n],b=indices[n+1],c=indices[n+2];
      const u=(p.getZ(a)-start)*along,v=(p.getY(a)-ground)*scale;
      const du=(p.getZ(b)-p.getZ(a))*along,dv=(p.getY(b)-p.getY(a))*scale;
      const eu=(p.getZ(c)-p.getZ(a))*along,ev=(p.getY(c)-p.getY(a))*scale;
      const det=du*ev-eu*dv;
      if(Math.abs(det)<.06)continue;
      const left=Math.max(0,Math.ceil(u+Math.min(0,du,eu)-.5));
      const right=Math.min(width-1,Math.floor(u+Math.max(0,du,eu)-.5));
      const low=Math.max(0,Math.ceil(v+Math.min(0,dv,ev)-.5));
      const high=Math.min(rows-2,Math.floor(v+Math.max(0,dv,ev)-.5));
      if(left>right||low>high)continue;
      const dx=p.getX(b)-p.getX(a),ex=p.getX(c)-p.getX(a);
      for(let x=left;x<=right;x++){
        const centre=offset+slope*(start+(x+.5)/along);
        for(let y=low;y<=high;y++){
          const s=((x+.5-u)*ev-(y+.5-v)*eu)/det;
          const t=((y+.5-v)*du-(x+.5-u)*dv)/det;
          if(s<0||t<0||s+t>1)continue;
          const across=p.getX(a)+dx*s+ex*t-centre,d=Math.abs(across);
          const i=x+width*(y+(across>0?rows:0));
          if(d<2||d>70||d>=depth[i])continue;
          depth[i]=d;
          const gain=255*(.62+.38*Math.min(1,y/45));
          data[4*i]=gain*color.getX(a);
          data[4*i+1]=gain*color.getY(a);
          data[4*i+2]=gain*color.getZ(a);
          data[4*i+3]=255;
        }
      }
    }
  }
  // Each column's last texel stores its wall offset. Use the median at
  // several heights to reject railings, awnings and gaps between floors.
  for(let side=0;side<2;side++)for(let x=0;x<width;x++){
    const base=x+side*rows*width;
    const samples=[];
    for(let y=28;y<62;y+=5)if(isFinite(depth[base+y*width]))samples.push(depth[base+y*width]);
    samples.sort((a,b)=>a-b);
    const d=samples[samples.length>>1]??0;
    data[4*(base+(rows-1)*width)]=Math.round(d*3);
  }
  const map=new DataTexture(data,width,rows*2);
  map.generateMipmaps=true;
  map.minFilter=LinearMipmapLinearFilter;
  map.magFilter=LinearFilter;
  map.needsUpdate=true;
  return map;
}

// Seven depth slices of leaf coverage between the rows. Reuse the
// rotated tree specimens, including gaps in the crowns, at street scale.
function leafCover(park,{offset,slope,start,length}){
  const data=new Uint8Array(width*64*7);
  park?.updateWorldMatrix(true,true);
  for(const tree of park?.children??[]){
    const leaves=tree.getObjectByName('Leaves');
    if(!leaves)continue;
    const {x,z}=tree.position;
    const slice=3+Math.round((x-offset-slope*z)/8);
    if(slice<0||slice>6)continue;
    const m=leaves.matrixWorld.elements,p=leaves.geometry.attributes.position.array;
    for(let i=0;i<p.length;i+=51){
      const u=m[2]*p[i]+m[6]*p[i+1]+m[10]*p[i+2]+m[14];
      const v=m[1]*p[i]+m[5]*p[i+1]+m[9]*p[i+2]+m[13];
      const a=Math.floor(width*(u-start)/length),b=Math.floor((v-ground)*3);
      if(a<0||a>=width||b<0||b>=64)continue;
      const j=a+width*(slice*64+b);
      data[j]=Math.min(255,data[j]+39);
    }
  }
  const cover=new DataTexture(data,width,64*7,RedFormat);
  cover.minFilter=cover.magFilter=LinearFilter;
  cover.needsUpdate=true;
  return cover;
}

export function streetGlass(groups,axis,park){
  const map=streetElevations(groups,axis);
  const cover=leafCover(park,axis);
  map.addEventListener('dispose',()=>cover.dispose());
  for(const group of groups)for(const {name,material:m} of group.children){
    const clear=m.userData.windowPane;
    if(!clear&&!name.endsWith(' · glass'))continue;
    const prior=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-street-elevation-'+(clear?'clear':'backed');
    m.onBeforeCompile=function(shader,renderer){
      prior.call(this,shader,renderer);
      shader.uniforms.streetRows={value:map};
      shader.uniforms.streetTrees={value:cover};
      shader.uniforms.streetAxis={value:[axis.offset,axis.slope,axis.start,axis.length]};
      shader.uniforms.streetCube={value:this.envMap?1:0};
      shader.fragmentShader=`
      uniform sampler2D streetRows,streetTrees;
      uniform vec4 streetAxis;
      uniform float streetCube;
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 streetEye=transpose(mat3(viewMatrix))*vViewPosition;
        vec3 panePoint=cameraPosition-streetEye;
        vec3 rayDir=transpose(mat3(viewMatrix))*reflect(-normalize(vViewPosition),normal);
        // Shallow waviness in the glass breaks the perfectly straight
        // reflection of long cornices. Keep it fixed to the pane in metres.
        vec2 paneUV=vec2(panePoint.z+.37*panePoint.x,panePoint.y);
        rayDir.y+=.006*sin(3.8*paneUV.x+.73*paneUV.y)+.004*sin(5.3*paneUV.y);
        rayDir.z+=.005*sin(4.67*paneUV.x-.56*paneUV.y);
        float crossRate=rayDir.x-streetAxis.y*rayDir.z;
        float across=panePoint.x-streetAxis.x-streetAxis.y*panePoint.z;
        float side=sign(crossRate);
        float row=.5*step(0.,side);
        float reach=abs(crossRate);
        float toWall=-side*across;
        float wallRange=clamp(toWall,12.,40.);
        float along=0.,height=0.;
        for(int j=0;j<3;j++){
          float dist=(toWall+wallRange)/max(.18,reach);
          along=(panePoint.z+dist*rayDir.z-streetAxis.z)/streetAxis.w;
          height=(panePoint.y+dist*rayDir.y-(${ground.toFixed(1)}))*${scale.toFixed(1)};
          if(j<2){
            float measured=textureLod(streetRows,vec2(along,row+127.5/256.),0.).r*85.;
            if(measured>2.)wallRange=measured;
          }
        }
        vec4 street=textureLod(streetRows,vec2(along,row+clamp(height,1.,125.)/256.),.48);
        float valid=smoothstep(.25,.56,reach)*smoothstep(1.,5.,toWall)*
          step(0.,along)*step(along,1.)*smoothstep(0.,4.,height)*(1.-smoothstep(118.,125.,height));
        float leaves=0.;
        for(int i=0;i<7;i++){
          float span=toWall+side*float(i-3)*8.;
          if(span<1.||span>toWall+wallRange)continue;
          vec3 hit=panePoint+rayDir*(span/max(.18,reach));
          float h=(hit.y-(${ground.toFixed(1)}))*3.;
          float u=(hit.z-streetAxis.z)/streetAxis.w;
          if(h>1.&&h<63.&&u>0.&&u<1.)
            leaves=max(leaves,textureLod(streetTrees,vec2(u,(float(i)+h/64.)/7.),0.).r);
        }
        ${clear?'':`
          float grazing=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),5.);
          float reflectance=mix(.043,1.,grazing);
        `}
        // Only replace the indirect specular component. Keep the direct
        // sun glint and the transmitted shop display in the original pass.
        float skyGain=mix(6.2,1.55,streetCube);
        vec3 reflectedSky=reflectedLight.indirectSpecular*mix(1.,skyGain,smoothstep(-.08,.26,rayDir.y));
        float rowWeight=valid*mix(.95,.32,streetCube);
        vec3 reflectedRow=street.rgb*rowWeight*reflectance*1.42;
        vec3 adjusted=reflectedSky*(1.-street.a*rowWeight)+reflectedRow;
        float canopy=leaves*smoothstep(.24,.56,reach)*mix(.94,.35,streetCube);
        adjusted=mix(adjusted,vec3(.068,.104,.034)*reflectance,canopy);
        ${clear?`
          outgoingLight+=(adjusted-reflectedLight.indirectSpecular)*gain/max(.01,diffuseColor.a);
        `:`
          outgoingLight+=adjusted-reflectedLight.indirectSpecular;
        `}
        #include <opaque_fragment>`);
    };
  }
  return map;
}
