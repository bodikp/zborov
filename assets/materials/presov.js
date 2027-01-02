// The Lab and Hlavná use the same glass. Only the town adds reflection probes.
export function applyPresovGlass(group,assetId){
  const palace=assetId==='landmark.sk.presov.palac';
  const panes=group.children.filter(mesh=>mesh.name.endsWith(' · glass'));
  for(const {material} of panes){
    material.roughness=palace?.102:.154;
    material.metalness=palace?.41:.23;
  }
  return panes;
}
