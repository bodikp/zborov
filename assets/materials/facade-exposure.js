// A front elevation in metres. At 10 samples/m even quite small hoods
// register. Only the envelope of projecting masonry and joinery is needed.
import {DataTexture,RGFormat,BufferAttribute,LinearFilter,LinearMipmapLinearFilter} from 'three';
import {finishField} from './finish-field.js';

const density=10,pad=4;
const finishes=new Set(['render','skim','bandStone','carvedStone','dressedCourse','joinery']);

// Compare the horizon at four distances in each direction. An open sky
// above contributes more light than reflected light from the footway.
function slope(depth,i,step,limit,scale=.1){
  if(!limit)return 0;
  const d=depth[i];
  let peak=Math.max(0,depth[i+step]-d);
  if(limit>=3)peak=Math.max(peak,(depth[i+3*step]-d)/3);
  if(limit>=7)peak=Math.max(peak,(depth[i+7*step]-d)/7);
  if(limit>=15)peak=Math.max(peak,(depth[i+15*step]-d)/15);
  return peak/(peak+scale);
}

export function exposure(depth,width,height){
  const data=new Uint8Array(2*width*height);
  for(let x=0;x<width;x++){
    let rain=0;
    for(let y=height-1;y>=0;y--){
      const i=x+y*width,d=depth[i];
      const up=height-1-y,right=width-1-x;
      const top=slope(depth,i,width,up);
      const sides=slope(depth,i,-1,x)+slope(depth,i,1,right);
      const diagonal=slope(depth,i,width-1,Math.min(x,up),.14)
                    +slope(depth,i,width+1,Math.min(right,up),.14);
      const shade=.39*top+.14*diagonal+.13*sides+.07*slope(depth,i,-width,y);
      // Water concentrates at the ends of ledges. Trail it down the
      // plaster, interrupting the trace when it meets another projection.
      rain*=.886;
      if(y+1<height&&x>0&&x+1<width){
        const over=depth[i+width],end=over-Math.min(depth[i+width-1],depth[i+width+1]);
        if(d>over+.04)rain=0;
        if(over>d+.106&&end>.08)rain=Math.max(rain,Math.min(1,4*end));
      }
      data[2*i]=Math.round(255*shade);
      data[2*i+1]=Math.round(255*rain);
    }
  }
  return data;
}

function plaster(mesh,map,stone){
  const m=mesh.material,prior=m.onBeforeCompile,program=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>program+'-facade-exposure-'+stone;
  m.onBeforeCompile=function(shader,renderer){
    prior.call(this,shader,renderer);
    shader.uniforms.facadeLight={value:map};
    const varying='varying vec4 vFacade; varying vec3 facadePoint;\n';
    shader.vertexShader=varying+'attribute vec3 facade;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n vFacade=vec4(facade.xy,max(0.,facade.z-.5),step(.5,facade.z)); facadePoint=position;');
    const noise=shader.fragmentShader.includes('float mineralHash(')?'':finishField;
    shader.fragmentShader=varying+'uniform sampler2D facadeLight;\n'+noise+
      shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 exposureAt=texture2D(facadeLight,vFacade.xy).rg*vFacade.w;
      float shelter=exposureAt.r;
      ${stone?`
        vec2 wallMetres=vec2(facadePoint.x+.71*facadePoint.z,facadePoint.y);
        float foot=vFacade.z*64.;
        float broken=coverage(wallMetres*1.21)+.58*coverage(wallMetres*5.84);
        float drag=coverage(wallMetres*vec2(12.3,1.71));
        float spread=1.-smoothstep(.03,.67,foot+.29*broken+.13*drag);
        float damp=clamp(.63*spread+exposureAt.g*(.84+.73*drag)+shelter*.31,0.,1.);
        diffuseColor.rgb*=1.+vFacade.w*(.126*broken+.047*drag-vec3(.47,.50,.53)*damp);
      `:''}
      `).replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      reflectedLight.indirectDiffuse*=1.-min(.83,1.26*shelter);
      reflectedLight.indirectSpecular*=1.-.67*shelter;
      `);
  };
}

// Several wall planes can share a part, e.g. a corner and its return.
// Assign each emitted quad to the closest matching plane. Keep the
// geometry, hit-test indices and existing surface texture coordinates.
export function facadeExposure(group,fronts){
  const tiles=[];
  for(const [id,rows] of fronts)for(const a of rows){
    const width=Math.ceil(a.width*density)+2*pad,height=Math.ceil((a.eave+1)*density)+2*pad;
    tiles.push({id,a,width,height,c:Math.cos(a.angle),s:Math.sin(a.angle)});
  }
  if(!tiles.length)return;
  const byPart=new Map();
  let x=0,y=0,rowHeight=0;
  const width=Math.max(1024,...tiles.map(t=>t.width));
  for(const tile of tiles.sort((a,b)=>b.height-a.height)){
    if(x+tile.width>width){y+=rowHeight;rowHeight=0;x=0}
    tile.x=x;tile.y=y;
    tile.depth=new Float32Array(tile.width*tile.height);
    if(!byPart.has(tile.id))byPart.set(tile.id,[]);
    byPart.get(tile.id).push(tile);
    x+=tile.width;
    rowHeight=Math.max(rowHeight,tile.height);
  }
  const height=y+rowHeight;
  const map=new DataTexture(new Uint8Array(width*height*2),width,height,RGFormat);
  map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  for(const mesh of group.children){
    const name=mesh.name.split(' · ').at(-1),g=mesh.geometry;
    const receive=finishes.has(name);
    if(!receive&&!['standing','boards','metal'].includes(name))continue;
    const p=g.attributes.position,parts=g.userData.parts??[];
    const uv=receive?new Uint16Array(p.count*3):null;
    for(let k=0;k<parts.length;k++){
      const planes=byPart.get(parts[k].id);
      if(!planes)continue;
      const end=k+1<parts.length?g.index.getX(3*parts[k+1].first):p.count;
      for(let i=g.index.getX(3*parts[k].first);i<end;i+=4){
        const mx=(p.getX(i)+p.getX(i+2))/2,mz=(p.getZ(i)+p.getZ(i+2))/2;
        let tile,best=2;
        for(const t of planes){
          const dx=mx-t.a.x,dz=mz-t.a.z,u=dx*t.c+dz*t.s;
          if(u<-.22||u>t.a.width+.22)continue;
          const dist=Math.abs(dz*t.c-dx*t.s);
          if(dist<best){best=dist;tile=t}
        }
        if(!tile)continue;
        const {a,c,s}=tile;
        let l=Infinity,r=-Infinity,b=Infinity,h=-Infinity,near=-Infinity,far=Infinity;
        for(let j=i;j<i+4;j++){
          const dx=p.getX(j)-a.x,dz=p.getZ(j)-a.z;
          const u=(dx*c+dz*s)*density+pad,v=(p.getY(j)-(a.base??0))*density+pad;
          const depth=dz*c-dx*s;
          l=Math.min(l,u);r=Math.max(r,u);b=Math.min(b,v);h=Math.max(h,v);
          near=Math.max(near,depth);far=Math.min(far,depth);
        }
        if(l<0||r>=tile.width||b<0||h>=tile.height||far<-.5||near>1.9)continue;
        if(receive){
          for(let j=i;j<i+4;j++){
            const u=((p.getX(j)-a.x)*c+(p.getZ(j)-a.z)*s)*density+pad;
            const v=p.getY(j)-(a.base??0);
            // Reserve the high bit of the height for a valid receiver.
            uv[3*j]=Math.round(65535*(tile.x+u)/width);
            uv[3*j+1]=Math.round(65535*(tile.y+v*density+pad)/height);
            uv[3*j+2]=32768+Math.min(32767,Math.max(0,Math.round(v*1024)));
          }
        }
        if(near<.055||r-l<.31||h-b<.31||(r-l>12&&h-b>12))continue;
        for(let j=Math.floor(b);j<Math.ceil(h);j++){
          const v=Math.min(h,j+1)-Math.max(b,j);
          for(let m=Math.floor(l);m<Math.ceil(r);m++){
            const index=j*tile.width+m,area=v*(Math.min(r,m+1)-Math.max(l,m));
            tile.depth[index]=Math.max(tile.depth[index],near*Math.min(1,area*2));
          }
        }
      }
    }
    if(receive){
      g.setAttribute('facade',new BufferAttribute(uv,3,true));
      plaster(mesh,map,name==='render'||name==='bandStone');
    }
  }
  for(const t of tiles){
    const data=exposure(t.depth,t.width,t.height);
    for(let j=0;j<t.height;j++)
      map.image.data.set(data.subarray(j*t.width*2,(j+1)*t.width*2),2*((t.y+j)*width+t.x));
  }
  return map;
}
