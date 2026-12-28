// One linear sampler for the three stochastic surfaces. Offset the samples on
// a triangular grid and share explicit derivatives to avoid mip seams. Only
// unstructured grain is randomized. Markings still come from the road field.
export const sampling=`
uniform vec2 streetFinish;
uniform sampler2D aggregate;
vec3 streetSample(vec2 st){
 vec2 p=mat2(1.,0.,-.57735027,1.15470054)*st*.68;
 vec2 i=floor(p),f=fract(p);
 float t=step(1.,f.x+f.y);
 vec3 w=vec3(abs(1.-f.x-f.y),mix(f.x,1.-f.y,t),mix(f.y,1.-f.x,t));
 vec2 a=i+t,b=i+vec2(1.,0.),c=i+vec2(0.,1.);
 vec2 dx=dFdx(st),dy=dFdy(st);
 vec3 grain=textureGrad(aggregate,st+vec2(hash2(a),hash2(a+53.)),dx,dy).rgb*w.x
  +textureGrad(aggregate,st+vec2(hash2(b),hash2(b+53.)),dx,dy).rgb*w.y
  +textureGrad(aggregate,st+vec2(hash2(c),hash2(c+53.)),dx,dy).rgb*w.z;
 vec3 mean=vec3(.445,.5,.63);
 return mean+(grain-mean)*inversesqrt(dot(w,w));
}
`
export const groundVariation=`
 // Only the original five-house comparison is geographically limited.
 float corridor=coord.x<415.?abs(coord.x*.698+coord.y*.716-254.):abs(coord.x*.46+coord.y*.888-156.);
 float band=(1.-smoothstep(35.,67.,corridor))*smoothstep(135.,180.,coord.x)*(1.-smoothstep(866.,918.,coord.x));
 float study=mix(1.,band*smoothstep(253.,296.,coord.x)*(1.-smoothstep(398.,444.,coord.x)),streetFinish.y);
 float enabled=currentSurvey*streetFinish.x*study*(1.-smoothstep(86.,154.,distance(vWorldP,cameraPosition)));
 vec3 grain26=streetSample(coord/2.75);
 float mowing=layer(coord*.059)+.21*wobble(coord*.38)+.1*layer(coord*1.87);
 float dry26=smoothstep(.62,1.04,mowing);
 // Let the broad areas of drying turf break up into individual
 // straw-coloured tips as the viewer approaches the underlying sward.
 vec3 tips26=streetSample(coord/.68);
 vec3 lawn26=mix(vec3(.068,.137,.026),vec3(.208,.186,.067),dry26);
 lawn26*=max(.45,1.+(tips26.g-.5)*2.25);
 vec3 chip26=vec3(.31,.278,.222)*(.92+1.1*(grain26.b-.63));
 garden=mix(garden,lawn26*(.99+1.52*(grain26.g-.5))*(.78+.41*thing),enabled);
 c=mix(c,chip26,enabled);
`
export const tarVariation=`
 float traffic=layer(coord*vec2(.031,.069));
 vec3 bitumen=vec3(.134,.139,.146)*(.91+1.2*(grain26.r-.445)+.21*traffic+.11*(grain26.b-.63)
   -.19*seal-.19*crack-.027*abrasion-.03*seam-.029*repair);
 tar=mix(tar,bitumen,enabled);
`

export function varyFinish(m,key,weather){
 const metal=key==='sheet',clay=key==='ceramic',paving=key==='pavers'
 m.customProgramCacheKey=()=>key+'-street-v2'+(weather?'-weather':'')
 m.onBeforeCompile=s=>{
   if(weather){
     s.uniforms.streetWeather={value:weather}
     s.fragmentShader='uniform sampler2D streetWeather;\n'+s.fragmentShader
   }
   s.vertexShader='varying vec3 finishPoint;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfinishPoint=position;')
   s.fragmentShader='varying vec3 finishPoint;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 metres=finishPoint.xz+finishPoint.y*vec2(.72,.46);
    vec2 uv26=vMapUv;
    ${weather?`
     // Fine residential grain under the broad runoff from the existing
     // wall texture. Keep the wash continuous across aperture cuts.
     float wash=texture2D(streetWeather,uv26*.294).r;
     diffuseColor.rgb*=clamp(.38+.77*wash,.52,1.05);
    `:''}
    float wet=sin(.67*metres.x+.84*sin(.46*metres.y))*sin(.81*metres.y+.32*cos(.41*metres.x));
    float films=.065*wet+.047*cos(metres.x*.52-metres.y*.99);
    ${metal||clay||paving?`
     vec2 unit=uv26*${metal?'vec2(2.,0.)':clay?'vec2(12.,8.)':'vec2(6.,5.)'};
     ${clay||paving?'unit.x+=.5*mod(floor(unit.y),2.);':''}
     vec3 h=fract(vec3(floor(unit),floor(finishPoint.y*.16))*.1031);
     h+=dot(h,h.yzx+33.33);
     films+=.165*(fract((h.x+h.y)*h.z)-.5)*(1.-smoothstep(.2,1.,length(fwidth(unit))));
    `:''}
    diffuseColor.rgb*=vec3(1.+films,1.+films*.94,1.+films*.82);
   `).replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     roughnessFactor=clamp(roughnessFactor-.31*films,.08,1.);
     diffuseColor.rgb*=texelRoughness.r;
   `)
 }
}
