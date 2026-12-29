// Keep the manufactured relief at its original pitch. The colour and
// roughness of the exposed surface vary over a much larger area.
import {finishField} from './finish-field.js';
import {span} from './catalog.js';

export function roofWeather(material,cover){
  const clay=cover==='clay',wood=cover==='shake';
  if(!clay&&!wood&&cover!=='standing'&&cover!=='ribbed')return;
  // On coated sheet the exposed binder reflects as a dielectric. The
  // underlying metal shapes the folds but does not tint the highlight.
  // Keep the packed roughness at full strength before applying weather.
  if(!clay&&!wood){
    material.metalness=0;
    material.roughness=1;
  }
  const prior=material.onBeforeCompile,key=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'-exposed-roof-'+cover;
  material.onBeforeCompile=function(shader,renderer){
    prior.call(this,shader,renderer);
    shader.fragmentShader=finishField+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      // The UVs are metric across hip splits. Break up the long runs of
      // sheet along drainage, keeping small-scale deposits out of the mip tail.
      vec2 slopeM=vMapUv*${(span/1000).toFixed(4)};
      vec2 footprintM=fwidth(slopeM);
      float roofPatch=coverage(slopeM*.59)+.46*coverage(slopeM*1.74);
      float runoff=coverage(slopeM*vec2(8.7,.87)+.23*roofPatch)
        *(1.-smoothstep(.035,.16,footprintM.x));
      ${wood?`
      // The shake material uses 120 mm boards in staggered 200 mm courses.
      vec2 unit=slopeM/vec2(.12,.2);
      float course=floor(unit.y);
      vec2 piece=vec2(floor(unit.x+.5*mod(course,2.)),course);
      float variation=(mineralHash(piece)-.5)*(1.-smoothstep(.18,.9,length(footprintM/vec2(.12,.2))));
      `:clay?`
      // The lower edge of a beavertail extends into the preceding course.
      vec2 unit=slopeM/vec2(.2,.15);
      float course=floor(unit.y);
      float x=2.*fract(unit.x+.5*mod(course,2.))-1.;
      if(fract(unit.y)<.077/.15*(1.-sqrt(max(0.,1.-x*x))))course-=1.;
      vec2 piece=vec2(floor(unit.x+.5*mod(course,2.)),course);
      float variation=(mineralHash(piece)-.5)*(1.-smoothstep(.18,.9,length(footprintM/vec2(.2,.15))));
      `:`
      // A standing pan is 600 mm wide. One corrugated sheet spans twelve
      // 80 mm waves. Give adjacent sheets independent finish drift.
      float sheetWidth=${cover==='standing'?'.6':'.96'};
      float variation=(mineralHash(vec2(floor(slopeM.x/sheetWidth),19.))-.5)
        *(1.-smoothstep(.18,.86,footprintM.x/sheetWidth));
      `}
      float deposit=smoothstep(.03,.56,roofPatch+.62*runoff);
      float fade=${wood?'.43':clay?'.34':'.22'}*variation+.17*roofPatch+.095*runoff;
      diffuseColor.rgb*=vec3(1.+fade)-deposit*vec3(.19,.175,.16);
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+.14*deposit-.24*fade,.12,1.);
    `);
  };
}
