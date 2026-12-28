// Approximate the share of diffuse daylight reaching the back of
// deep openings. Contact shadows only see the nearest metre and lose
// the intervening arch when the camera looks straight through it.
// Width and clear height are the full opening in the local metre frame.
// Keep direct sun, local lamps, emissive glass and picking unchanged.
const shelter=`
  varying vec3 cathedralPoint;
  float aperture(float depth,float w,float h) {
    // Normalised solid angle of a centred rectangular opening.
    float d=max(.001,depth);
    return .63661977*atan(w*h,4.*d*sqrt(d*d+.25*(w*w+h*h)));
  }
  float skyAccess(vec3 p) {
    float southDepth=11.9-p.z;
    float westDepth=p.x-16.;
    float access=1.;
    // Lower bounds allow for light scattered off paving and the jambs.
    if(southDepth>0. && southDepth<5.7 && p.y<8.6) {
      float opening=(1.-smoothstep(2.73,2.98,abs(p.x-38.6)))
        *(1.-smoothstep(5.15,5.7,southDepth))*(1.-smoothstep(8.23,8.6,p.y));
      access-=opening*.86*(1.-aperture(southDepth,5.48,7.45));
    }
    if(westDepth>0. && westDepth<8.25 && p.y>13. && p.y<24.) {
      float u=abs(p.z+9.5);
      float gallery=smoothstep(5.13,5.51,u)*(1.-smoothstep(8.17,8.9,u))
        *smoothstep(13.,14.1,p.y)*(1.-smoothstep(22.95,24.,p.y))
        *(1.-smoothstep(7.48,8.25,westDepth));
      access-=gallery*.81*(1.-aperture(westDepth,2.13,3.22));
    }
    return access;
  }
`;

export function cathedralDaylight(church){
  for(const mesh of church.children){
    const g=mesh.geometry,m=mesh.material;
    // Skip dedicated interior batches. Each point belongs to a shared,
    // static building mesh in the square frame. No per-photo uniforms.
    if(!g.userData.parts?.some(p=>p.id.includes('.exterior.')))continue;
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-cathedral-daylight';
    m.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.vertexShader='varying vec3 cathedralPoint;\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\ncathedralPoint=position;');
      shader.fragmentShader=shelter+shader.fragmentShader.replace('#include <aomap_fragment>',`
        #include <aomap_fragment>
        float skyFraction=skyAccess(cathedralPoint);
        reflectedLight.indirectDiffuse*=skyFraction;
        reflectedLight.indirectSpecular*=skyFraction;
      `);
    };
  }
}
