/** @import { Player } from '../state.js' */
import { game, camera } from '../state.js';
import { clamp, lerp } from '../math.js';
import { reduced, view } from '../viewport.js';
import { limits } from '../world/garden.js';

const CAMERA = { margin: 0.105, response: 5.5, verticalOffset: 62 };
/** @param {Player} g @param {number} dt */
function followPlayer(g, dt) {
  if (!game.firstStep) return;
  // Keep the opening view steady while she walks towards the centre.
  // Otherwise the camera can pull a held pointer behind her on the first step.
  camera.leftMargin = Math.min(camera.leftMargin, Math.max(0, -g.x));
  /**
   * @param {number} pos
   * @param {number} span
   * @param {number} limit
   */
  const pursue = (pos, span, limit, extraMargin = 0) => {
    const margin = Math.max(span * CAMERA.margin, extraMargin);
    return Math.sign(pos) * clamp((Math.abs(pos) - margin) * 1.04, 0, Math.max(0, limit + 300 - span * 0.5));
  };
  const delay = reduced ? 1 : 1 - Math.exp(-CAMERA.response * dt);
  camera.x = lerp(camera.x, pursue(g.x, view.viewW, limits.x, camera.leftMargin), delay);
  camera.y = lerp(camera.y, pursue(g.y - CAMERA.verticalOffset, view.viewH, limits.y), delay);
}

export { followPlayer };
