---
revision: null
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Košice · Hlavná · assembly check

[Target](target.md) · [Survey](../../../../places/sk/localities/kosice/hlavna.md) · [Needs](asset-needs.md) · [Evidence](evidence.json)

Builder check of the Lab route. No independent visitor assessment. Open `square.html?walk=hlavna` in the local Lab. Select a stop, use Walk, pause, turn around and move the distance slider. Choose **Walk freely** at the current distance, then use WASD, arrows or the touch pad. Drag to look around. **Back to route** restores the saved station. The separate Cathedral square link preserves the earlier circuit, study views and interior.

The [route test](../../../../tests/kosice-hlavna.test.js) samples the 2.17 km round trip every 25 cm. Three 32 cm radius spheres at 0.62, 1.14 and 1.66 m above the profile check the emitted triangles outside the tree layer. Tree and lamp positions have separate horizontal checks. The initial line passed through the northern tree rows and grazed metalwork near Mlynská and Hlavná 23. The revised line clears these samples. The shared [pedestrian controller](../../../../packages/renderer/street-ground.js) rasterises built surfaces into 10 cm cells. The test also moves a body in steps of at most 4.5 cm following the whole centreline in both directions. Trunks use their placement centres. Check crossfall, overhead foliage and the edges of planted beds separately. Side passages, every possible crossing and cathedral entry remain unverified.

The southern approach shows repetitive windows and too much uniform pavement. The northern turn gained an opposite frontage after a first pass exposed a bare horizon. Peripheral buildings are still missing. Reference angles used while building cannot establish independent accuracy. Compare ordinary houses and both ends again at street scale before scoring the visit.

## Chapel garden

Builder check in the Lab world viewer, full WebGL on Chromium with reduced motion at 560 × 364. Use `KE-park [33.8,1.69,41.3,44.7,1.18,32.6,52]` for the free inspection pose. Compare `fb868813`, the grass change at `6dbdd0f5` and the revised canopy at `035bc203`.

The [2004 south view](https://commons.wikimedia.org/?curid=192132) had led to colouring all three trees burgundy. The [west](https://commons.wikimedia.org/?curid=198025179) and [south](https://commons.wikimedia.org/?curid=198025178) photos taken on 22 August 2026 both show low green foliage. They informed the revision. The three [plan positions](../../../../places/sk/localities/kosice/plan.js) remain fixed. The shared urban planter uses estimated heights of 3.65–4.1 m and crown spans of 3.5–3.65 m here.

The green area stays below more of the cathedral windows and the gate remains visible. Gaps under the foliage are still large. The planted island also looks greener than the west photograph. The different angles limit conclusions about the gate alignment and trunk positions. See [public space and entry](asset-needs.md#public-space-and-entry).

Independent stills check by `four_town_eyes` (Codex, Visit judge v2, first review of this change). Keep the lower green crowns and the open view through the gate. Three slender trunks remain too exposed. Fit the west and south views before deciding whether the planting needs broader crowns, lower branches or an understory.

## Northern street and gardens · builder inspection

On the Hlavná walk use the eight additional choices after the walking route stops. These are free viewpoints, without a photographic fit. They share their [positions](../../../../assets/scenes/hlavna-walk.js) with the visitor. Select a view, walk freely or use the distance slider to rejoin the route.

I compared draft Cycles views with the [street survey](../../../../places/sk/localities/kosice/hlavna.md). The first positions hid the gate at 105 and the turret at 108 behind foliage. The revised angles show both. The paired shops at 106 and the three arches at 115 read separately. At 101 the balcony is shallower, but the shop display and upstairs opening depth still differ. Repeated stock, empty signs and sparse side streets remain conspicuous. The fountain view shows three upper arches under the theatre pediment. From the north the fanlight and glazed stage entrance replace the blank rear wall. Tree framing, relief, the roof figure and convincing spray remain open. The water is still and silent.

The shared template also appears in Prešov. Inspected the regenerated attic, passage, north and overview plates for context, and ran the visit tests. This does not establish address accuracy there or photographic parity in either city.

## Street elevations and public spaces · builder inspection

Target and L3 geometry unchanged. Compare the Cycles market and palace views with KE-WM-198134030 and 48773863. Jambs now cast shadows and the palace bends back from the wing. The upper surrounds at 34 still repeat too closely. Check the crown, roof joint and position of the palace gate against a rectified view. At 41 the chamfer and its two balconies need an oblique check.

In the extension, compare 10 from (110, 1.38, 185) toward (89, 6.29, 191) at 54° vertical FOV and 65 from (−11, 1.75, −206) toward (9, 7, −199) at 62°. The portico projects, Levoča House has a roofed bay and the Slávia frieze breaks up the tall front. Compare KE-WM-131221842, 180760621 and 180895364. The simplified fanlights, narrow panels and flat shop interiors are still legible as constructed geometry. These are illustrative views used in development.

At the Lower Gate, check the open cut and handrails from (94, 1.56, 132.55) looking down the stairs. The dark landing is speculative. At Immaculata the iron fence reads well from the south, but the simplified figures and shaft ornament do not withstand a close look. At the Singing Fountain the broken arcs still look too regular against KE-WM-198028134. Draft Cycles crops omitted distant layers, including the square at the fountain. They cannot establish ground continuity or independent realism.

The initial terrace at 104 obstructed the viewpoint for 106. Removing its northern table cleared the eight viewpoint positions and the bidirectional route test. Chromium with SwiftShader at 740 × 480 submitted a visitor frame and switched flight, walking and lighting in the light profile. Hardware reflections, device performance, unrestricted crossings and independent photo parity remain unverified.

## Shop depth and garden details · builder inspection

Compare Hlavná 13 from (120, 1.65, 145) toward (125, 1.76, 141) at 52° vertical FOV, then from (119, 1.65, 141) toward (124.6, 1.66, 139) at 39°. The old opaque backing hid the space behind the window. The prints and the inner door now move relative to the outer frame. The 1.58 m recess, books, vessels, prints and lights are illustrative. The framing, awning and division of bays still need closer comparison with the [street evidence](../../../../places/sk/localities/kosice/hlavna.md).

From (−52, 2.11, −270) toward (−58.67, 6.32, −289.64) at 59°, compare KE-WM-11238847 and KE-WM-198024957. The path meets a closed two-leaf gate. The gilded globe, scrolls and clustered reliefs read at a distance. Individual figures and stone profiles remain approximate. The Cycles crops omitted trees and distant context.

The Singing Fountain uses KE-WM-198028129, 134 and 141 for the spray envelope. A WebGL check of the isolated garden showed different drops after 0.34 s and the same frame on returning to zero. The jets have one fixed operating pattern. Reduced motion and software profiles use a still. Check motion, reflections and frame time on hardware before scoring realism.

The direct visitor arrivals now face the named fronts and garden features. The continuous route still follows the street. The first visitor check at Immaculata faced the next block and the Zodiac Fountain was hidden from its stop. Compare the revised arrivals at `#immaculata` and `#fontana-znameni` with KE-WM-11238847 and KE-WM-198205014. The second basin uses the mean radius of the mapped outline (about 4.4 m). The water is level, the rim is rounded, and the reliefs and central group are provisional.

## Street light, paving and windows · builder inspection

Compared the visitor light profile in Chromium with SwiftShader at 740 × 480 against 1e5c9036. At Dolná brána the warmer, conspicuous 1.2 m grid gives way to continuous grey courses. The six-metre pattern shares the Prešov stone generator. KE-WM-198134030 informs the palette, but the joint layout and wear are inferred. Contact shade is an approximation from mapped outlines and tree positions. At the Singing Fountain the base reads more clearly. The lawn at Immaculata still looks uniformly bright.

At Hlavná 106 the near trees show bark and smaller folded leaves. At 63 and 28 the upper windows have a glass layer in front of the curtains. Room colours and blind positions are illustrative. The palace still needs richer relief and the shop interiors repeat. Walk, flight and the light switch responded. Hardware reflections, phone performance and independent photo parity remain unverified.

## Hlavná shops and palace · builder inspection

From the visitor arrivals at 7, 87, 106 and 115, compare the [ground-floor observations](../../../../places/sk/localities/kosice/hlavna.md#ground-floor-openings). At 87 the broad display and narrow entrance read separately. At 106 the two panels differ but the adjoining unit and contents remain speculative. Long runs, especially 108, still repeat fittings. The six shop treatments distinguish opening proportions, frames and signs across 59 addresses beyond the square. No legible tenant names are inferred.

At 28, compare KE-WM-48773863 at full resolution. Counting the fanlights from the return places the balcony over the sixth opening of nine. The earlier model had ten windows with the entrance between two of them. The corrected profile includes the stepped crest, two draped figures, scrolled rail, portal and fluted urns. Compare the separate wing and return with KE-WM-131443838. Relief, ironwork, joinery and the folded corner still need close oblique checks. At 30 the paired left sashes and individual entrance follow KE-WM-48788195. The roof reflectance is estimated.

## Summer gardens · builder inspection

Compare the light visitor at `#fontana-znameni` with KE-WM-198205014. The stop now faces the theatre from the north. The benches, taller crowns and narrow central plume are visible together. The water breaks up the sky reflection, though the ripple pattern repeats and the spray lacks the photographed mist. The bronze plates still share one relief. At `#immaculata` inspect the low planting and the path between the lawns. At `#singing-fountain` check the level water against the sloping margins. The grass sampler follows the same triangles as the beds. These are visual checks without fitted cameras.

## Upper frontages · builder inspection

Compared ten positions in the light visitor against 9457824d, including temporary walkable views at 30, 32, 34, 36, 41, 22, 85 and 90. They share the same positions across revisions, without a photographic fit. The close view at 36 exposed crowded paired sills. The spacing test also checks 38. At 34 the brackets and rails now span both balcony levels. At 41 compare the broad four-light frames with KE-WM-48788481. At 22 check the paired openings against KE-WM-20756879.

Use the visitor stops `#ke-108` and `#ke-115` for the corner display and the three arches over one balcony. The turret, reliefs and frame profiles are still approximate. The far street beyond the turret has an open background. The shops still repeat, particularly near the southern end.

## Shopfronts · builder inspection

Compared fifteen street views in the software light profile against 60e03e56. The first pass repeated books, lamps and separate signs where 55 and 85 have continuous fronts. Check the fascia over the piers and the centre of the timber hood at 57. At 22 look along the outside of the planted terrace for the clear route. At 106 compare the suspended notices and recessed shop door with KE-WM-43763532. At 32–38 check the green signboards, changes in opening width and the full black surround. These are unfitted comparisons. Stock, colours and generic lettering are approximate. The shops are shallow displays. Check glazing on a device with street reflections enabled before judging realism.

## Façade light · builder inspection

Compared twelve fixed views against 3e3b7ca1 in the light visitor. Check the balcony soffits at 51 and 115, the sills at 22 and 108 and the turn at 41. The added shade follows the depth of each projection. The estimates use the front elevation at 10 samples per metre. They miss light blocked by trees and buildings across the street. The runoff marks and damp plaster are inferred. Repeated dark windows and the open ends of the street still stand out. The renders use the same cameras across builds. In an unmatched comparison with KE-WM-43767683 at 115, the upper windows reflect a much wider range of sky tones in the photograph and round trees screen more of the shops.

## Street glass · builder inspection

Compared twelve fixed views against 8b8c46eb in the light visitor. At 51, check the reflected shop row and tree crowns above the framed pictures. At 106, check that the display cards remain readable. At 115, compare the brightness of the three arches with the curtained windows on either side and with KE-WM-43767683. The arches now catch more sky but the photo has more variation between individual panes.

The light profile projects the two Hlavná rows and tree crowns from the model. It misses central buildings in the reflection and can misplace roofs at side streets or at grazing angles. Desktop block captures supplement this where enabled. The projected colours approximate daylight and the leaf cover uses seven depth slices. This check has no camera fit or independent realism score.

## Square entrances and side returns · builder inspection

Compared ten fixed street views against 911e8b1b in the light visitor. At the north turn look across the tram curve at the corner cap. The first draft had a blank west wall and lacked a supporting drum. At the south turn face the crossing between the dark hotel podium and the apartment block. Check the recessed upper hotel floors from further up Hlavná and the length of the return behind the turret at 108. See the [survey](../../../../places/sk/localities/kosice/hlavna.md#views-beyond-the-two-turns) for measured heights and limitations.

The westward view across Hviezdoslavova still has a bare skyline either side of the museum. The southern hotel displays and road markings are schematic. Background buildings use inferred rear profiles. The fixed views test changes across builds without fitting the source cameras. The limits on the walking route are unchanged.

## Street surfaces · builder inspection

Compared 16 fixed visitor views along both runs, through the square and at the ends. The separate paving, cycle lanes and track beds break up the granite field. Reduced the pink cast of the lanes and removed regular wave bands. The walking test crosses all five mapped decks in both directions and stops at three open banks. Check the joins at intersections, repeating paving and missing activity in wider views. The water shading approximates reflections. These checks do not establish photo parity.

## Hlavná churches · builder inspection

Compared four street views per church. Holy Trinity now has a triplet of tall lights and two low copper caps. St Anthony has three doors and two oval grilles. A geometry check catches missing panes, counts the door positions and checks the rear spire against the mapped height. The limestone colour varies more strongly than in the December photo. Sculptures, carved panels, side returns and tower depths remain approximate. No independent score.
