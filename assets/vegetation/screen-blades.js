import {bladeLevels} from './leaf-clusters.js';

// Only screen-space cuts guarantee a small projected blade. Standalone
// geometry can be inspected close up and keeps the denser limits.
export function screenBladeLevels(position, uv, index) {
  return bladeLevels(position, uv, index, 6, 3);
}
