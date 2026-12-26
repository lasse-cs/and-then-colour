import { camera } from './state.js';

const el = (id) => document.getElementById(id);
const canvas = /** @type {HTMLCanvasElement} */ (el('world')),
  ctx = canvas.getContext('2d', { alpha: false });
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = { width: 0, height: 0, viewW: 0, viewH: 0, zoom: 1, dpr: 1, sheet: null, ground: null };
const visible = (p, margin = 95) =>
  Math.abs(p.x - camera.x) < view.viewW / 2 + margin && Math.abs(p.y - camera.y) < view.viewH / 2 + margin;

export { reduced, el, view, canvas, visible, ctx };
