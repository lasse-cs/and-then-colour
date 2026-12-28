/** @import { Puddle } from '../state.js' */
import { artworkScale } from '../viewport.js';
import { tau, random } from '../math.js';
import { palette } from '../art/palette.js';
import { surface, fill, haze, oval, stroke } from './pen.js';

// A pigment pool is built up from translucent, displaced layers. Reuse the
// same silhouette and granulation across frames so the paint stays still.
/**
 * @param {() => number} r
 * @param {number} wx
 * @param {number} hy
 * @param {number} variance
 */
function splodge(r, wx, hy, variance, points = 15) {
  /** @type {[number, number][]} */
  const poly = [];
  for (let i = 0; i < points; i++) {
    const angle = (i * tau) / points,
      radius = 1 + (r() - 0.5) * variance;
    poly.push([wx * radius * Math.cos(angle), hy * radius * Math.sin(angle)]);
  }
  let p = new Path2D(),
    last = poly[points - 1];
  for (const [x, y] of poly) {
    const mx = (x + last[0]) / 2,
      my = (y + last[1]) / 2;
    if (last === poly[points - 1]) p.moveTo(mx, my);
    else p.quadraticCurveTo(...last, mx, my);
    last = [x, y];
  }
  p.quadraticCurveTo(...last, (poly[0][0] + last[0]) / 2, (poly[0][1] + last[1]) / 2);
  p.closePath();
  return p;
}
/** @param {number} id */
function paintPool(id) {
  const col = palette[id],
    r = random(1132 + id * 173),
    c = surface(264, 136, artworkScale);
  c.translate(132, 68);
  c.rotate([-0.03, 0.04, -0.06][id]);
  const outline = splodge(r, 77, 30, 0.6, 18);
  for (let i = 0; i < 8; i++) {
    fill(c, splodge(r, 80, 32, 0.52), col.mid, 0.09);
  }
  fill(c, outline, col.mid, 0.84);
  c.save();
  c.clip(outline);
  for (let i = 0; i < 95; i++) {
    c.save();
    c.translate((r() - 0.5) * 179, (r() - 0.5) * 70);
    fill(
      c,
      splodge(r, 11 + r() * 31, 6 + r() * 14, 0.5),
      r() < 0.55 ? col.light : col.dark,
      0.045 + r() * 0.13,
    );
    c.restore();
  }
  haze(c, 1, -7, 77, 28, 0.54, col.light);
  for (let i = 0; i < 4000; i++)
    oval(
      c,
      (r() - 0.5) * 172,
      (r() - 0.5) * 69,
      0.3 + r() * 0.7,
      0.25 + r() * 0.45,
      r() > 0.65 ? col.dark : '#ffffff',
      r() * 0.19,
    );
  stroke(c, outline, 5, 0.24, col.dark);
  c.restore();
  stroke(c, outline, 1.45, 0.77, col.dark);
  c.save();
  c.translate(-1, 2);
  c.scale(1.04, 1.02);
  stroke(c, outline, 0.92, 0.77, col.dark);
  c.restore();
  for (let i = 0; i < 45; i++) {
    const a = tau * r(),
      dist = 1.02 + r() * 0.49,
      w = 0.4 + Math.pow(r(), 3.8) * 5.4;
    const x = Math.cos(a) * 79 * dist,
      y = Math.sin(a) * 34 * dist;
    oval(c, x, y, w * 1.32, w * 0.85, col.mid, 0.47 + r() * 0.5, r() - 0.5);
    if (w > 2) oval(c, x - 1, y - w * 0.42, w * 0.55, w * 0.17, '#ffffff', 0.82);
  }
  fill(c, 'M-60 0Q-58 -11 -36 -12 Q-49 -8 -53 -2 Q-58 1 -60 0 M24 16Q55 13 63 2 Q59 16 24 16', '#fff', 0.91);
  stroke(
    c,
    'M-30 -14 Q-23 -16 -14 -15 M-50 9 Q-40 14 -28 14 M-1 20L9 19 M39 -13 L48 -11',
    2.1,
    0.92,
    '#ffffff',
  );
  oval(c, -48, 3, 3.8, 1.7, 'white', 0.94);
  oval(c, 31, 11, 3, 1.3, 'white', 0.92);
  return c.canvas;
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} s
 * @param {string} color
 */
function sparkle(c, x, y, s, color, opacity = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.globalAlpha *= opacity;
  fill(c, 'M0 -1Q.09 -.04 .76 0Q.07 .09 0 1Q-.13 .04 -.76 0Q-.07 -.1 0 -1Z', color);
  c.restore();
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {Puddle} p
 * @param {number} time
 */
function drawPuddle(c, p, time) {
  c.save();
  c.translate(p.x, p.y);
  c.scale(p.size, p.size);
  let col = palette[p.id];
  c.drawImage(p.image, -132, -68, 264, 136);
  for (const [x, y, s, k] of [
    [-45, -44, 8, 1],
    [50, -30, 6, 3],
    [37, -50, 3.8, 4],
    [5, -17, 5, 6],
    [-60, 20, 3, 6.7],
  ]) {
    const phase = time * 2.4 + p.id * 2 + k;
    let size = s * (0.82 + Math.sin(phase) * 0.32);
    sparkle(c, x, y + Math.sin(phase * 0.72) * 3, size, y < -20 ? col.mid : '#fff');
  }
  c.restore();
}

export { drawPuddle, sparkle, paintPool };
