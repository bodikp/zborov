import {streetWear} from '../../assets/ground/street-wear.js'
import {turfPeriod} from '../../assets/ground/turf.js'
import {turfDryness} from '../renderer/materials.js'
import {grainShader} from '../../assets/ground/grain.js'
export const sampling=`
uniform vec2 streetFinish;
uniform sampler2D aggregate;
${grainShader}
${streetWear}
vec3 streetSample(vec2 st){
 return sampleGrain(aggregate,st,vec3(.445,.5,.63));
}
`
export const groundFinish=(stress=1)=>`
 // Only the original five-house comparison is geographically limited.
 float corridor=coord.x<415.?abs(coord.x*.698+coord.y*.716-254.):abs(coord.x*.46+coord.y*.888-156.);
 float band=(1.-smoothstep(35.,67.,corridor))*smoothstep(135.,180.,coord.x)*(1.-smoothstep(866.,918.,coord.x));
 float study=mix(1.,band*smoothstep(253.,296.,coord.x)*(1.-smoothstep(398.,444.,coord.x)),streetFinish.y);
 float enabled=streetFinish.x*study*(1.-smoothstep(86.,154.,distance(vWorldP,cameraPosition)));
 vec3 grain26=streetSample(coord/2.75);
 ${turfDryness(turfPeriod)}
 // Let the broad areas of drying turf break up into individual
 // straw-coloured tips as the viewer approaches the underlying sward.
 vec3 tips26=streetSample(coord/.68);
 vec3 lawn26=mix(vec3(.068,.137,.026),vec3(.187,.132,.056),dryTurf);
 lawn26*=max(.45,1.+(tips26.g-.5)*2.25);
 // In a cut garden the straw is interspersed with green basal growth.
 // Keep the stress field used by individual grass blades. Under a crown
 // there is less sun on the tips. Resolve flecks only at walking scale.
 float cutGrain=tips26.g-.5;
 float exposed=dryTurf*${stress.toFixed(2)};
 float dryTips=smoothstep(.32,1.04,exposed+.27*(scuff-.5)+.9*cutGrain-.32*zmap.g);
 vec3 sward=mix(vec3(.042,.101,.019),vec3(.112,.17,.037),smoothstep(.25,.77,thing+.42*cutGrain));
 sward=mix(sward,vec3(.166,.141,.049),dryTips);
 float stubble=1.-smoothstep(.022,.14,length(fwidth(xz)));
 sward*=max(.38,1.+2.38*cutGrain+.34*(scuff-.5)+.62*(wobble(xz*31.)-.5)*stubble);
 // Let the underlying soil show through the driest parts of the cut.
 float bare=smoothstep(.64,1.04,exposed+.54*(scuff-.5)+.26*(thing-.5)-.13*zmap.g);
 sward=mix(sward,vec3(.128,.075,.036)*(.8+1.95*cutGrain+.4*thing),bare*.72);
 lawn26=mix(lawn26,sward,currentSurvey);
 vec3 chip26=vec3(.31,.278,.222)*(.92+1.1*(grain26.b-.63));
 garden=mix(garden,lawn26*(.99+1.52*(grain26.g-.5))*(.78+.41*thing),enabled);
 c=mix(c,chip26,enabled);
`
export const groundVariation=groundFinish()
export const tarVariation=`
 float traffic=layer(coord*vec2(.031,.069));
 vec3 bitumen=vec3(.096,.103,.11)*(.91+1.34*(grain26.r-.445)+.21*traffic+.11*(grain26.b-.63)
   -.19*seal-.19*crack-.027*abrasion-.03*seam-.029*repair);
 // The original wear layer disappears under the aggregate in a street
 // view. Restore the wheel tracks and tar repairs before applying paint.
 float crushed=grain26.r-.445+.54*(tips26.r-.445);
 float wheel=1.-smoothstep(.15,.67,abs(abs(lat)-1.08+.13*(scuff-.5)));
 float edgeDust=1.-smoothstep(.04,.52,edgeM+.22*(trackNoise-.5));
 float seal26=smoothstep(.54,.68,scuff+.16*(trackNoise-.5)+.17*crushed);
 bitumen*=clamp(.95+.24*traffic+.76*crushed+.32*grain+.15*tarChip
   -.14*wheel-.13*seal26-.41*seal-.22*crack,.48,1.42);
 bitumen=mix(bitumen,chip26*.61,edgeDust*clamp(.48+1.5*crushed+.32*(thing-.5),.05,.96));
 tar=mix(tar,bitumen,currentSurvey*enabled);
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
