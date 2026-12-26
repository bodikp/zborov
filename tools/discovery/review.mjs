// Qualitative checks against the nominated views. A successful comparison of
// one visible feature says nothing about hidden walls or village frequency.
import {snpViews} from '../../assets/scenes/snp.js';
import {excluded} from './survey.mjs';

const observations={
  end:['The clipped tip and upper light above two bays read like PX-13. A blank end leaves the long wall glazed as in MUN-6600.',
    'PX-14951de1 shows paired vents. The window, vent and blank variants all share the same roof. The rear and the side door are estimates.'],
  eaves:['The eave runs past a fine dark base and divided windows in G7-03 and its second view. PX-e2df5910 shows how finishes can change along a low row.',
    'The house length and spacing are illustrative. The join between properties cannot be read from this roofline.'],
  hip:['G7-04 shows two openings with surrounds, horizontal blinds and a short ridge. The low mass is still legible behind a boundary in PX-cb80e3ad.',
    'The right-hand entry and rear are estimates. The bright tile colour is one option. Floodwater in MUN-6355 conceals its base.'],
  projection:['A projecting room interrupts the eave in PX-a7284b47. PX-b9c4285c shows a short hipped cap. PX-de52b8c9 adds smaller roof lights.',
    'The study combines features. The two drive-by views on the bend count as a single comparison group. Valley flashing and room depth remain approximate.'],
  upper:['MUN-1656 supports a shallow upper balcony and MUN-6349 shows a tall wall beside a lower roof.',
    'Trial only. The garage, access and the full lower floor are inferred. The balcony alone cannot establish this layout.'],
  base:['The small dark courses turn the corner under the ochre wall in both G7-03 views. The band follows the pavement.',
    'PX-15 shows a lighter horizontal pattern. Neither composition nor joint depth can be read reliably.'],
  metal:['The blue tubular rail follows FM-399822. The same finish can tint thin bars, gates and downpipes without changing their sections.',
    'PX-09 and PX-15 help distinguish profiles. Reflections, wear and the paint formulation remain estimates.'],
  roof:['The sheet seams on the gable study follow the slope as in PX-8ef4a350. Clay laps and the pressed covering in the SNP study retain a fixed unit size.',
    'PX-19 and PX-13 have different roof tones. The exact product and the ageing pattern of each plane are unknown.'],
  render:['The clean window field, lower strip and local repair break up the finish. PX-07 and PX-194c343d show wear beside smoother coats.',
    'The photo does not establish the substrate. MUN-6672 shows a strong coloured surround on a different kind of building.'],
  walk:['The grid, path and drive have different joints. The grid in MUN-6599 has grass pockets. SNP adds a separate threshold border.',
    'The grass in this grid is a textured recess. Bond and stone sizes are approximate, and the distant PX-04 cannot resolve them.'],
  road:['The crossing in FM-399829 and PX-2d801f85 is distinct from the asphalt. A separate darker repair echoes the patches in ZS-09.',
    'The marking layout illustrates these relationships. Edge loss, cracks and traffic wear are understated.'],
  ground:['The verge meets a separate curb and apron as in ZS-10 and PX-20. The bridge uses a gravel slope toward the channel in ZS-13.',
    'The field edges in PX-b2484553 and PX-31ec65d9 extend beyond this small plot. Vegetation density and seasonal colour are estimates.'],
  joinery:['The grain follows the long axes of the shaped porch boards in G7-01-3. The gate in MUN-3175 shows a simpler exposed edge.',
    'The panelled door is a second use for timber. Exact end cuts, finish age and species are unknown.'],
  loft:['The small paired dormers of PX-10e4c365 clear the ridge. They can share a roof with a projection as in PX-de52b8c9.',
    'The end vents and the SNP roof light are separate components. Gutters are simplified at the roof intersections.'],
  windows:['G7-04 supports the contrasting reveal and partially lowered blind. G7-03-2 has a different pane split. The upper storey uses a separate row of bays.',
    'Glass stands in for hidden rooms. PX-03a10dcf and PX-12 cannot establish frame sections or the exact recess depth.'],
  access:['The upper-floor study tests stairs and a separate garage. The SNP courtyard and porch show a continuous threshold below the covered entrance.',
    'G7-05 supports a low terrace and light rail. It cannot establish the way the SNP doors open or the rooms behind them.'],
  fence:['The bars rise between piers as in PX-06. The slatted and picket versions can run around the same openings. Fixed spans stop at each gate.',
    'PX-409a6944 and PX-eba2b9ef show more opaque sections. Hardware and foundations are simplified.'],
  apron:['Door, path and walk share endpoints. The wider drive crosses a separate gate and dropped curb. PX-10e4c365 and PX-20 show breaks in the verge.',
    'The apron layout is an assembly test. G7-03 has a much shorter setback and SNP uses a paved court. The drain location is illustrative.'],
  planting:['Clear stems, clipped crowns and an upright screen match the different outlines visible in PX-35d395f0, PX-14951de1, PX-16 and PX-221e2207.',
    'The low bank echoes ZS-04. Foliage remains stylised. Flower colours and plant species are uncertain.'],
  roadside:['The curved canopy, bench, posts and overhead cables frame a crossing as in the two road frames. FM-399821 and ZS-12 help check the lane edge.',
    'The pull-off and shelter setback are simplified. There is no survey of the accessible clearance or the routes of the wires.'],
  water:['A blue rail sits outside the raised walk in FM-399830 and FM-399832. Shorter guards continue past the bridge approaches as in the road photos.',
    'The gravel edge refers to ZS-13. The water level, channel profile, deck span and connections are schematic.']
};
const additional=[
  ['PX-ebeb71b4','The high window over a pair of lower windows works with the gable family.'],
  ['PX-71b5cfb4','Two separate narrow loft lights would need a different opening layout.'],
  ['PX-34ce8613','The boarded triangle above a worn wall needs separate gable cladding.'],
  ['MUN-3351','Different pitches fit the row. Cars block the lower entrances.'],
  ['MUN-3320','A single broad dormer is visible. The paired preset would be misleading.'],
  ['G7-02','The inset supports a low silhouette. Its scale rules out checking fine materials.'],
  ['PX-03','The drive interrupts the grassy edge in the same way as the apron study.'],
  ['PX-756f9054','The screen stops for a drive. The slope is more pronounced than in the example plot.'],
  ['PX-8a920cb6','Paint and pavement age separately. The study lacks the large worn arrows.'],
  ['PX-428a0003','The short rail begins after the opening. The exact length remains unclear.'],
  ['MUN-3177','Light flowers contrast with darker leaves. The ceremonial setting says little about household gardens.'],
  ['ZS-11','A raised entrance meets a loose verge. The arched gateway is a separate feature.']
];
const sceneNotes={
  street:['The long wall, short gable, dormer, roof light and white fence turn together at the lane.',
    'The bend, cables and trees are approximate. Neighbouring buildings are placeholders. The far junction and vehicle are omitted.'],
  yard:['The lower eave, three small windows, recessed porch and garage share one paved court.',
    'The dormer, back roof and planting are approximate. The far shelter and boundary are simplified. The water features and hanging baskets lack detail.'],
  porch:['The timber fringe, two planter rails and open passage frame the tiled threshold. The garage continues along the same wall.',
    'Spacing, wood profile, flowers and chairs are illustrative. The recess is darker than the photograph. No interior layout is implied.']
};
function result([seen,limits]){return {seen,limits}}
export function compareStudies(plan,rows){
  const inventory=new Map(rows.map(r=>[r.id,r]));
  const groups=new Set(Object.values(plan.examples).map(e=>e.group));
  const checks=additional.map(([id,note])=>{
    const row=inventory.get(id);
    if(!row||excluded(row,inventory)||!row.review.periods.includes(2026)||
      !['Form','Detail','Setting'].includes(row.review.use)||groups.has(row.review.group))
      throw Error('Comparison must use a separate modern group '+id);
    groups.add(row.review.group);
    return {id,note};
  });
  const views=Object.entries(snpViews).map(([id,{name,photo}])=>{
    if(plan.examples[photo]?.group!=='snp-yard')throw Error('Unregistered SNP photo '+photo);
    return {id,name,photo,url:inventory.get(photo).imageUrl,...result(sceneNotes[id])};
  });
  return {...plan,items:plan.items.map(item=>({...item,...result(observations[item.id])})),checks,views};
}
