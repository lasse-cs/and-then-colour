import { camera } from './state.js';

const el = (id) => document.getElementById(id);
const canvas = /** @type {HTMLCanvasElement} */ (el('world')),
  ctx = canvas.getContext('2d', { alpha: false });
// Choose cache resolution once so a toolbar resize never rebuilds the artwork.
const compact = Math.min(innerWidth, innerHeight) <= 540;
const artworkScale = compact ? 1.5 : Math.min(2, Math.max(1.5, devicePixelRatio));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = { width: 0, height: 0, viewW: 0, viewH: 0, zoom: 1, dpr: 1, sheet: null };
const visible = (p, margin = 95) =>
  Math.abs(p.x - camera.x) < view.viewW / 2 + margin && Math.abs(p.y - camera.y) < view.viewH / 2 + margin;

// Positive distances are outside the viewport. Keep recently visible tiles nearby.
function tileDistance(x, y, side) {
  return Math.max(
    Math.abs(x + side / 2 - camera.x) - (view.viewW + side) / 2,
    Math.abs(y + side / 2 - camera.y) - (view.viewH + side) / 2,
  );
}

export { tileDistance, artworkScale, reduced, el, view, canvas, visible, ctx };
