# Reviewing the farmstead in the Asset Lab

**English** · [Slovenčina](../sk/materials/study.md) · [Photographs and licences](README.md) · [Dated housing evidence](../interiors/1900-1960.md)

## Completion goal

A reviewer can start with any of the 35 new surfaces, inspect its photograph, see it built into a full-size detail and compare two versions of one working farmstead at the same eye position. The existing 24 street finishes also receive individual comparisons. All placements belong to the Lab. The historic village and the 1955 layer stay independent.

## Reading the evidence

- **1910.** ML-HEWN, ML-FARM-1910 and ML-BAYS show regional museum buildings from Frička, Richvald and Kračúnovce. YR-01 to YR-03 give different local timber proportions, so one log dwelling is a comparative example. ML-SHAKE shows a shingle detail at Topoľa. No source places this particular combination in Zborov.
- **1950.** The rebuilding account YR-08 records brick on stone, timber stables and temporary felt in Podhradie in 1916. It supports testing a change of construction. The second dwelling has a rendered exterior. The roof replacement, painted gate, new gravel approach and sheet coverings on the outbuildings are hypotheses. The felt over firewood is a test of the material. Its location and survival are unknown.
- **What stays fixed.** The 36 × 40 m study area, tree positions, open gate, central route, main footprints and cameras allow direct comparison. These controls imply no historical continuity. YR-16 concerns Stebník and YR-18 concerns Richvald. Use the [1950 house forms](../archives/README.md) and check flight dates in the [map register](../maps/README.md) before proposing a real lot.
- **Working yard.** Compare MF-GRANARY, MF-BARN, MF-WELL, MF-GATEWAY, MF-CART, MF-HAYSTACK and MF-WOODPILE. PH-01, PH-02, PH-07 and PH-09 supply later regional checks for granaries, transport, outbuildings and fences. In particular, the museum well is timber. The Lab combines its lifting mechanism with a stone ring. The kitchen beds, ironwork, glazing and exact arrangement are illustrative.

## From a surface to a building

Use `npm ci`, `npm run build` and `npm run serve`. Open `/materials.html` for the comparison sheet. The previews crop images to a common frame. **Compare in 3D** opens the uncropped photograph beside the interactive object. The credit opens the Commons file. **All studies** returns to the matching card.

1. In **Materials**, compare Sample, Detail and Top. Check A, B and C at the same physical scale, in daylight and low sun. The 1.2 m tile has a 15 cm crop for an isolated kerb. Inspect colour, normal, roughness and height separately. Wetness should darken the sample without moving its joints. Use Blend for the junction with another finish.
2. Close the photograph and choose **Inspect built detail**. In `#scenes/bays/orbit`, compare footing, wall, joinery, roof and approach. All eight bays use the default recipes. Edits on the sample do not change the fixed scenes. The construction sequence follows the list below.
3. Open `#scenes/farm-1910/orbit` and use **Gate**, **Yard**, **House** and **Above**. Switch years in the settings to preserve the view. Walk through the gate towards the barn. Repeat with low sun and cloud. Look for a broken ground transition, a floating sill, gaps under eaves, wood across glazing and a conspicuous repeating pattern across several courses.

## Construction bays

The terms below are catalogue IDs. Each row runs from wall to footing, timber, roof and apron.

1. limewash / fieldstone / hewn / shake / ruts
2. render / rubble / sawn / beaver / yard
3. smooth / sandstone / planed / pantile / macadam
4. cracks / cobble / split / thatch / litter
5. spall / handbrick / silver / seam / trampled
6. stucco / firedbrick / painted / corrugated / twin
7. mortar / rubble / endgrain / felt / macadam
8. limewash / fieldstone / peeling / diamond / yard

## Review limits

The generator uses geometry for pitch, courses, standing seams, eaves, openings and joinery. Much of the detail within a course, including individual tile edges, comes from surface maps. The wheel track repeats at 1.2 m. Module sizes, colour, gloss and wear are estimates. Repeat patterns, simplified shadows, flat terrain and basic window reflections remain visible. Walk mode has no wall collision. These are exterior studies. Source images are unmodified Wikimedia thumbnail files and never feed the generator or map exports.

For a repeatable check run `node research/find.mjs --check`, `node --test tests/materials.test.js tests/farm.test.js tests/scenes.test.js`, `npm test`, `npm run check:privacy` and `npm run build`. Automated checks cover data, local images, map behaviour, assemblies and the centre path. A visual decision still needs a named cue from the photograph, a saved view, an observation and a recorded correction or remaining discrepancy.

## First visual review

I checked the 59 thumbnail pairs together, then inspected selected details and the combined scenes in Chromium. The following notes identify what changed and what still needs comparison.

- **ML-SPALL, ML-CRACKS, ML-RENDER.** Exposed brick was too orange and the initial broken edge grew back as wear increased. Muted the brick, corrected wear direction and added shallow strokes to the render. Shorter, less regular breaks help distinguish cracked plaster from stone joints. No colour calibration is implied.
- **ML-FIELDSTONE and ML-RUBBLE.** The two walls looked almost identical at a distance. Varied the bedding relief and reduced the rubble module. The photographed dry wall contains much smaller packing stones than the procedural sample.
- **ML-HEWN, ML-PEELING, ML-SHAKE.** Reduced conspicuous saw-like stripes on hewn wood. Paint now lifts in longer flakes along fibres. Offsetting shingle courses by whole modules reduces repeated stains. The comparison at Topoľa has more individual edge variation.
- **ML-BEAVER, ML-DIAMOND and ML-SEAM.** The eight bays separate roof relief from pitch and eave depth. The standing seams project from the sheet. The curved tails and diamond laps still rely primarily on normal and height maps.
- **ML-RUTS, ML-TWIN and ML-YARD.** The gate view shows two wheel lines. Their spacing is a design choice. Soil-to-grass transitions are sharper in the plot than along the photographed track. The comparison for ML-TWO-TONE uses a photographer-edited seamless sample.
- **ML-FARM-1910 and ML-FARM-1950.** Matching the gate camera revealed a log in front of the window and a gap under the gable. Both were corrected. The plan view also exposed a fuel stack inside the dwelling. It now faces the path along the outside wall. The vegetation and weather controls allow another comparison without moving the buildings.

The functional baseline is a working photo-to-detail link, eight distinct assemblies using all 35 new recipes and a clear gate walk in both years. Photographic likeness at every distance, exact historical assignments and a measured tablet frame rate remain separate review questions.
