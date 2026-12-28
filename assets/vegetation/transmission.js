// Approximate thin-blade transmission from the irradiance at the leaf.
// Use shaded incident light so the back side also darkens under the crown.
export const transmission = `
  float underLeaf=gl_FrontFacing ? .46 : 1.;
  vec3 transmitted=reflectedLight.indirectDiffuse*.18;
  #if NUM_DIR_LIGHTS > 0
    float forwardLight=pow(max(0.,dot(normalize(vViewPosition),-directionalLights[0].direction)),3.);
    transmitted+=reflectedLight.directDiffuse*(.09+.36*forwardLight);
  #endif
  outgoingLight+=transmitted*vec3(.86,1.,.54)*underLeaf;
  #include <opaque_fragment>
`;
export function thinLeaf(shader){
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',transmission);
}
