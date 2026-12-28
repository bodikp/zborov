// A backlit blade can transmit sunlight even where its reflected diffuse
// term is zero. Use the sun's shadow visibility, including canopy shade.
export const transmission = `
  float underLeaf=gl_FrontFacing ? .72 : 1.;
  vec3 transmitted=reflectedLight.indirectDiffuse*.13;
  #if NUM_DIR_LIGHTS > 0
    vec3 toSun=directionalLights[0].direction;
    float backLight=max(0.,-dot(normal,toSun));
    float forwardLight=pow(max(0.,dot(normalize(vViewPosition),-toSun)),3.);
    float sunVisibility=1.;
    #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
      DirectionalLightShadow leafShadow=directionalLightShadows[0];
      if(receiveShadow && backLight>0.) sunVisibility=getShadow(directionalShadowMap[0],
        leafShadow.shadowMapSize,leafShadow.shadowIntensity,leafShadow.shadowBias,
        leafShadow.shadowRadius,vDirectionalShadowCoord[0]);
    #endif
    transmitted+=diffuseColor.rgb*RECIPROCAL_PI*directionalLights[0].color*
      sunVisibility*backLight*(.17+.32*forwardLight);
  #endif
  outgoingLight+=transmitted*vec3(.91,1.,.53)*underLeaf;
  #include <opaque_fragment>
`;
export function thinLeaf(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',transmission);
}
