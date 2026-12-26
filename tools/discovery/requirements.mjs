// G22 decisions. IDs are canonical photo records. A preset or finish is a
// candidate for reuse, never a source. Checks refer to future G24/G25 work.
const items = [];
function need(kind, id, action, name, evidence, inputs, check, reuse = '') {
  items.push({kind, id, action, name, exampleIds:evidence.split(' '), inputs, check,
    candidates:reuse ? reuse.split(' ') : []});
}
const house = (...args) => need('House', ...args);
const surface = (...args) => need('Material', ...args);
const kit = (...args) => need('Asset', ...args);

house('end','Extend','Gable facing the street',
  'PX-13 PX-14951de1 PX-df813eef PX-409a6944 MUN-6600 ZS-14',
  'Width, depth, pitch, clipped tip, loft opening layout, lower bays',
  'Match the clipped end with a window and the one with vents. Keep the empty end blank even when its long side has windows.',
  'loft tall-end');
house('eaves','Extend','Long eaves along the street',
  'G7-03 G7-03-2 PX-05 PX-e2df5910 MUN-6349 ZS-09',
  'Bay spacing, entry side, end joins, plinth height and finish breaks',
  'Follow the low roof past the change of wall finish. A continuous eave alone cannot establish property boundaries.',
  'long-wing paired');
house('hip','Extend','Low hipped house',
  'G7-04 PX-747f2d9c PX-cb80e3ad MUN-6355',
  'Ridge length, pitch, base height, two or three bays, entry position',
  'Keep the same mass behind grass or a gate. Change the window surrounds independently of the roof.',
  'garden triple');
house('projection','Extend','Projecting room or cross wing',
  'PX-a7284b47 PX-b9c4285c PX-de52b8c9',
  'Offset, projection depth, height, roof intersection, optional separate cap',
  'Distinguish the orange central projection from the yellow one with its own hip. Small dormers can share the main roof.',
  'return raised-bay');
house('upper','Test','Full upper floor',
  'MUN-1656 PX-4dd8bcad MUN-6349 PX-e2df5910',
  'Floor heights, upper window rhythm, shallow balcony, optional garage',
  'Look for a full wall above the lower openings. A loft light alone does not justify a second storey. Verify the lower floor from another angle before generalising.',
  'basement gallery motor-house');

surface('base','New','Coursed plinth finish',
  'G7-03-2 G7-03 PX-15',
  'Course height, joint depth, tint, dirt line, corner return',
  'Match the dark narrow courses at the sloping walk. Allow a lighter horizontal band without assuming both are brick.',
  'firedbrick mortar');
surface('metal','New','Painted exterior metal',
  'FM-399822 PX-09 PX-15 G7-03',
  'Paint colour, gloss, exposed edges and wear',
  'Use a common finish on blue tubular rails and the ribbed gate. Profile belongs to the part. Compare only the visible sheen and colour.');
surface('roof','Extend','Sheet and tile coverings',
  'PX-8ef4a350 PX-19 PX-13 G7-01',
  'Profile, repeat width, slope direction, tone per plane, runoff and repairs',
  'Keep seams running down the slope. Break up ageing across a whole roof without changing tile size or identifying an unknown product.',
  'seam corrugated pantile diamond');
surface('render','Extend','Render and repairs',
  'PX-07 PX-194c343d G7-03-2 MUN-6672',
  'Grain, painted fields, patch size, exposure and splash height',
  'Compare a smooth panel and a worn wall at the same scale. Place wear near the base and openings without repeating stains in a grid.',
  'smooth render stucco spall');
surface('walk','Extend','Unit paving and kerbs',
  'G7-01-2 G7-01-3 PX-04 MUN-6599 PX-10e4c365',
  'Unit size, bond, banding, joint fill, rotation and cut edges',
  'Continue courses from court to threshold, orient a contrasting border and keep the grass grid open.',
  'pavers two-tone lattice slab kerb');
surface('road','Extend','Asphalt, patch and paint',
  'ZS-09 FM-399829 PX-2d801f85',
  'Aggregate scale, patch extent, wheel wear, paint width and fading',
  'Check a patch and a crossing at walking and street scale. Keep paint separate from the underlying pavement.',
  'road repair paint grit');
surface('ground','Extend','Verge, field and bank',
  'ZS-10 ZS-13 PX-20 PX-b2484553 PX-31ec65d9',
  'Mowing height, bare strip, exposed gravel, damp edge and field extent',
  'Follow the transition from lawn to rough shoulder and from gravel to riverbank. Avoid periodic colour over a full field.',
  'lawn grass hay gravel dirt bank');
surface('joinery','Reuse','Painted and exposed timber',
  'G7-01-3 MUN-3175',
  'Board width, grain direction, tint and weathering',
  'Orient the grain along the porch boards and gate members. Keep cut ends separate.',
  'planed painted silver endgrain');

kit('loft','Extend','Dormers, vents and roof edges',
  'PX-10e4c365 PX-de52b8c9 PX-14951de1 G7-01',
  'Count, spacing, clearances, gutter runs, light or vent',
  'Fit paired dormers with and without a broad cross-gable. Keep each opening clear of ridges and valleys.');
kit('windows','Extend','Window bays and surrounds',
  'PX-03a10dcf PX-12 G7-04 G7-03-2',
  'Frame divisions, reveal, sill, surround, blind and rail',
  'Match paired upper openings, then an unequal sash and a striped blind. Keep trim clear of the corner.');
kit('access','Extend','Entry, terrace and garage',
  'G7-01-2 G7-01-3 G7-05 PX-6a6d6efd G7-01',
  'Recess, support spacing, porch boards, step rise, rail and covered bay',
  'Fit all three SNP views to one house and court. Connect the threshold through the covered part without a floating rail.');
kit('fence','Extend','Fence and gate runs',
  'PX-06 PX-409a6944 PX-eba2b9ef G7-01',
  'Open bars, slats, panels or pickets, pier spacing, gate widths, slope',
  'Match the scalloped and opaque spans. Break the base and fence at both pedestrian and vehicle openings.');
kit('apron','New','Connected paths and drive aprons',
  'PX-10e4c365 PX-20 G7-03 G7-01-2',
  'Threshold, gate, kerb and lane anchors, width, grade, surface and drain',
  'Trace a continuous path from door to road and a drive through its own gate. Test for gaps, steps into grass and crossings through fixed fence spans.');
kit('planting','Extend','Hedges, trimmed crowns and screens',
  'PX-35d395f0 PX-14951de1 PX-16 PX-221e2207 ZS-04',
  'Stem clearance, crown radius, density, cut height, gate breaks and flower border',
  'Compare clear trunks under trimmed crowns with an opaque upright screen. Reuse hedge, bank and screen. Keep species unknown and asset identity stable.');
kit('roadside','Extend','Shelter, poles and markings',
  'PX-9c655f4d PX-d6e4d8d7 FM-399821 ZS-12',
  'Shelter length, curved roof, bench, pole offsets, wire sag and crossing setback',
  'Match the pull-off and crossing relationship in two views. Keep poles and benches clear of the usable walk.');
kit('water','Extend','Bridge, rail and channel edge',
  'PX-b6372e6f PX-a5509eda FM-399830 FM-399832 ZS-13',
  'Span, walk width, rail ends, guardrail length, bank profile and water level',
  'Check the blue rail against the walk and the short guard against grass. Distinguish normal flow from flood photographs.');

export const requirements = items;
