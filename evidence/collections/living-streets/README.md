# Living streets · Ulice v pohybe

The fleet illustrates fictional traffic studies. No source in this collection establishes local operation in Zborov, Košice or Prešov. The 22 vehicle summaries and 36 additional file references describe families, variants and construction details. The [original eight](../transport/README.md) retain their earlier comparisons. Source images stay outside the distribution. The file records link to authorship and rights information. Dates remain open where the capture date was not established.

## What changed

- Use the standard Octavia III estate, Fabia II hatch and Golf VI dimensions. Distinguish Duster II passenger and pickup lengths, regular Kodiaq and GT, and short and long Transporter bases. The choices do not establish exact trim.
- Use the 12M Crossway front overhang of 2,605 mm and first step of 344 mm. The Praga bed vehicle is 6,780 mm long. The 8,550 mm Tatra family envelope does not resolve the exact flatbed configuration.
- The 1910 touring body uses an upright radiator, outboard wings and separate running boards. Its references span more than one year. A sporting cart, an American covered wagon and a logging sledge support limited comparisons. They do not establish Slovak chassis construction.
- Finishes are illustrative. Timber grain, iron wear, tyre shoulders, road film, bright trim and canvas have different surface treatments. A restored finish is insufficient to establish the original colour.

## Inspection method and limits

Revision 8171c1a. Run `node tools/export-vehicles.mjs /tmp/vehicles` for the stationary GLBs. Each eight-view sheet contains opposing obliques, left and right profiles, front, rear, top and a low oblique. Blender 4.3.2 Cycles used the exported materials, a level neutral plane and Poly Haven Urban Street 02 lighting. Street views were framed from at least 6 m for the new fleet. Inspection frames are 416 × 269 pixels, four or five samples, without denoising. Noise and scale limit assessment of thin trim, gaps, tyre clearance and reflections. The 640 × 320 overhead sprites are separate transparent orthographic renders.

An independent Codex reviewer saw unmarked outputs first, then compared the public material. The reviewer knew earlier versions. The first assessment at 995d82c prompted changes to the chassis, carriage supports, lamps, tourer and market wagon. The follow-up used b6490e7 and the final revisions. Unchanged views were retained after comparing geometry, material definitions and image payloads. The final van check also removes the duplicate registration panels. The individual notes record provisional exterior judgments. There are no calibrated, withheld multi-view matches for the new fleet. Variant conflicts and unobserved surfaces remain open.

Run `node --test tests/vehicles.test.js tests/vehicle-motion.test.js tests/living-streets.test.js` to verify the original envelopes, new wheel contacts and axle stations, articulation and traffic. These are implementation checks. The traffic simulation checks oriented envelopes every 50 ms. It cannot establish full steering or door clearance at mesh level. A comprehensive review also needs footage of the moving equipment under alternate lighting and direct checks of the exact body versions.

## Wheel clearance

The follow-up corrected contact with floors, sills, brackets, steps and cargo beds. On the bicycle the stays now meet the sides of the crank and seat tube. The wagons use narrower beds and room for the front axle to turn. The final inspection also prompted braced tractor steps, exposed lorry lamps and revised log restraints. Illustration and measurement are separate here. In particular, the clearance changes do not establish original construction dimensions.

Run `node tools/check-vehicle-clearance.mjs` to repeat the fixed-body triangle intersection check. At 8171c1a all 30 rigs passed at 0, 15, 17.5, 20, 58, 62.5 and 66 seconds of their scaled motion course. It samples the outer 28% of the tagged tyre radius or the outer 4% on untagged wheels, within half a radius of the wheel plane. The test excludes hub joints, moving panels, untested wheel angles and geometry outside those bands. A passed test does not establish continuous clearance.
