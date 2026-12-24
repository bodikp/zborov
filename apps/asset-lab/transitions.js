// Compare placements that passed the frustum test on successive updates.
// A new crown entering the frame is not a change of detail. Keep this out
// of the normal interactive render loop and allocate nothing per tree.
export function transitionTracker(count) {
  const stamp = new Uint32Array(count);
  const tier = new Uint8Array(count);
  const angle = new Uint8Array(count);
  let frame = 0,
    levels,
    views,
    large;
  return {
    begin() {
      frame++;
      levels = views = large = 0;
    },
    tree(id, level, view, screenHeight) {
      if (frame > 1 && stamp[id] === frame - 1) {
        if (tier[id] !== level) {
          levels++;
          if (screenHeight >= 0.1) large++;
        } else if (angle[id] !== view) {
          views++;
          if (screenHeight >= 0.1) large++;
        }
      }
      stamp[id] = frame;
      tier[id] = level;
      angle[id] = view;
    },
    result() {
      return { levels, views, large };
    },
  };
}
