# Residential finishes · 2026

[Shared material procedure](../materials.md) · [Catalogue](../../assets/materials/residential.js) · [Metric profiles](../../assets/materials/architecture.js) · [District inventory](../../bardejov/evidence/README.md) · [Review procedure](modelling.md)

G33 fixes **37 choices in eight classes** for the first complete property. G35 implements them with 33 shared batch keys. The same concrete can face a base and a drive, and two PVC pigments share one set of maps. Changing a pigment leaves the material, relief and asset ID intact.

| Class | Choices | What to inspect |
| --- | --- | --- |
| Wall | Smooth, sand render, roughcast, aged plaster, exposed brick, vertical boards | Large wall repeat, recess returns and grain direction |
| Roof | Clay tile, concrete tile, standing seam, corrugated sheet, pressed sheet | Course spacing, hip cut and flashing |
| Plinth | Concrete, dressed stone, mosaic render, ceramic facing | Base contact and joints at corners and steps |
| Frame | White PVC, graphite PVC, painted timber, natural oak | Profiles, weather seals, returns and highlights |
| Metal | Painted, galvanized, weathered steel | Thin members, drainage joints, surface roughness |
| Paving | Concrete, blocks, slabs, grass grid, flagstone, gravel | Real joint width and alignment through the gate |
| Road | Asphalt, local patch, gravel, packed earth | Use the patch on a repair only. Limit the extent of repeated cuts. |
| Ground | Mown lawn, clover meadow, bare earth, garden soil, worn grass | Keep blades out of hard surfaces. Place wear along actual paths. |

## Evidence and limits

These **Support** images were inspected at review size from the [inventory](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=bardejov). Their dates are capture dates. Measurements, chemistry, wear parameters and pigments remain estimates. None of these observations assign finishes to a specific Zborov property or an earlier period. The photographs supply visible cues only. They do not supply texture pixels.

| Source and date | Visible cue | Limit on the choice |
| --- | --- | --- |
| BJ-WM-170563189 · Dubinné · 2025-07-22 | Worn pink end, white window surrounds and losses in a blue base | Choose deterioration separately from base colour. Keep the locations of damage local. |
| BJ-FM-24085 · Rešov · 2012-02-19 | Dark upright boards above orange brickwork with recessed joints | A shed precedent. The snow conceals most of the base. |
| BJ-FM-523032 · Jedlinka · 2023-07-06 | Regular red waves, transverse steps and a dark gutter above rough render | Sheet and individual tile can look similar. The roof material remains uncertain. |
| BJ-WM-173535271 · Lascov · 2025-08-24 | Contrasting hip courses beside a block walk, capped base and grass margin | Joint spacing and footing material are uncertain. Date follows file metadata, the caption reports April. |
| BJ-FM-200631 · Nižná Polianka · 2011-05-27 | Folded seams beside a chimney. Darkened metal meets a coarse wall at the left. | Does not establish a zinc coating. Vegetation in the gutter is local. |
| BJ-WM-41340955 · Gerlachov · 2015-07-01 | Pale divided frames against dark horizontal courses | Only the contrast and divisions are legible. PVC and timber remain options. |
| BJ-WM-16899638 · Osikov · 2011-10-01 | Dark metal gate, pale posts, gravel and grass between wheel tracks | No inference of use, substrate or exact colour. |
| BJ-FM-738364 · Nemcovce · 2026-06-07 | Long narrow road repairs beside a culvert and a wide hard apron | Supports separate asphalt repairs and verge wear. The buried road structure is unknown. |

The mosaic, ceramic facing, grass grid, pressed and concrete roof products, PVC and zinc are selectable prototypes. Establish product identity independently before calling any one of these an observed finish.

## Bind and verify

Resolve a choice on the component, for example `const {key,color}=residentialFinish('wall','brick')`. Pass `key` and `color` to the existing batch. A third argument such as `{color:0xb79f82}` sets a different sRGB tint. Keep an observed pigment's source with the placement. The brick tint affects both clay and mortar.

The 1.2 m metric maps supply surface relief to both renderers. New profiles reuse the existing tile fields. The brick uses the 240 × 75 mm pitch and its height channel to separate joints from faces. The interlocking roof uses the 240 × 300 mm pan profile with a rougher concrete response. The mosaic attenuates 3 mm flecks on coarser maps. The galvanized finish varies roughness across grains at about 20 mm spacing. Oxidation varies across several scales. These settings are illustrative. Use geometry for raised seams, individual laps, ground transitions and open grid pockets where visible.

Run `node --test tests/residential-materials.test.js tests/materials.test.js tests/mineral.test.js`. The material tests exercise every choice through the production batch, including map sharing, linear data channels, repeat scale, seed variation, pigment separation and wet relief. At base revision `70082d6` with G35 changes, requesting every option at once used 6,488,064 source texture bytes at 128² and 35,389,440 at full resolution, excluding mipmaps. A scene requests only the profiles it uses.

**Decision** — Keep the palette available to property studies. Assess appearance in complete WebGL and Cycles views under the [template review](modelling.md#template-judge-v1). Technical tests alone leave photographic accuracy and automatic placement unverified.
