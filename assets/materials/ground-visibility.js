import {DataTexture,RedFormat,LinearFilter,LinearMipmapLinearFilter,Float32BufferAttribute} from 'three';
// Project indirect occlusion in survey metres onto static ground surfaces.
// The grid may follow an oblique street. Direct shadows still follow the sun.
export function groundVisibility({width,height,x0,z0,scaleX=1,scaleZ=1,slope=0}){
  const u=(x,z)=>scaleX*(x-slope*z-x0),v=z=>scaleZ*(z-z0);
  const pixels=new Uint8Array(width*height).fill(255);
  // Distance to the nearest point on the footprint. Use the deepest
  // shade at joins so extra vertices never leave black spots on curves.
  function shade([x,z],[X,Z],radius,depth){
    const dx=X-x,dz=Z-z,length2=dx*dx+dz*dz||1;
    const pad=radius*scaleX*Math.hypot(1,slope);
    const left=Math.max(0,Math.floor(Math.min(u(x,z),u(X,Z))-pad));
    const right=Math.min(width,Math.ceil(Math.max(u(x,z),u(X,Z))+pad));
    const top=Math.max(0,Math.floor(v(Math.min(z,Z)-radius)));
    const bottom=Math.min(height,Math.ceil(v(Math.max(z,Z)+radius)));
    for(let j=top;j<bottom;j++){
      const worldZ=(j+.5)/scaleZ+z0,b=worldZ-z;
      for(let i=left;i<right;i++){
        const a=(i+.5)/scaleX+slope*worldZ+x0-x;
        const t=Math.max(0,Math.min(1,(a*dx+b*dz)/length2));
        const d2=((a-t*dx)**2+(b-t*dz)**2)/radius**2;
        if(d2>=1)continue;
        const k=j*width+i;
        pixels[k]=Math.min(pixels[k],255*(1-depth*(1-Math.sqrt(d2))**2));
      }
    }
  }
  function path(points,radius,depth,closed=true){
    for(let i=closed?0:1;i<points.length;i++)shade(points[i-1]??points.at(-1),points[i],radius,depth);
  }
  const map=new DataTexture(pixels,width,height,RedFormat);
  map.channel=1;
  map.magFilter=LinearFilter;
  map.minFilter=LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  return {shade,path,map};
}

export function applyVisibility(mesh,map,{width,height,x0,z0,scaleX=1,scaleZ=1,slope=0}){
  const p=mesh.geometry.attributes.position;
  const uv=new Float32BufferAttribute(new Float32Array(2*p.count),2);
  for(let i=0;i<p.count;i++)uv.setXY(i,
    scaleX*(p.getX(i)-slope*p.getZ(i)-x0)/width,scaleZ*(p.getZ(i)-z0)/height);
  mesh.geometry.setAttribute('uv1',uv);
  mesh.material.aoMap=map;
  mesh.material.aoMapIntensity=1;
}

// Keep contact beneath walls, crowns, paths and boundaries on the same
// physical scale. The settlement supplies the projected area of its turf.
export function settlementVisibility(mesh,grid,lots,trees,networks){
  const {map,path,shade}=groundVisibility(grid);
  for(const {ring} of lots){
    path(ring,6,.45);
    path(ring,1.6,.86);
  }
  for(const {x,z,h} of trees){
    shade([x,z],[x,z],h*.52,.55);
    shade([x,z],[x,z],1.35,.84);
  }
  for(const network of networks)network.shadeGround(shade);
  applyVisibility(mesh,map,grid);
  return map;
}
