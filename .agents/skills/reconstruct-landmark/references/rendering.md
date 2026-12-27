# Modelling and rendering details

Use this as a menu. Pick a technique that could change the reconstruction or resolve a disagreement. Stop using it when it stops helping. The [landmark workflow](../SKILL.md) sets the scope.

## Build the model

**When the overall shape is wrong.** Sketch plan, elevation and section in the same local metres. Trace roof breaks, floor lines, projecting volumes and the spaces between them. Compare the footprint and a second silhouette. [Survey grids](../../research-evidence/references/ground-surveys.md) can constrain roof slopes and terrain. A smoothed surface may conceal a step, passage or overhang. Use obliques, construction drawings or field measurements for depth. Keep estimated dimensions provisional.

**When a family looks too uniform.** Rectify a nearly planar façade, trace individual openings and count lights, blind panels, bays and stair slits. Compare head, springing, sill and plinth heights. Separate projecting faces before rectifying. Back-project a feature on a plausible plane or intersect rays from separated stations. Test the result in another view with the camera held fixed. A wrong count is already conclusive when visibility and date are settled.

In [Košice WM-192132](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-192132) the two lower windows between Matthias tower and the porch have two and three lights respectively. The [fit](../../../../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/registration.md#the-south-gallery-and-window) tests neither sill. Compare WM-25282218 and WM-73485574 before repeating a window. The tree masks the doors in the first view. Use the close porch evidence for those.

**When the front agrees but the return fails.** Try a cutaway, depth pass, plan ray or view through the opening. Build one opening through the wall with a shared profile, reveals, sill and glazing. Reconcile the inside and outside with the same measurements. Watch the backs of arches, buttresses, adjacent roofs, stair landings and the space swept by a door. Check the lighting model if shadow or reflection disagrees with the shape.

**When ornament reads as a symbol.** Study how ribs intersect, how a carved figure carries weight and which openings admit light. Trace a distinctive profile, sweep a measured moulding, carve negative space, sculpt a relief or model a unique silhouette by hand. Compare its outline, thickness and shadow from front and side. Share the construction methods across [components](../../../../assets/architecture). Repeat only the elements the evidence shows repeating. Use an oblique view or raking light to decide which small relief can survive in a normal or displacement map.

## Use and create shared materials

**When a surface gives away the model.** Inspect a [shared finish](../../create-asset/references/materials.md) at physical scale across a corner, a large plane and a joint. Check its binding in [Zborov](../../../../assets/materials/architecture.js) or the [urban library](../../../../assets/materials/civic.js). Try measured texture sources with suitable rights, procedural grain, dressed blocks, variable joints, bevels or separate colour, roughness and normal maps. Compare near and far for tiling, sparkle and interference bands. Test another consumer before changing a default.

Keep tint, condition and repairs local to the dated building. Give plaster a continuous coat origin across panels and returns. Derive runoff from ledges, pipes and sills, splash from local grade and shelter from geometry. Distinguish inferred weathering from documented marks. Keep shadows out of shared tiles. See the [painter example](../../create-asset/references/recipes.md#use-on-another-building).

**When the interior feels flat or the exterior looks painted.** Compare neutral clay, unlit colour, normals, direct light, indirect light and reflection as useful. Try another sun direction or a diffuse sky with exposure fixed. Inspect transmission through real openings, contact shadows, bounce, glass, metal and floor highlights. A bright pane can hide a solid wall. Compare a lit section through one bay with the room from both ends. Rebuild affected bakes before judging them. Keep final judgments in ordinary light at the intended distance.

## Render and compare

Store working renders outside the public build. Save a comparable baseline. Hold pose, lens, crop, aspect, size, door state, context and exposure fixed unless testing one of them. Use a crop to see a joint and the full frame to see its effect. Compare the live model and offline output separately. A missing bake, changed framing or tiny preview can mislead. Mark unsupported views explicitly.

- **Zborov.** Run `npm run build:photo-lab` and open `exports/photo-lab.html`. Check the WebGL label. The original four landmarks offer **Cycles lighting**. The bake uses open portals even with closed visible doors. Rebuild stale maps with `npm run bake:landmarks` using Blender 4.3.2. For St Margaret and St Anne, `npm run render:landmark -- LM-153 M02` renders selected views. See [lighting passes](../../research-evidence/references/photo-lab.md#render-matched-views).
- **Košice.** Try `npm run render:square -- --registered KE-WM-192132 KE-WM-25282218` for selected comparisons or `npm run render:square -- south nave` for two design views. See [camera controls](../../research-evidence/references/photo-lab.md#košice) and [the eight scene views](../../../../scenes/locations/kosice/cathedral-square/2026/README.md).
- **Prešov.** Try `npm run render:presov -- PO-B attic` for a fit and an estimated view. Use [the local register and lighting instructions](../../../../places/sk/localities/presov/README.md#review-and-rendering). Only PO-S, PO-B and PO-T were fitted at the fourth repair.

Use [working checks](../../review-reconstruction/SKILL.md#working-checks-and-final-review) during construction and [independent review](../SKILL.md#independent-review) for the final package.

## From Edinburgh to Slovakia

[Edinburgh Through the Lens](https://github.com/w1379/Edinburgh-Through-the-Lens/blob/main/README.en.md) is an exterior street reconstruction. Its [original brief](https://github.com/w1379/Edinburgh-Through-the-Lens/blob/main/docs/prompt.md) describes a walk and the details that should survive a closer look. Its [journal](https://github.com/w1379/Edinburgh-Through-the-Lens/blob/main/docs/process.md) records a trial façade, a stair highlight traced to normals, a window count corrected from evidence and several passes rebuilding the Cockburn Hotel corners and openings. The authors checked larger assemblies between local studies. Borrow the method where useful.

- [St Giles windows](https://github.com/w1379/Edinburgh-Through-the-Lens/blob/main/src/kirk_windows.py) use shared curve operations with different tracery for particular openings. [Heraldic relief](https://github.com/w1379/Edinburgh-Through-the-Lens/blob/main/src/kirk_relief.py) builds up depth in layers.
- [Masonry](https://github.com/w1379/Edinburgh-Through-the-Lens/blob/main/src/stone.py) and [runoff](https://github.com/w1379/Edinburgh-Through-the-Lens/blob/main/src/weather.py) connect individual blocks and façade-scale wear to architectural features. [EdinburghRT](https://github.com/threert/EdinburghRT/blob/main/tools/light-scene.ts) illustrates deriving cheaper geometry and baked light for live use.

Use local evidence for Slovak forms and conditions. The finished Edinburgh images include postprocessing. They establish neither measured accuracy nor interior fidelity. Check licences and attribution before reusing any third-party work.

## From Afterlight to a real building

[Afterlight](https://developers.openai.com/blog/building-afterlight-with-astra) used one drawing for the stained glass, the colour of the transmitted light and the projected pattern. Try the same relationship with documented tracery and glazing. For a real site check the sun direction, date and opening geometry. A picturesque light patch alone cannot establish the history of a window.

- **If daylight looks artificial**, trace it back to the opening. In the [Košice study](../../../../tools/square-cycles.py) lamps stand in for daylight behind an opaque shell. A test with a real aperture, reveals, surrounding masonry and glass can distinguish a modelling problem from a lighting problem. Compare bounce on and off with exposure fixed.
- **If a material looks convincing only from one angle**, move past it. Keep pigment, roughness, relief and transmitted light separable. Check the same motion after a change. A flickering reflection can come from two faces occupying the same space.
- **If performance limits detail**, retain an editable, high-resolution source. Experiment with instancing, level of detail, [clustered geometry](../../../../packages/renderer/g8-clusters.js), baked diffuse light or a path-traced reference. Decide what can be precomputed from what can move or change. Retest the silhouette, openings and shadows at the relevant distance.

See [Košice after 70 rounds](../../../../places/sk/localities/kosice/landmarks/ke-elisabeth/2026/retrospective.md) and [three Prešov exteriors](../../../../places/sk/localities/presov/README.md#focused-landmark-work). These are examples of how to diagnose trouble. Choose a different approach whenever it serves the reconstruction.
