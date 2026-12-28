# Road transport · Cestná doprava

These sources constrain five parked exterior studies for Slovak streets. They establish plausible vehicle types and do not prove service in any locality. External images are cited only.

The technical tables and right-side drawings on imhd.sk distinguish the two city buses from their interurban counterparts. For the 706 RO and RTO, the Czech headline lengths include towing hardware. The shorter imhd.sk body lengths leave 260 and 290 mm respectively for that hardware. Use the MTZ height for the RTO. The 14Tr width excludes mirrors and its height includes stowed collectors. For the C 734, the two sources agree on the 5,600 mm axle spacing. For the 1203, manufacturer dimensions describe the original van. Czech specifications supply the wheelbase and the museum pair shows a passenger derivative.

The photographs ending in CHECK were set aside before inspection of the first candidate. The imhd.sk photos are separate exposures from the profile illustrations on the same pages. Publisher independence is limited. Treat differences in paint, later restorations and subseries separately from the geometry. Compare evidence at the linked source before using town-specific markings.

## Profile check

Run `node tools/check-vehicle-profiles.mjs <private directory>` with the original transparent right-side illustrations from the technical pages, saved under the names below. These illustrations informed construction. This is a regression measurement, not a blind accuracy test. The calculation aligns the two wheel centres and ground, rasterizes triangles, and counts the intersection over union of occupied pixels. It pads the source canvas so protrusions count against agreement. For the 14Tr the top 101 source rows with extended poles are excluded because the model is parked. The van has no comparable profile in this selection.

| Model | Input name | imhd.sk illustration | Source pixels | Overlap |
| --- | --- | --- | --- | --- |
| RO | im182.pic | 00000200 | 426 × 121 | 87.36% |
| RTO | im48.pic | 00000195 | 432 × 126 | 92.16% |
| C 734 | im55.pic | 00001127 | 442 × 123 | 87.53% |
| 14Tr | im33.pic | 00000376 | 454 × 221 | 94.31% |

The drawings are illustrations, without a consistent scale between dimension chains. For example the RO axle span of about 229 pixels gives 42.4 pixels per metre, which would put the 10.4 m body at 441 pixels, wider than the entire 426 pixel image. Preserve the published wheelbase and envelope. Outer-mask agreement cannot establish the position of windows or internal detail. Confirm against factory sections and physical measurements before treating the profiles as verified.

## Changes after the first assessment

The CHECK images became supporting evidence after e289770. Additional imhd.sk gallery views distinguish the small single RO rear window from the wider divided RTO glazing, the C 734's rear stripe breaks and the two 14Tr retrievers. A restored coach, test trolleybus or fleet repaint cannot establish all fittings on a production example. Roof plans, date-specific lamps, actual plates and operating routes remain uncertain.

### Škoda 1203 perspective study

VHC-S1203-P1 was inspected again at 2400 × 1600. The EXIF lists a 61 mm equivalent lens. At 900 × 600, the visible hub centres are near (417,442) and (682,404), and headlamps near (261,377) and (102,366). A pinhole trial at 1525 px focal length left individual errors of tens of pixels once roof corners were included. In particular the near side door jamb was too far aft. The revised body moves the jamb forward, adds the bonnet shoulder and sun visor, and follows the photographed wheel arch cut. The image is oblique, so do not treat it as an orthographic or a verified match. The additional event views show alternative trim. No exact local vehicle or livery is claimed.
