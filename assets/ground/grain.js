// Triangular stochastic texture sampling. Apply only to isotropic grain,
// never to road markings, built patterns or a track's wear mask.
export const grainShader = `
float grainOffset(vec2 p){
 vec3 q=fract(vec3(p.xyx)*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
vec3 sampleGrain(sampler2D grainMap, vec2 st, vec3 mean){
 vec2 p=mat2(1.,0.,-.57735027,1.15470054)*st*.68;
 vec2 i=floor(p),f=fract(p);
 float t=step(1.,f.x+f.y);
 vec3 w=vec3(abs(1.-f.x-f.y),mix(f.x,1.-f.y,t),mix(f.y,1.-f.x,t));
 vec2 a=i+t,b=i+vec2(1.,0.),c=i+vec2(0.,1.);
 vec2 dx=dFdx(st),dy=dFdy(st);
 vec3 grain=textureGrad(grainMap,st+vec2(grainOffset(a),grainOffset(a+53.)),dx,dy).rgb*w.x
  +textureGrad(grainMap,st+vec2(grainOffset(b),grainOffset(b+53.)),dx,dy).rgb*w.y
  +textureGrad(grainMap,st+vec2(grainOffset(c),grainOffset(c+53.)),dx,dy).rgb*w.z;
 return mean+(grain-mean)*inversesqrt(dot(w,w));
}
`;
export function irregularGrain(material) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader =
      grainShader +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        'diffuseColor.rgb *= sampleGrain(map,vMapUv,vec3(.68,.64,.52));',
      );
  };
  return material;
}
