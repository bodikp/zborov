// Life judge v1. See assets/activities/reviews/pilots.md for scope, first pass and recheck.
// Verdict order is still realism, appearance evidence, motion realism, action evidence.
// Renderer recheck after 142e5ca. Solo body frames below at 640 × 400,
// side samples at 320 × 200 with Chromium SwiftShader, including both loop ends.
// Farmer 0/22/28/76/128. The grip stays on the shaft and the rake lifts over the hay.
// Hen 0/24/30/51/113. Both low beak contacts remain visible against the grain.
// Guest 0/23/34/278/483. The open palm clears the table and returns to the lap.
// Only presentation changed. Retain the prior motion verdicts and evidence limits.
// These samples do not reassess timing between frames.
export const inputs='23535f528a0ff38addf107639e84ac81ca60ac502ee268bec40417af075f340c'
export const reviews={
 farmer:{
  sources:['RB14','CMU80'],frame:16,
  verdicts:['Fail','Partial','Fail','Partial'],
  note:'The thumb wraps the shaft, but the other fingers still form smooth ridges. The knees bend and a small crest of hay rises at 2.8 s. The shoulders spring back too quickly for a loaded draw at 0.81–1.04 s.',
 },
 hen:{
  sources:['RB-B'],frame:30,
  verdicts:['Fail','Partial','Fail','Partial'],
  note:'The tail base sits inside the fan, but the wing tips repeat and the breast creases at the thigh. The neck bends before two distinct pickups. Around 0.8 s the belly still rolls over nearly rigid legs.',
 },
 guest:{
  sources:['RB05'],frame:54,
  verdicts:['Fail','Partial','Fail','Partial'],
  note:'The hairline is smoother, but dark seams cross the crown. The fingers rise together at 0.77–1.13 s. The open palm reads as a reply at 9.27 s, with a pinched cuff and little change in her expression.',
 },
}
