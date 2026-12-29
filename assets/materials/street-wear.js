import {finishField} from './finish-field.js';

// Keep patchy wear in world metres. Follow the relief in the packed
// roughness map for dark joints, even when the sky mask takes the AO slot.
export function streetWear(group){
  for(const mesh of group.children){
    const stone=mesh.name.endsWith(' · graniteSetts');
    if(!stone&&!mesh.name.endsWith(' · asphalt'))continue;
    const m=mesh.material;
    if(!m.roughnessMap)continue;
    if(stone)m.normalScale.setScalar(1.23);
    const prior=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-street-wear-'+stone;
    m.onBeforeCompile=function(shader,renderer){
      prior.call(this,shader,renderer);
      const v='varying vec2 vStreet;\n';
      shader.vertexShader=v+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n vStreet=position.xz;');
      shader.fragmentShader=v+finishField+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        float dust=coverage(vStreet*.68)+.57*coverage(vStreet*3.94);
        float grit=coverage(vStreet*75.);
        float nearField=1.-smoothstep(9.,29.,length(vViewPosition));
        diffuseColor.rgb*=.95+.26*dust+.26*nearField*grit;
        ${stone?`
          float relief=texture2D(roughnessMap,vRoughnessMapUv).b;
          float gap=1.-smoothstep(.31,.68,relief+.068*grit);
          float growth=smoothstep(.07,.47,dust+.3*grit);
          diffuseColor.rgb*=1.-gap*.34;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.088,.104,.027),gap*growth*.74);
          roughnessFactor=clamp(roughnessFactor-.22*relief+.12*gap+.13*dust,.33,.98);
        `:`
          float aggregate=coverage(vStreet*143.);
          diffuseColor.rgb*=.97+nearField*(.41*aggregate+.23*grit);
          roughnessFactor=clamp(.83+.09*dust+.17*grit,.54,.98);
        `}
      `);
    };
  }
}
