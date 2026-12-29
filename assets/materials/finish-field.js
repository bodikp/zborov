// Centred value noise for continuous surface variation in metric space.
export const finishField = `
      float mineralHash(vec2 p){
        vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yzx+33.33);
        return fract((h.x+h.y)*h.z);
      }
      float coverage(vec2 p){
        vec2 i=floor(p),s=fract(p);
        s=s*s*(3.-2.*s);
        return mix(mix(mineralHash(i),mineralHash(i+vec2(1.,0.)),s.x),
                   mix(mineralHash(i+vec2(0.,1.)),mineralHash(i+1.),s.x),s.y)-.5;
      }
`;
