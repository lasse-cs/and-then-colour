/** @import { Point } from './state.js' */
import { camera } from './state.js';

/** @param {string} id */
function el(id) {
  const element = document.getElementById(id);
  if (!element) throw new Error('Missing element #' + id);
  return element;
}
const canvas = /** @type {HTMLCanvasElement} */ (el('world')),
  context = canvas.getContext('2d', { alpha: false });
if (!context) throw new Error('Canvas 2D unavailable');
const ctx = context;
// Choose cache resolution once so a toolbar resize never rebuilds the artwork.
const compact = Math.min(innerWidth, innerHeight) <= 540;
const artworkScale = compact ? 1.5 : Math.min(2, Math.max(1.5, devicePixelRatio));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = {
  width: 0,
  height: 0,
  viewW: 0,
  viewH: 0,
  zoom: 1,
  dpr: 1,
  sheet: /** @type {CanvasPattern | null} */ (null),
};
/** @param {Point} p */
const visible = (p, margin = 95) =>
  Math.abs(p.x - camera.x) < view.viewW / 2 + margin && Math.abs(p.y - camera.y) < view.viewH / 2 + margin;

// Positive distances are outside the viewport. Keep recently visible tiles nearby.
/**
 * @param {number} x
 * @param {number} y
 * @param {number} side
 */
function tileDistance(x, y, side) {
  return Math.max(
    Math.abs(x + side / 2 - camera.x) - (view.viewW + side) / 2,
    Math.abs(y + side / 2 - camera.y) - (view.viewH + side) / 2,
  );
}

export { tileDistance, artworkScale, reduced, el, view, canvas, visible, ctx };
