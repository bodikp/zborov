# Assets needed for Zborov

Start with the [current visit](../docs/worlds.md) and the [G36 street review](../docs/templates/residential/review.md#g36--duklianska). The lists below belong to individual studies. Some parts are now available in the optional Lab street. Check the affected scene before treating a request as outstanding.

For **G33–35**, start with the [2026 residential library](../docs/templates/residential/evidence.md), [finish choices](../docs/templates/finishes.md) and [garden forms](../docs/templates/garden.md). Check the [review](../docs/templates/residential/review.md) before duplicating a part. Evidence is particularly useful for garage roof junctions, covered entries, boundary returns and the continuity of a garden from the street to the side door.

For **G24 and G25**, use the [2026 design studies](https://zborov-lab.bodikp.chatgpt.site/discovery.html#build) and its [source](../tools/discovery/requirements.mjs). All 21 items have prototypes. The [photo review](../tools/discovery/review.mjs) lists remaining gaps. Prioritise independent views of ground floors, roof openings and changes of cladding before adding more house families. The [SNP study](https://zborov-lab.bodikp.chatgpt.site/discovery.html#snp) checks one property from three angles. The [shared procedure](../docs/world-building.md#survey-ordinary-streets-before-designing-a-family) separates this evidence from the earlier Street View references below.

For the earlier Duklianska pilot, start with **V1, V2 and F1** on the 2026 street. Build the assets as reusable recipes and inspect them in the Lab. The street integration can proceed with existing substitutes. A period in this list describes the intended use of a variant. Each placement still needs its own evidence.

The [regional house studies](architecture/catalog.js) now cover common openings, entry stairs, rails, garage doors and several roof and wall finishes. [Shrub studies](vegetation/shrubs.js) provide a clipped hedge, flowering bank and upright screen. Extend those components for V1 and H1–H2. We still need evidence for species, gate breaks, construction details and weathering. Follow the [shared procedure](../docs/world-building.md#regional-houses-in-practice).

## Modern village · May 2026

The [street register](../research/streets/README.md) gives dated external views. [Duklianska](../packages/world/duklianska.js) and [upper street](../packages/world/upper.js) contain the existing model notes. Treat hidden details as estimates. Start with Nos. 26–30, then extend to 1–4, 6–8, 32, 33 and 35, then 9–19, 21–23 and 36. These are 30 addressed buildings including Dom smútku. Include both verges and the spaces between buildings.

| ID and priority | Reusable deliverable | First checks and existing work |
| --- | --- | --- |
| V1 · first | Clipped broadleaf run, loose deciduous hedge and upright evergreen screen. Support ends, corners, a gate break, woody interiors, sparse bases and variable trimming. | Check SV-025–027 before assigning species at No. 27. The fruit trees in the comparison were illustrative. Check 16, 21 and 33. Extend the shrub in [frontages](scenes/frontages.js). |
| V2 · first | Garden spruce with a blue-green variation and an irregular mature form. Keep characteristic tiers, hanging branchlets, bark and needle sprays. Include an isolated specimen and a mixed boundary. | Nos. 12–14, 17, 23 and 33. Reuse [growth](vegetation/growth.js), [materials](vegetation/materials.js) and the [catalogue](vegetation/catalog.js). Check needle handling separately from the five broadleaf presets in [orchard maps](../tools/orchard-maps.mjs). |
| F1 · first | Galvanized and green-coated wire, tubular posts with caps and clips, hinged painted steel gate, latch, concrete toe and rail ends. Fit an interval on a slope. | SV-027, 028, 011, 013, 022 and 035. Extend [street fences](../packages/world/streetCraft.js) and [gates](scenes/frontages.js). Check mesh visibility in motion and avoid overlapping wires. |
| H1 · next | Modern white and dark window frames, rubber seals, recessed sills, roller shutters, blinds and curtains behind reflective glass. Add a garage-door panel and side entrance. | 26–30 and the joined pair at 7–8. Preserve the actual opening. Inspect the corners at oblique angles. Keep glass in a separate material group. |
| H2 · next | Coarse exterior insulation render, exposed aggregate or mosaic plinth, painted fascia, galvanized gutters, elbows, clips, downpipe shoe, chimney and roof-window flashing. | 27 stone base, 28 bay and rail, 29 garage, 30 dormers. Check [house details](household/stebnik.js) and existing street profiles first. Add only missing finishes. |
| G1 · next | Mown verge, uncut edge, worn pedestrian line, volunteer weeds at fence feet, flower bank and exposed garden soil. | SV-027 and 035. Combine [grass mixes](ground/catalog.js) with cover masks, gate clearance and [curved tufts](scenes/verge.js). |
| S1 · later | Drain grate and frame, utility cabinet, insulators, meter box, mailbox, bins and number plates without names. | Check SV-004–005 and 028–030. Reuse pole positions, curb height and drainage. Record which items actually appear. |

**Evidence to collect.** Nos. 14 and 17 have building records but no individually labelled May 2026 panorama in the register. Check adjacent views, then seek frontal and oblique references. Nos. 21 and 22 have registered views but their aerial outlines need review. Distinguish overhang from wall before changing a footprint. SV-024 is April 2012. Keep it separate from the 2026 roof at No. 27.

## Earlier periods · separate variants

| Period | Asset requests | Evidence and limits |
| --- | --- | --- |
| 1950 study and 1955 village | Repairable timber gate with iron strap hinges, wide stable opening and optional masonry infill, patched lime plaster over stone or brick, separate sheet and shingle repairs, worn yard track, orchard, well and timber utility poles. Provide a lamp and a separate wired option for interiors. | Check [Duklianska aerial MP-169](../research/maps/README.md) with the flight-year overlay, [housing forms AR-01–02](../research/archives/README.md) and [YR-16](../research/interiors/1900-1960.md). The Stebník alteration is regional evidence. Verify roof, electricity, gate and outbuilding dates independently. Keep the 1950 Lab study separate from the 1955 layer. |
| 1915–17 Podhradie rebuild | Brick walls on stone, timber stable, pantry, temporary felt roof, incomplete frame, occupied and unfinished states. Connect the kitchen range and room oven where supported. | [YR-07–10](../research/interiors/1900-1960.md) distinguish proposals, the June 1916 works and the 1917 dedication. A roof alone does not establish occupancy. |
| Circa 1910, before rebuilding | Hewn log corners, earthen or lime infill, stone footing, shingle ridge, timber casements, rough board or woven boundaries, wooden gate, hand tools, worn earth and wheel ruts. Supply separate masonry options. | [YR-01–05](../research/interiors/1900-1960.md) show varied local construction. Reuse [farmstead bays and yard](../research/materials/study.md) and [museum comparisons](../research/interiors/skanzen.md). Label regional reconstructions. Check survival across the 1915 fire. |
| 1680 castle and settlement | Source-specific masonry, lime joints, forged fittings, timber doors, split shingles, earth tracks and period light sources. Keep intact construction and modern ruin surfaces distinct. | Start with [castle research](../research/castle/README.md) and [images](../research/castle/images.md). Confirm building phase and use before placement. Exclude modern road markings, plastic, wire mesh and electrical fittings. |

## Handoff and acceptance

Follow [Build and connect the asset](../docs/world-building.md#4-build-and-connect-the-asset) and [Verify and record the result](../docs/world-building.md#5-verify-and-record-the-result) for the common geometry, material, evidence and test requirements.
