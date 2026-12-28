# St Elisabeth · phases 5 and 6 of the 2026 study

[Brief and measurements](../brief.md) · [Source decisions](../../evidence.md) · [676 observations](../../../../../../../../evidence/collections/kosice/cathedral-review.tsv) · [Square](https://zborov-lab.bodikp.chatgpt.site/square.html) · [Photo Lab](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice)

[Continue to the five further rounds and current verdicts](rounds-2026.md)

**Hold for further work.** Use the scene for architectural comparison. The dates, visible differences and synthetic details below prevent a claim of photographic parity. The 2026 state remains provisional.

In the revised pass, the reviewers found visible synthetic details in all 54 outputs. Both renderers received partial resemblance on 24 of the 27 views. The [north relief](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11083245), [long west approach](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-WM-11395408) and [palace](https://zborov-lab.bodikp.chatgpt.site/square.html#palace) failed resemblance in both. The short tower roof also remains red despite the greyer later photographs.

The most useful next measurements are the pulpit offset from the crossing pier, a section through the organ screen and a profile of the shared stair. Check the [opposite aisle view](https://zborov-lab.bodikp.chatgpt.site/landmarks.html?town=kosice#KE-FM-335231) before changing any bay. Record the side chapel, crypt and bell access separately.

## How to read the review

A source reviewer checked 676 previews, covering 34 labelled sheets with selected enlargements and two additional English-name matches. KE-WM-99548118 looks down onto Hlavná. The memorial relief KE-WM-38406156 carries the Urban Tower tag but has no visible building context. The [searchable set](https://zborov-lab.bodikp.chatgpt.site/photos.html?town=kosice&set=Cathedral+%C2%B7+all+reviewed) includes historical depictions, duplicate editions, near misses, archive thumbnails and panorama posters. Each has its own observation. Several records can represent one exposure. Contact sheets cannot resolve inscriptions or establish hidden faces.

Two independent reviewers applied [judge v1](https://github.com/bodikp/zborov/blob/74e151dc2a5952c25253ab8ff8c67ee4ebb03f78/.agents/skills/reconstruct-landmark/references/judge-v1.md) to the exterior and setting, and the interior. They inspected all 61 image sources in the original landmark selection, plus 24 setting references. The 62nd image in the updated register, KE-WM-2960506, was checked in the full source review and identified as another church. The remaining eight entries are text or maps. The per-render tests cover the 19 image comparisons and eight scene views, each in two renderers. Sources without their own camera inform visible features only. No one-to-one match is claimed for all 676 records.

The reviewers received the short brief, source limits and unannotated frames without the builder’s verdicts. The two reserved obliques stayed out of fitting. They were available as images, so this is an independent visual comparison with stated exposure. The later review uses the same people and camera positions. Both passes used ordinary daylight and fixed closed portals.

- **Cycles** uses the whole square with a sky, sun, approximate indirect light and local lamps. Square frames are 1280 × 960 at 14 samples. Registered and estimated frames retain the uncropped photo aspect, initially 768 px wide at eight samples and then 704 px at six. Compare geometry at the same aspect. Fine surface differences can reflect sampling and denoising.
- **WebGL** uses offline WebGL2 captures of the live Photo Lab and square renderers at 768 px wide. Exterior views include grounds. Interior Photo Lab views retain the building and paving. Software fallback checks address operation only. No device frame-rate measurement or visitor release was made.

## What the full inventory adds

- KE-FT-24187 and KE-WM-49480839 repeat a stair composition. KE-WM-23230882 is a page of text. The 1866 drawings precede the rebuilt nave. Keep surviving details and publication dates separate.
- KE-WM-180760599 shows the detached Urban Tower. Its fencing, Advent decorations, excavation, projections, street traffic and visitors are evidence for particular occasions. Missing people, temporary works and street details in the model still count as differences.
- KE-DSA-30, KE-DSA-31 and KE-DSA-32 show the festive, Passion and Advent arrangements. The model uses the open festive wings. The painted cycles and alternate displays are unresolved.
- KE-WM-41185492 shows a gate with a hooded figure. KE-WM-11315009 shows a tight tower stair. KE-WM-41185465 shows the open stair at the gallery. None supplies a continuous section from the nave into the lower and upper rooms. KE-PANO-ZV gives a tower poster only.

## Additional evidence beyond the selected photographs

- The latest dated cathedral interiors in this set are from 19 December 2023. KE-WM-142794780 shows carved stalls with red seats beside an icon of two haloed figures. KE-WM-142796035 shows a gilded side altar with a white cloth, crucifix and flowers.
- In 2015 a dark covered font stood beside a painted triptych (KE-WM-41185482). In 2017 a portrait obscured part of the same painting (KE-WM-62832208). The Košice Martyrs altar cloth was green in September 2021 (KE-FM-335236) and white in April 2023 (KE-WM-131617370).
- The gilded episcopal chair has an open frame and a gold monogram on red (KE-WM-81480719). A separate civic seat has a dark wooden canopy and painted arms (KE-WM-11119222).
- A multilingual sign identifies the iron gate at the Rákóczi crypt (KE-WM-41185493). KE-WM-11355037 shows only part of the stair. Three tablets in pointed surrounds mark the bishops’ memorial bay (KE-WM-11119401). The connection between these spaces remains unclear.
- KE-WM-62785296 shows a small bell with a knotted rope beside tracery. A visitor stands under a bell on the timber gallery in 2021 (KE-FM-335218).
- Green mesh beside the north portal in 2007 (KE-WM-2484091) and white sheeting across the west entrance in 2011 (KE-WM-54777718) document separate works. The 2026 furnishings, public access and work zones remain unconfirmed.

## Phase 6 · revised model

Working tree on ce6f755. Scene input signature `bbdd63fa78e9`. The first comparison prompted physical changes to the clock, portal, chapel, street corners, pews, gallery, vaults, altar, stairs, crypt and bell frame. In an intermediate test the curved cap covered part of the clock and the lantern lost its openings. The revised housing and upper courses were checked again in the same photos.

### Exterior and setting · 2026 · independent review

The whole cathedral and its setting count, including people, paving, planting and temporary works. This pass covers the visible exterior. Rooms, the crypt and tower interiors need their own views. I treated closed doors as a test state. I ignored foreground occlusion for the masonry fit, checked the surroundings separately and discounted incidental colour casts, exposure and lens effects. The earlier images support specific features. Dimensions, finishes, sightlines and the 2026 street arrangement remain provisional.

I had seen the references, earlier studies and some superseded trials. I checked the restarted renders on the ce6f755 working tree for realism, inspected native details, then compared the relevant sources and finally the previous pass. The first eight pairs use fitted cameras at uncropped photo aspect. KE-WM-130153898 is an independent estimate withheld from fitting. The six named 4∶3 views are estimates. Cycles used 704 px width at six samples for the photo pairs and 1280 × 960 at 14 samples for the named views. WebGL2 rows refer to offline captures of the live renderer at 768 px width.

| View | Output | Realism | First visible clue | Resemblance | Evidence and uncertainty |
| --- | --- | --- | --- | --- | --- |
| KE-WM-192132 | Cycles | Fail | Identical blue glazing across two storeys. Red cap looks folded. | Partial | Porch and ridge align. The short tower has tall paired lights in place of stacked openings. |
| KE-WM-192132 | WebGL | Fail | Little darkening in the deep porch. Roof tile pattern shows inside the chapel arch. | Partial | Chapel overlaps less of the right side. The roof lacks horizontal bands and white crosses. |
| KE-WM-11372359 | Cycles | Fail | Solid teal chapel windows above blocky hedges. | Partial | Chapel arch and rose read. The gable lacks its paired openings and the ridge sits low. |
| KE-WM-11372359 | WebGL | Fail | Sharp tile edge against the white chapel wall. Fence barely shades the lawn. | Partial | Chapel stands on the correct side. The belfry loses its side detail and the street lacks the near lamp. |
| KE-WM-8189793 | Cycles | Fail | Black seam at left roof return. Thin repeated loops along the rail. | Partial | Porch projects correctly. The crossing needle rises much less above the gable. |
| KE-WM-8189793 | WebGL | Fail | Flat patchwork on the porch return against identical blue panes. | Partial | Tower and parapet order agree. The short tower lacks a lower tier of dark openings. |
| KE-WM-11119443 | Cycles | Fail | Centre rosette casts a detached shadow. Shields have thick slab edges. | Partial | Four bays and two shields agree. The hood loses its curved profile and inner cusps. |
| KE-WM-11119443 | WebGL | Fail | Angular pegs repeat under the rail. Stone joints cross the shields. | Partial | Four bays survive. Upper blind arches, shield crests and carved heads are missing. |
| KE-WM-11314642 | Cycles | Fail | Clock housings stick out like cylinders. Blank house ends frame the approach. | Partial | Three entrances and staggered towers read. Solid walls replace open arches beside the gable. |
| KE-WM-11314642 | WebGL | Fail | Faceted black cap and flat gold bands. Right windows wash into the wall. | Partial | Three doors align broadly. Short green cone replaces a tall dark spire, and the right pink frontage is lost. |
| KE-WM-11395408 | Cycles | Fail | Two plain boxes interrupt the street. Near shopfronts lack thresholds. | Fail | Continuous shops and the high pink right frontage end abruptly. A kiosk obscures part of the photo entrance. |
| KE-WM-11395408 | WebGL | Fail | Paper-thin roofs and a sharp shadow polygon on empty paving. | Fail | Tower order survives. The street opens to blank end walls below the photographed eaves. |
| KE-WM-192136 | Cycles | Fail | Black seam beside the left gable. Clock bodies project well beyond the cap. | Partial | Framing clips the crown. The lower side clock and deep stepped supports are absent. |
| KE-WM-192136 | WebGL | Fail | Checkerboard masonry ends at a white panel under the left roof. | Partial | Corner turret reads. The base lacks the buttresses visible clear of the 2004 works. |
| KE-WM-11083245 | Cycles | Fail | Rows of faceless figures. Black gaps at the centre joint above them. | Fail | Paired doors and two figures per lower jamb agree. Separate figures replace continuous relief scenes. |
| KE-WM-11083245 | WebGL | Fail | Stone courses cut through rigid figures. Flat door straps. | Fail | The crowded central relief becomes two rows of pegs. Circular loops replace cusps inside a square frame. |
| KE-WM-130153898 | Cycles | Fail | Hard green blocks below identical opaque chapel windows. | Partial | Chapel masks the right bays, but its main ridge falls just below the cathedral ridge. In the photo it rises above. |
| KE-WM-130153898 | WebGL | Fail | Tile pattern cuts into the chapel arch. Hedge sits on a level green sheet. | Partial | Chapel covers slightly less of the right side. Both buildings sit lower in this estimate. |
| square | Cycles | Fail | Roads end at a straight edge in grey space. Aisle roofs resemble brown sheets. | Partial | Roof crossing and chapel side agree. The roofscape stops short of the dense blocks on Mlynská. |
| square | WebGL | Fail | Hard-edged shadows cross an empty slab. Deep porch has little shade. | Partial | Staggered towers and crossing read. The streets lose their stepped roofs at the cut edge. |
| south | Cycles | Fail | Repeated dark window grids. Bench and lawn look cut from solid blocks. | Partial | Projecting porch and paired bays agree. The short tower lacks stepped openings and deeply carved edges. |
| south | WebGL | Fail | Bright inner porch wall and unshaded bench feet. Uniform mortar pattern. | Partial | Four bays and shields survive. Arch slopes are straight. Chapel is out of frame. |
| west | Cycles | Fail | Opaque green shop glass and blank signs. No handles or thresholds. | Partial | Lower shops at left and three portals agree. The pink and white right frontage becomes an unbroken cream wall. |
| west | WebGL | Fail | Dark panes repeat on both sides. Sharp shadow over uninterrupted tiny pavers. | Partial | Shops frame the approach. Street lamps and the transverse paving band are missing. |
| market | Cycles | Fail | Same three blocks repeat in the displays. A black wedge splits the curb at the yellow building. | Partial | Lower corner, four cream bays and three ochre bays agree. Hlavná 34 lacks its upper balcony. |
| market | WebGL | Fail | Opaque shops with repeated blank signs. Balcony barely shades the wall. | Partial | Colour order survives. Hlavná 36 loses its arched shops and 34 its curved upper pediments. |
| palace | Cycles | Fail | Identical pediments and five evenly spaced chimneys. Smooth brown gate slab. | Fail | Pink wall and balcony over arch survive. Hlavná 28 loses the raised crest and central ornament. |
| palace | WebGL | Fail | Paper-flat wall under the balcony. Bench casts little shadow on patterned paving. | Fail | Unbroken eaves erase the crest. The projecting left wing is unseen in this crop. |
| east | Cycles | Fail | Uniform dark shop glass and thin red awnings. Sharp black pavement seam at left. | Partial | The narrow blue house is in sequence. Hlavná 33 has one rectangular window per floor in place of three arched openings. |
| east | WebGL | Fail | Blank green fascias over identical doors. Little shadow beneath projecting balconies. | Partial | Hlavná 37 loses its painted oval. No upper side balconies on 31 and its canopy is split into four. |

**Additional checks and limits**

Cycles shows plausible reflected light on the shaded west approach and directional shadows below the porch rail. WebGL2 preserves broad shadows but loses much of the contact under small projections. In both, abrupt changes in block colour at corners compete with the carved detail. There is little wear at ledges and feet, and glazing barely changes with the view. The figures look deliberately simplified. The black seams at the gable and north portal are separate defects.

I used the following source checks from both passes. The street and elevated views are small catalogue previews. They do not establish exact scale, occupancy or current tenants.

- KE-WM-23233798 is an 1866 plan, excluded from current geometry. The 2002 and 2004 views precede the 2010 porch and street pairs. Trees and works obscure portions in 2004. The 2010 west views show people and a dark or open entrance. The 2016 reserved view shows hoarding and dense planting. Its framing limits height inferences. The clear rendered streets leave crowds and works untested for 2026.
- KE-WM-192154, KE-DSA-18 and KE-DSA-20 show the curved cap, recessed white dial, gilded scrolls and open lantern. KE-DSA-37 confirms open arches beside the west gable. KE-WM-11314727 and KE-WM-64118197 show overlapping, round-ended tiles, horizontal zigzags and white crosses. Module sizes remain uncertain.
- KE-WM-10916088 and KE-WM-11119484 show stepped supports and deep reveals. KE-WM-11118762 and KE-WM-11118773 distinguish the crowded north relief from the tall framed west relief. KE-WM-11118786 shows south vault ribs meeting a pendant. Too little of that underside shows to judge the carving. No figures identified.
- KE-WM-1005237 (2006), KE-DSA-23 (undated) and KE-WM-198025179 (August 2026) support the chapel arch, rose and framed door with flanking niches. The last also shows gateposts and a paved path. KE-WM-180760604 (December 2025) shows a pale west centre over dark bands. The short tower roof looks grey in the later views, closer to KE-DSA-23 than the rusty red in 2004 and 2010. Its present finish needs checking.
- KE-WM-10959273 and KE-IM-74111 (2010) support the roof junctions and Mlynská street blocks. KE-WM-99548774 (2015) shows banded paving on Alžbetina.
- Market sources were KE-WM-198134030 (August 2026), KE-WM-43630802, KE-WM-44141739, KE-WM-48787420 and KE-WM-51348100. The stacked balconies persist across dates. The plaque at 32 is unresolved. Palace sources were KE-WM-48773863, KE-WM-131443838 and KE-WM-48788195. The adjoining white house is outside the crop. East sources were KE-WM-44139084, KE-WM-62880153, KE-WM-62880868 and KE-WM-131204009. The oval at 37 appears in 2017 and 2023.
- Additional Hlavná previews from 2015–2016 show individual cornices, corner balconies, café furniture and awnings. KE-WM-43626626, KE-WM-43627124, KE-WM-43673296, KE-WM-43828408, KE-WM-44155257, KE-WM-48731543, KE-WM-48732318, KE-WM-48788014, KE-WM-48788481 and KE-WM-49009909 lack matching close views. Scaffolding at 46 is date-specific.

**Changes since the first review**

I compared all 30 frames with the working tree on d531dce. In both outputs the clock marks stay inside the rim and the white dial is clear. The north portal now has two lower figures per jamb. The chapel arch and rose, four arched bays with paired shields at the south porch and shopfronts in west improve resemblance. The wider KE-WM-11395408 still exposes the abrupt street ends.

**Regressions and limits**

The clock bodies now protrude like drums against the sky in square and KE-WM-192136. The chapel belfry gains front openings but its visible side becomes blank in KE-WM-11372359. New shields look excessively thick from below. Camera framing and broad light direction look stable. The change from 768 px and eight samples to 704 px and six for the Cycles photo pairs limits sharpness comparisons. The market, palace and east views show little visible change. The live palace and east files are identical to the earlier captures.

**Priorities**

1. Replace the rows of figures with connected relief scenes and deepen the cusped frames. Check the panel shadows in KE-WM-11083245 and the curved hood and shield edges in KE-WM-11119443 and KE-WM-8189793.
2. Recess the dials into shaped hoods, divide the short tower openings and complete the chapel gable. Check the clock silhouette in KE-WM-11314642 and KE-WM-192136. Compare chapel overlap in KE-WM-11372359 and reserve KE-WM-130153898 for an independent check.
3. Continue the west street and model individual openings, balconies, lamps and paving bands. Check street continuity in west and KE-WM-11395408. Test window reflections and contact shadows in market and east in both renderers.

### Interior review · 2026 · revised

Working tree on ce6f755. The whole setting counts. These interior views include scrutiny of fittings, visitors and temporary changes. Historical views are context. Bay dimensions, levels, access and the 2026 furnishing and display states remain provisional. I discounted flash and colour casts and ignored watermarks for fitting. I had seen the sources and earlier versions before reviewing these images.

The first five cameras are fitted. The rest are estimated, including the reserved WM-41185467 oblique and both wide views. Doors stay shut. I inspected the new images and native details before comparing each with the applicable source. I compared previous and current outputs last. Registered Cycles images are 704 px wide at six samples. WebGL is 768 px wide and wide Cycles is 1280 × 960 at fourteen samples.

| Image | Output | Realism | First clue | Resemblance | Evidence or limit |
| --- | --- | --- | --- | --- | --- |
| KE-FM-335231 | Cycles | Fail | Hollow black sleeve ends in the oval. Credible bounce on the aisle. | Partial | Correct pulpit side. The Child appears on the left of the hanging figure in this view, opposite the photograph. |
| KE-FM-335231 | WebGL | Fail | The hanging figures merge into flat glare. Almost no shadow meets the pew feet. | Partial | Right pulpit and gallery agree. The squat canopy and steep stair lose the carving. |
| KE-FM-335233 | Cycles | Fail | Flat gold circles line the case. Faint floor sheen and convincing pew shadows. | Partial | Three arch heads align. The side bays look shallow beneath flat soffits. |
| KE-FM-335233 | WebGL | Fail | The foreground is a matt tile grid. Both bench blocks appear weightless. | Partial | Three arch heads agree. Open floor occupies the foreground in place of pews and a chair. |
| KE-WM-62898223 | Cycles | Fail | Matt, pointed pipe ends and repeated gold hoops. Deep shadows in the passage. | Partial | Twin spires and the opening agree. Almost no lower glass rises above the rail. |
| KE-WM-62898223 | WebGL | Fail | Chalky vertical strips for pipes. The vault ribs bend at sharp angles. | Partial | Void and twin spires agree. The window’s lower head is nearly hidden by the rail. |
| KE-WM-43599052 | Cycles | Fail | Black seams trace the arch heads. The central pipes look like chalk sticks. | Partial | The gallery lacks raised carved gables. Too much lower glass shows at this angle. |
| KE-WM-43599052 | WebGL | Fail | Identical rings line the spires. The gallery tracery looks paper thin. | Partial | Bright glass replaces masonry just over the rail. No glass shows above the middle pipes. |
| KE-WM-43591043 | Cycles | Fail | Conical pulpit spikes and heavy black gaps around the side arches. | Partial | Correct left pulpit. The hanging oval is hard to distinguish behind the chandelier. |
| KE-WM-43591043 | WebGL | Fail | Blocky pew ends with flat stamped patterns. Right pier washed white in even light. | Partial | Left pulpit agrees. The patterned glazing lacks the tall bands of saturated colour. |
| KE-WM-41185467 | Cycles | Fail | Identical figures line the basket. The bench ends have no visible wear. | Partial | The stair runs the right way. Plain rings replace the pierced rail, even allowing for the camera offset. |
| KE-WM-41185467 | WebGL | Fail | Flat bright lamp drops and unshadowed benches. Pulpit saints look like pegs. | Partial | Right pulpit and arches agree. The estimated camera places the organ centrally and crops the canopy. |
| KE-WM-81303443 | Cycles | Fail | Thin vault edges stop above dark strips. Ribbons bend like rods. | Partial | Raised middle tomb and shield agree. The other lids have flat bevels in place of curves. |
| KE-WM-81303443 | WebGL | Fail | Gear-shaped flowers and ruler-straight ribbons. No contact shade beneath the wreath. | Partial | Higher central tomb agrees. Small irregular paving replaces large diagonal squares. |
| KE-FM-335215 | Cycles | Fail | The left bell glows blue underneath. Unjointed black bars cut across the view. | Partial | Relative bell heights agree. Sparse rigging and a different view of the rear wall. |
| KE-FM-335215 | WebGL | Fail | Faceted blue bell lip at left. The black braces merge at crossings. | Partial | Smaller bell high on the left. The frame lacks dense overhead timbers and yokes. |
| KE-FM-335230 | Cycles | Fail | Peg figures hover in the central niches. The same pairs repeat on the wings. | Partial | Panel count, Child and sceptre agree. The close crop hides the steps. |
| KE-FM-335230 | WebGL | Fail | Faceless figures repeat on the wings. Flowers look cut from paper. | Partial | Correct open grid and central group. The free altar lacks its offset curved support. |
| KE-WM-11314964 | Cycles | Fail | Black holes flank the middle slab. Block joints cross the treads. | Partial | Both turns and pointed edges read. The central cross step and pierced parapet remain unclear. |
| KE-WM-11314964 | WebGL | Fail | Thick angular bands cross new-looking tiled slabs. A gap exposes the floor. | Partial | Both turns and pointed edges read. There is no clear straight tread between opposite points. |
| nave | Cycles | Fail | Dark slots cut both side arches. A thin rib hangs below the left vault. | Partial | Left pulpit agrees. Its small dark fence stands clear of the support. |
| nave | WebGL | Fail | The same glass pattern covers both aisles. Little shadow below the benches. | Partial | Left pulpit agrees. A solid support replaces open arches behind ironwork. |
| organ | Cycles | Fail | Open gold loops on the canopy edge at upper right. Angular chandelier drops. | Partial | Pulpit side agrees. The lamp masks the pipes from this position. |
| organ | WebGL | Fail | Angular lamp drops and a blank brown canopy underside at upper right. | Partial | The pulpit reverses correctly. The wide view leaves fewer pews and much more clear floor. |

**Source checks retained from the first inspection**
IDs omit KE- here. FM photographs come from one 2021 visit at 683 × 1024 except the 1200 × 800 bell frame. Paired WM views date to 2015 except 62898223 (2017), 81303443 (2019) and 11314964 (2010). DSA plates are undated.

- HU-1376045 and HU-1235681, catalogued in 1908 and 1911, show the opposing axes in small previews. WM-11119311 and WM-11119092 (2010), WM-43598855 (2015) and WM-82658971 (2019) show curved, moulded ribs and crossing diamonds. Sections are unmeasured.
- WM-192143 and WM-192168 (2004), DSA-07 and DSA-09 support the hanging oval, chandelier, polished paving and loose chairs with red cushions. The hanging group faces both ways in the evidence. Visitors, posters and electronic signs in the 2015 and 2021 views are absent here. Their 2026 arrangement is uncertain.
- WM-41185457 (2015), FM-335234, FM-335235 and WM-131361300 (2023) show open supports behind ironwork and a patterned canopy underside. WM-43674207 (2015) and DSA-26 distinguish the linked gallery arches from the pierced, gilded case.
- WM-43587403 (2015) shows the curved free altar. DSA-30 shows the festive Elizabeth cycle. No output shows the wider Passion grid of 8 × 3 in DSA-31 or the red Advent grid of 4 × 3 in DSA-32. The caption gives seasons. It does not establish a 2026 date.
- WM-11355024 (2010) looks past the cross and figures. It cannot verify the five shared steps. FM-335213 shows deep windows and a boarded landing with a visitor. Its level relative to the bells is unresolved.
- WM-11243155 (2010) confirms the central shield and moulded bases, with different offerings. WM-11119496 (2010) and WM-41185492 (2015, 330 × 497 preview) show an iron gate beside a hooded figure. No paired view verifies that entrance or the route to the tombs.

**Gains since the first review**
I compared all twelve previous views in both outputs. Loose pew loops have gone, especially in WM-41185467 and the wide organ view. Side arches replace square lintels in FM-335231. The organ passage shows more wall. The bell frame gains feet, the retable gains the Child and sceptre, and the crypt gains a continuous central vault and shield. The paired stair now reads as two pointed turns, enough for Partial resemblance.

**Regressions and remaining limits**
The crypt floor loses the large diagonal squares. The central stair points make gaps beside the slab more conspicuous. Some pew ends now read as flat panels. Black slots still flank the side arches in both wide Cycles views.

**Framing and light**
The camera positions are unchanged. The wide chandelier overlap and the cropped oblique canopy still depend on the viewpoint. Cycles gives soft aisle reflections and stronger contact shade. WebGL washes out the hanging group. The decrease from 768 px and eight samples to 704 px and six in registered Cycles can soften fine edges.

**Priority tests**

1. Join the stair slabs and give the shared treads worn stone nosings. Check WM-11314964 for a continuous path and inspect from the opposite turn for views through the treads.
2. Reconcile the organ passage and window sill. A small arc of lower glass should appear in WM-62898223 and give way to masonry in WM-43599052. Check the gallery and case independently.
3. Model the hanging group from both sides, including drapery and visible hands. Check the Child against FM-335231 and DSA-07. Inspect WM-43591043 for overlap with the chandelier and confirm WebGL retains detail.

## Phase 5 · first comparison

Working tree on d531dce, before the fixes above. These findings belong to the first set of frames. They remain here to show which problems the second pass addressed.

### Exterior and setting · 2026 · independent review

The whole cathedral and its setting count, including paving, neighbours, planting, people and works. This review covers the visible exterior. Rooms, tower interiors and the crypt cannot be judged here. Closed doors are a test state. Earlier views document specific features and earlier states. Neither a clear street in one photo nor scaffolding in another establishes the 2026 arrangement. Occlusion limits masonry checks. I disregarded incidental exposure, colour casts and lens effects. Camera estimates, dimensions, finishes and temporary arrangements remain provisional.

I saw the brief before the images. I inspected current frames first for realism, then compared the relevant photographs, then checked previous renders. No prior exposure to these images before this review. The first eight pairs use fitted cameras at the uncropped photo aspect. KE-WM-130153898 is a separate estimate withheld from fitting. The six named views are estimated at 4:3. WebGL2 rows refer to offline captures of the live renderer. No result transfers between outputs.

| View | Output | Realism | First visible clue | Resemblance | Evidence and uncertainty |
| --- | --- | --- | --- | --- | --- |
| KE-WM-192132 | Cycles | Fail | Identical blue glazing across both storeys. Red cap looks folded. | Partial | Porch and ridge line up. Short tower has broad windows in place of narrow split openings. |
| KE-WM-192132 | WebGL | Fail | Little darkening inside the deep porch. Clock marks spill into sky. | Partial | Right chapel overlaps less. The roof loses its horizontal bands and white crosses. |
| KE-WM-11372359 | Cycles | Fail | Blank ring on chapel wall. Bushes look like cut blocks. | Fail | Chapel stands on the correct side but lacks the huge stone arch and glazed gable. |
| KE-WM-11372359 | WebGL | Fail | Chapel glass looks like solid teal inserts. Fence and hedge barely meet the lawn. | Fail | Low chapel ridge and plain rectangular belfry opening replace a tall, pointed, articulated front. |
| KE-WM-8189793 | Cycles | Fail | Repeated thin loops along the rail. Smooth blue panes meet sharp stone edges. | Partial | Porch projects correctly in front. The crossing needle rises much less above the gable. |
| KE-WM-8189793 | WebGL | Fail | Flat patchwork on the porch return. Repeated pale window outlines. | Partial | Tower and parapet order agree. The dark split tower opening and deep window recesses are lost. |
| KE-WM-11119443 | Cycles | Fail | Two thin rosettes cast complete detached shadows above the arch. | Fail | Hanging shields become open loops. Four bays survive but the upper cusps and crenellations disappear. |
| KE-WM-11119443 | WebGL | Fail | Flat grey pane above a row of angular pegs. Little depth under the rail. | Fail | Straight slopes replace the curved hood. Paired shields and deep layered arcades are absent. |
| KE-WM-11314642 | Cycles | Fail | Black blot in clock centre. Blank house ends frame the approach. | Partial | Three entrances and staggered towers read. Open side arches beside the gable become solid walls. |
| KE-WM-11314642 | WebGL | Fail | Dial numbers extend beyond the cap. Right windows wash into the wall. | Partial | Three doors align broadly. Short green cone replaces a tall dark spire, and the right pink frontage is lost. |
| KE-WM-11395408 | Cycles | Fail | Two plain boxes interrupt the street. No thresholds on the near houses. | Fail | Continuous shops and the high pink right frontage end abruptly. A kiosk hides part of the photo entrance. |
| KE-WM-11395408 | WebGL | Fail | Paper-thin roofs and a sharp shadow polygon on empty paving. | Fail | Tower order survives. The street opens to blank end walls below the photographed eaves. |
| KE-WM-192136 | Cycles | Fail | Sharp black seam under the left roof. Thin clock rims stand clear of the cap. | Partial | Tower corner is close. Framing cuts off its crown, while the lower side clock and stepped supports are missing. |
| KE-WM-192136 | WebGL | Fail | Uniform checkerboard masonry ends at a white panel beside the left gable. | Partial | Corner turret reads. Slab-like base lacks the projecting buttresses visible clear of the 2004 works. |
| KE-WM-11083245 | Cycles | Fail | Repeated faceless figures above both doors. Black gaps along the centre seam. | Fail | Two closed doors and stepped outline agree. Rows of separate figures replace continuous carved reliefs. |
| KE-WM-11083245 | WebGL | Fail | Stone courses cut through identical rigid figures. Flat door straps. | Fail | Three lower figures per jamb where two are visible. Pointed door heads lose the square frame and cusps. |
| KE-WM-130153898 | Cycles | Fail | Hard green blocks below the chapel. Featureless wall around its ring. | Partial | Chapel masks the right bays, but its main ridge falls below the cathedral ridge. In the photo it rises above. |
| KE-WM-130153898 | WebGL | Fail | Solid teal chapel panes. Tile pattern runs over the gable face. | Partial | The chapel overlaps slightly less of the right bays. Both buildings sit lower in this estimated frame. |
| square | Cycles | Fail | Roads stop at a straight edge in grey space. Aisle roofs look like flat brown sheets. | Partial | Roof crossing and chapel side agree. Roofscape beyond the tower stops short of the dense blocks on Mlynská. |
| square | WebGL | Fail | Hard-edged shadows across an empty slab. Nearly shadowless porch beneath the gable. | Partial | Staggered towers and crossing read. Stepped roofs and street continuity disappear at the cut edge. |
| south | Cycles | Fail | Identical dark window grids. Bench and lawn look newly cut from solid blocks. | Partial | Projecting porch and two lower bays on either side read. Short tower lacks the narrow upper opening and carved edges. |
| south | WebGL | Fail | Bright inner porch wall and unshaded bench feet. Uniform mortar pattern. | Partial | Four bays below the central window survive. The arch loses its curved rim and shields. Chapel is out of frame. |
| west | Cycles | Fail | Long rows of dark windows reach the ground with no entrances on either side. | Fail | Three church portals remain, but the shop-lined approach and pink-and-white right side have become blank residential rows. |
| west | WebGL | Fail | Flat dark glazing in repeated cream walls. Sharp shadow over uninterrupted tiny pavers. | Fail | No shop entrances, street lamps or transverse paving band along the approach. |
| market | Cycles | Fail | Same three blocks repeat in the displays. Black wedge splits the curb at the yellow building. | Partial | Lower corner, four cream bays and three ochre bays agree. Hlavná 34 lacks its upper balcony. |
| market | WebGL | Fail | Opaque shops with repeated blank signs. Balcony barely shades the wall. | Partial | Colour order survives. Hlavná 36 loses its arched shops and 34 its curved upper pediments. |
| palace | Cycles | Fail | Identical pediments and five evenly spaced chimneys. Smooth brown gate slab. | Fail | Pink wall and balcony over arch survive. Hlavná 28 loses the raised crest and projecting left wing. |
| palace | WebGL | Fail | Paper-flat wall under the balcony. Bench casts little shadow on patterned paving. | Fail | Unbroken roofline erases the central crest. The rounded corner with arched shops is flattened. |
| east | Cycles | Fail | Uniform dark shop glass and thin red awnings. Sharp black pavement seam at left. | Partial | Narrow blue house is in sequence. Hlavná 33 has one rectangular window per floor in place of three arched openings. |
| east | WebGL | Fail | Blank green fascias over identical doors. Little shadow beneath projecting balconies. | Partial | Hlavná 37 loses its painted oval. No upper side balconies on 31 and the canopy is split into four. |

**Checks and limits**

Cycles gives credible sunlight beneath the porch rail and reflected light in the shaded west approach. WebGL2 keeps the large ground shadows but often loses contact under small projections. In both, modular stone colour changes abruptly at corners, with little weathering at ledges or bases. Glazing rarely changes with the view. The angular figures and thin repeated mouldings look stylised. The black seams and projecting clock marks are separate defects.

- KE-WM-23233798 is an 1866 plan, excluded from present geometry. The dated south and west pairs span 2002–2010. Trees and temporary works mask parts of the 2004 views. The 2010 west views show an occupied street and a dark or open entrance. The 2016 reserved view includes hoarding and dense planting. Its vertical offset limits any height inference. No current crowd, door schedule or work zone is established.
- KE-WM-192154, KE-DSA-18 and KE-DSA-20 show a curved cap, recessed white dial, Roman numerals inside the rim and gilded scrolls. KE-DSA-37 shows open arches beside the west gable. KE-WM-11314727 and KE-WM-64118197 show overlapping round-ended tiles, white crosses and horizontal zigzags. Tile size is uncertain.
- KE-WM-10916088 and KE-WM-11119484 show sharply stepped supports and deep reveals. KE-WM-11118762 and KE-WM-11118773 distinguish the crowded north relief from the tall framed west relief. KE-WM-11118786 shows south vault ribs meeting a pendant. Too little of this underside shows to judge the carving. No figure identifications assumed.
- KE-WM-1005237 (2006), KE-DSA-23 (undated) and KE-WM-198025179 (August 2026) confirm the chapel's deep arch, dark rose, framed door and two niches. The last also shows gateposts and a paved path. KE-WM-180760604 (December 2025) shows the pale west centre above dark bands and a person at the doorway. The rendered stone variation misses those broad zones.
- KE-WM-10959273, KE-IM-74111 and KE-WM-99548774 support the roof junctions, dense street blocks and banded west paving respectively. These and the street views below are small previews. No survey scale, exact sightline or current tenant is established.
- For the market I checked KE-WM-198134030 (August 2026), KE-WM-43630802, KE-WM-44141739, KE-WM-48787420 and KE-WM-51348100. The stacked balconies persist across dates. The plaque at 32 is not resolved. For the palace I checked KE-WM-48773863, KE-WM-131443838 and KE-WM-48788195. The steps and garden appear in a wider view. The adjoining white house is outside this crop. For the east row I checked KE-WM-44139084, KE-WM-62880153, KE-WM-62880868 and KE-WM-131204009. The oval at 37 appears in 2017 and 2023.
- Additional Hlavná previews from 2015–2016 show individual cornices, corner balconies, café furniture and awnings. KE-WM-43626626, KE-WM-43627124, KE-WM-43673296, KE-WM-43828408, KE-WM-44155257, KE-WM-48731543, KE-WM-48732318, KE-WM-48788014, KE-WM-48788481 and KE-WM-49009909 lack matching close views. The scaffolding at 46 is date-specific.

**Change from previous frames**

Across the eight fitted Cycles pairs and six square cameras, finer roof patterning, a distinct dark chapel lattice, gable ribs and north portal canopies improve separation. Patchy masonry overwhelms the lighter wall areas, and the hanging loops are more conspicuous. Little changed on the market, palace or east frontages. Framing and broad shadows look stable. The earlier fitted images were only 480 px wide, so extra sharpness alone is inconclusive. The two earlier exterior WebGL2 examples, KE-WM-192132 and south, confirm the roof and porch changes and the more distracting stone contrast. No prior reserved view or other exterior WebGL2 comparison was supplied.

**Priorities**

1. Rebuild the portal reliefs and curved mouldings with attached shields, distinct figures and real recesses. Check the shadow under the south rail in KE-WM-11119443 and KE-WM-8189793, then the jamb count in KE-WM-11083245.
2. Restore the short tower openings, curved clock cap, banded roof and chapel front. Keep numerals inside the rim in KE-WM-11314642 and KE-WM-192136. Check chapel overlap in KE-WM-11372359 and use KE-WM-130153898 only as an independent test.
3. Continue the west street and restore individual shop openings, balconies, paving bands and lamps. Test continuity in west and KE-WM-11395408, then compare shop reflections and contact shadows in market and east across both renderers.

### Interior review · 2026

The whole setting counts, including furnishings, visitors and temporary changes. This review covers the rebuilt interior. Bay dimensions, levels, access, movable objects and the 2026 display remain provisional. I treated the old views as context, ignored watermarks for fitting and discounted flash and colour casts.

I judged each new image at viewing size and checked details at native resolution before comparison. Some sources and live images were familiar before Cycles. I checked prior renders last. The first five cameras are fitted. The remaining views are estimates, including the reserved oblique WM-41185467 and two wide views. Doors are fixed shut. FM images come from one 2021 visit. Paired WM views date to 2015 except 62898223 (2017), 81303443 (2019) and 11314964 (2010).

| Image | Output | Realism | First clue | Resemblance | Evidence or limit |
| --- | --- | --- | --- | --- | --- |
| KE-FM-335231 | Cycles | Fail | Faceted red figure in the oval. Soft bounce on the paving. | Partial | Pulpit side agrees. The high carved canopy becomes a short cluster of spikes. |
| KE-FM-335231 | WebGL | Fail | The glowing peg in the oval has a flat robe. Pew feet cast almost no shadow. | Partial | Right pulpit and three arches agree. The canopy is squat and the stair too steep. |
| KE-FM-335233 | Cycles | Fail | Flat gold rings on the organ and toy figures below. Credible contact under the pews. | Partial | The arch heads align. Shallow side bays lack the inner vaults. |
| KE-FM-335233 | WebGL | Fail | Repeated matt tiles. Almost no shadow under the benches. | Partial | Gallery height agrees. Missing near pews and a chair may partly reflect camera distance. |
| KE-WM-62898223 | Cycles | Fail | The pipes are chalky cylinders with pointed ends. The vault ribs kink at the crown. | Partial | The spire spacing is close. The window climbs too high behind the passage. |
| KE-WM-62898223 | WebGL | Fail | The pipes look like uniform pale strips. Black cones carry identical gold hoops. | Partial | Twin spires and a central void agree. Glass fills too much of the passage. |
| KE-WM-43599052 | Cycles | Fail | Angular yellow vault ends flank the organ. Black seams trace the lower arch heads. | Partial | The passage has depth. The case lacks gilded tracery and the gallery lacks rising gables. |
| KE-WM-43599052 | WebGL | Fail | Four thin rings repeat across the gallery. The pipe mouths read as painted triangles. | Partial | The case opens at centre. Bright lower glass shows where the photograph has pale masonry. |
| KE-WM-43591043 | Cycles | Fail | A cluster of cones caps the left pulpit. Two loose loops hang beside the right pews. | Partial | The pulpit reverses correctly. Its base is solid and the patterned glass lacks the tall coloured bands. |
| KE-WM-43591043 | WebGL | Fail | Floating loops beside the right pews. Altar figures look cut from card. | Partial | Left pulpit agrees. The oval is lost against the chandelier. |
| KE-WM-41185467 | Cycles | Fail | Identical peg figures occupy the pulpit. Plain rings meet a knife-thin stair rail. | Partial | West arches and right pulpit agree. The camera crops the soundboard and the stair lacks its open arches. |
| KE-WM-41185467 | WebGL | Fail | Pew loops hang clear of the wood on both sides. The canopy has a blank underside. | Partial | The stair faces the right way. The camera puts the organ near centre and clips the canopy. |
| KE-WM-81303443 | Cycles | Fail | The white vault hangs over dark strips. Ribbons bend like rods. | Partial | Three principal tombs agree. A flat ceiling strip interrupts the pointed vault. |
| KE-WM-81303443 | WebGL | Fail | The flowers look like flat gears. Straight ribbons stick out from the lids. | Partial | The raised centre and ribbons agree. Curved lids and the carved shield become masonry boxes. |
| KE-FM-335215 | Cycles | Fail | The rear brace floats above its shadow. Faceted bell rims. | Partial | Relative heights agree. The central window may reflect the camera angle. Sparse rigging. |
| KE-FM-335215 | WebGL | Fail | The left bell has a faceted blue interior. Flat black braces cross without visible joints. | Partial | Smaller bell high on the left. The frame lacks the dense overhead yokes and timberwork. |
| KE-FM-335230 | Cycles | Fail | Faceless figures hover in flat niches. Repeated loops replace draped fabric and carving. | Partial | Open layout agrees. The centre lacks the Child. The close crop cuts off the steps. |
| KE-FM-335230 | WebGL | Fail | Faceless figures repeat across flat red panels. The foreground altar looks built of bricks. | Partial | Six scenes per wing and three niches agree. The free altar loses its curved support. |
| KE-WM-11314964 | Cycles | Fail | A black gap opens at bottom centre. Identical masonry courses run across the slabs. | Fail | Rectangular platforms replace the pointed shared treads. The far parapet is solid. |
| KE-WM-11314964 | WebGL | Fail | The central slabs have paper edges and no contact shade. Block joints cross tread edges. | Fail | Two turns survive. A square landing and a void replace the interlocking pointed treads. |
| nave | Cycles | Fail | Dark slots flank the side arches. Thin ribs separate from the yellow vaults. | Partial | The upper pulpit is on the left. The altar loses its tall pierced silhouette. |
| nave | WebGL | Fail | Little light falloff in side aisles. Detached pew loops at the crossing. | Partial | Left pulpit agrees. A solid base replaces open arches behind ironwork. |
| organ | Cycles | Fail | Blank canopy overhead and faceted chandelier drops. Thin loops hang off both pews. | Partial | The right pulpit agrees. Its large stair rings lack the smaller carved cusps. The lamp masks most pipes. |
| organ | WebGL | Fail | Faceted lamp drops and a blank canopy underside at upper right. | Partial | Right pulpit and three arches agree. Less seating than either west photo. |

**Additional sources inspected**
All IDs here have the KE- prefix. Historical images are small catalogue copies. DSA plates are undated. The FM files are 683 × 1024 except the 1200 × 800 bell view.

- HU-1376045 and HU-1235681, catalogued in 1908 and 1911, already show the pulpit reversing sides. Their furnishings cannot date the target.
- WM-11119311 and WM-11119092 (2010), WM-43598855 (2015) and WM-82658971 (2019) show moulded ribs, crossing diamonds and a radiating east end. Oblique details leave the sections uncertain.
- WM-192143 and WM-192168 (2004) and DSA-07 and DSA-09 support the oval, tiered chandelier, polished paving and loose red seats. The Madonna and Child face the viewer on both axes. The 2015 and 2021 visitors, electronic sign and posters have no established 2026 arrangement.
- WM-41185457 (2015), FM-335234 and FM-335235 (2021) and WM-131361300 (2023) show carved panels, a pierced stair, open support arches behind ironwork and a patterned canopy underside. WM-43674207 (2015) and DSA-26 separate the gallery’s linked cusps from the organ’s pierced wood and silver pipes.
- WM-43587403 (2015) confirms the curved free altar. DSA-30 shows the festive Elizabeth cycle with statues. The supplied renders lack the Passion grid of eight columns by three in DSA-31 and the narrower red Advent grid of four by three in DSA-32. The caption explains the seasons. A particular 2026 display is unverified.
- WM-11355024 (2010) looks past the back of the cross and figures. It cannot verify the stair profile or the reported five shared steps. FM-335213 (2021) shows a person on a boarded landing with deep window reveals. Its level relative to the bells is unresolved.
- WM-11243155 (2010) confirms moulded tomb bases and a shield, with different offerings. WM-11119496 (2010) and WM-41185492 (2015, 330 × 497 preview) show an iron gate beside a hooded figure and steps. No view verifies the connection to the tombs.

**Earlier frames**
Across the five fitted Cycles pairs and both wide views the diagonal paving, suspended fittings and deeper organ passage improve recognition. The new lamp obscures much of the case in the wide organ view. The east glass loses its distinct coloured bands in both outputs. Pew loops now stand clear of the wood. The wider run of visible pews in WM-43591043 partly reflects reframing, and the brighter right pier in WebGL is a lighting change. Previous live comparisons were available only for WM-43591043 and nave here. There were no earlier estimates.

**Priority tests**

1. Seat the carvings on the curved pew ends and recover contact and floor sheen. Inspect against the paving at the crossing in WM-43591043 and WM-41185467.
2. Join the vault webs and ribs at each capital. Check for black slots in both wide views and a continuous spring into the walls in WM-81303443.
3. Rebuild the pointed shared treads and pierced parapet in WM-11314964. Check continuity from both turns at a second angle before claiming access.
