---
revision: 66ef66a
achieved:
  accuracy: null
  realism: null
  coverage: null
---

# Manor to footbridge · 1955 · Review

The [route record](../../../../../places/sk/localities/zborov/periods.md#manor-to-footbridge) reports collision traversal in each direction at 66ef66a. Visual continuity and wayfinding remain unverified. Walk the return from the bank first.

## West landing

At `9150fba0` a returning independent reviewer inspected eleven outbound and nine return frames at walking height. In the outbound sequence the bridge slipped out of view between 225 and 235 m. At 233 m it disappeared entirely. On return between 244 and 240 m the view changed from along the river toward St Sophia to the opposite direction along the bank. The deck and landings read continuously. The problem was the dogleg before the west landing.

The revised path crosses the bank road directly toward the deck. The three stops are unchanged. The [shared route](scene.json) now measures 265.63 m. Its alignment in the park remains an inference. Collision traversal succeeds both ways.

A separate horizontal camera calculation used 3.6 m/s, 60 updates per second, a 6 m lookahead and the ordinary exponential rotation response of 3.5 per second. Between 40 m and 1 m before the deck, the largest offset of the near entrance from the view axis fell from about 72° to 9°. At 640 × 400 with a 66° vertical lens the half-width is about 46°. The [route test](../../../../../tests/world.test.js) checks the unsmoothed direction every 10 cm. Neither the calculation nor still images establish live motion quality.

### Follow-up at 5b4ef9ba

The returning reviewer found the turn legible in all eight visitor stills. On the way out at 207, 217, 222 and 227 m, the bridge stays visible and moves toward the centre. On return at 232, 227, 222 and 217 m, the estate path continues across the road with the manor on the left. A small lip is visible at the deck and the dirt junction lacks surface variation.

These were 640 × 400 Three.js stills, each sampled at the route distance above using visitor ground support plus 1.62 m and a point 6 m along the walk in the direction of travel, 0.14 m above eye level. Use the 66° vertical lens. The samples omit live camera easing and do not constitute a whole-scene reassessment.

[Brief](brief.md) · [Evidence](evidence.json)
