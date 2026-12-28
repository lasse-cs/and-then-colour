import { ink } from '../art/palette.js';
import { tau } from '../math.js';

/** @param {number} width @param {number} height */
function surface(width, height, scale = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const c = canvas.getContext('2d');
  if (!c) throw new Error('Canvas 2D unavailable');
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.scale(scale, scale);
  return c;
}
// Reuse the fixed outlines for particles, footsteps and leaves. Moving
// details such as the scarf are intentionally excluded from this cache.
/** @type {Map<string, Path2D>} */
const stencils = new Map();
/** @param {string | Path2D} d */
function outlineOf(d) {
  if (typeof d !== 'string') return d;
  const cached = stencils.get(d);
  if (cached) return cached;
  const path = new Path2D(d);
  if (!d.includes('.') && stencils.size < 450) stencils.set(d, path);
  return path;
}
/** @param {CanvasRenderingContext2D} c @param {string | Path2D} d */
function stroke(c, d, w = 1.5, alpha = 1, color = ink) {
  let a = c.globalAlpha;
  c.globalAlpha = a * alpha;
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke(outlineOf(d));
  c.globalAlpha = a;
}
/** @param {CanvasRenderingContext2D} c @param {string | Path2D} d */
function fill(c, d, color = ink, alpha = 1) {
  let a = c.globalAlpha;
  c.globalAlpha = a * alpha;
  c.fillStyle = color;
  c.fill(outlineOf(d));
  c.globalAlpha = a;
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} w
 * @param {number} h
 */
function oval(c, x, y, w, h, color = ink, alpha = 1, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, tau);
  let a = c.globalAlpha;
  c.globalAlpha = a * alpha;
  c.fillStyle = color;
  c.fill();
  c.globalAlpha = a;
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} rx
 * @param {number} ry
 */
function haze(c, x, y, rx, ry, opacity = 0.1, color = ink) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(0.55, color + '80');
  g.addColorStop(1, color + '00');
  c.globalAlpha *= opacity;
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
// A dry ballpoint edge, with uneven pressure and the occasional retraced line.
/** @param {CanvasRenderingContext2D} c @param {string | Path2D} d */
function nib(c, d, w = 1.8, strength = 0.94, color = ink) {
  stroke(c, d, w, strength, color);
  c.save();
  c.transform(1.002, 0.003, -0.002, 0.998, -0.6, 0.6);
  stroke(c, d, w * 0.44, strength * 0.47, color);
  c.restore();
}

export { nib, stroke, fill, oval, outlineOf, haze, surface };
