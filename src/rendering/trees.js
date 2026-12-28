/** @import { Paint, Player, Tree } from '../state.js' */
import { stroke, surface, fill, nib, oval } from './pen.js';
import { treesInPen } from '../art/trees.js';
import { random, tau, clamp } from '../math.js';
import { paper, ink, palette } from '../art/palette.js';
import { artworkScale, reduced, view } from '../viewport.js';
import { drawSeatedGirl } from '../art/girl.js';
import { camera } from '../state.js';

// Draw each stroke with a slightly bowed centre and let pressure fall away
// at the ends, like the long single strokes of a ballpoint pen.
/**
 * @param {CanvasRenderingContext2D} c
 * @param {string} source
 * @param {() => number} r
 * @param {number} width
 * @param {number} opacity
 */
function pressureLine(c, source, r, width, opacity) {
  let sx = 0,
    sy = 0;
  for (const piece of source.match(/[MLQ][^MLQ]*/g) ?? []) {
    let pts = piece.slice(1).trim().split(/ +/).map(Number);
    const x = pts[pts.length - 2],
      y = pts[pts.length - 1],
      dx = x - sx,
      dy = y - sy;
    if (piece[0] !== 'M') {
      let z = (r() - 0.5) * 0.26;
      const mx = pts.length === 4 ? pts[0] : sx + dx * 0.51 - dy * z;
      const my = pts.length === 4 ? pts[1] : sy + dy * 0.51 + dx * z;
      let px = sx,
        py = sy;
      let w = width * (0.72 + r() * 0.47);
      let curve = new Path2D();
      curve.moveTo(sx, sy);
      curve.quadraticCurveTo(mx, my, x, y);
      stroke(c, curve, w * 0.66, opacity * 0.96);
      const nx = (r() - 0.5) * 1.48,
        ny = (r() - 0.5) * 1.38;
      const center = 0.28 + r() * 0.39;
      for (let j = 1; j <= 8; j++) {
        const t = j / 8,
          m = 1 - t,
          a = sx * m * m + mx * 2 * t * m + x * t * t,
          b = sy * m * m + my * 2 * t * m + y * t * t;
        const path = new Path2D();
        path.moveTo(px, py);
        path.lineTo(a, b);
        stroke(c, path, w * (1.2 - Math.abs(t - center) * 1.3), opacity * 0.85);
        px = a;
        py = b;
      }
      if (r() > 0.43) {
        c.save();
        c.translate(nx * 2, ny * 2);
        stroke(c, curve, 0.89, opacity * 0.52);
        c.restore();
      }
    }
    sx = x;
    sy = y;
  }
}
/** @param {number} index */
function sketchTree(index) {
  const tree = treesInPen[index],
    c = surface(390, 410, artworkScale);
  const r = random(index + 12);
  c.translate(195, 365);

  for (const t of tree.twigs) {
    const [x, y, tx, ty, ex, ey] = t;
    const a = (r() - 0.5) * 5;
    const path =
      'M' +
      x +
      ' ' +
      y +
      'Q' +
      ((tx + x) / 2 + a) +
      ' ' +
      ((ty + y) / 2 + a) +
      ' ' +
      tx +
      ' ' +
      ty +
      (ex ? 'L' + ex + ' ' + ey : '');
    pressureLine(c, path, r, 1.54, 0.96);
    stroke(c, 'M' + (x - 1.5) + ' ' + (y + 1) + 'L' + tx + ' ' + ty, 1.04, 0.83);
  }
  for (const [x, y, cx, cy, ex, ey] of tree.fronds || []) {
    pressureLine(c, `M${x} ${y}Q${cx} ${cy} ${ex} ${ey}`, r, 1.6, 0.96);
  }
  fill(c, tree.bark, paper);
  fill(c, tree.shade, ink, 0.07);
  pressureLine(c, tree.bark, r, 2.08, 0.98);
  stroke(c, tree.marks, 1.19, 0.8);
  pressureLine(c, tree.hatch, r, 1.21, 0.86);
  nib(
    c,
    'M-82 2Q-61 -4 -28 0L-5 3 M-62 4Q-43 0 -16 5T42 3L77 5 M-20 7Q0 12 35 6 M12 1Q43 -1 63 3',
    1.3,
    0.82,
  );
  return c.canvas;
}
// The walking target stays on the ground as the seat moves above it.
const swingX = 79;
/** @param {Tree} tree */
function swingGround(tree) {
  return { x: tree.x + tree.dir * swingX * tree.size, y: tree.y + 5 };
}
/** @param {number} t */
function swingOffset(t) {
  return reduced ? 0 : 8 * Math.sin(t * 1.25);
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} t
 * @param {Player | null} rider
 */
function swing(c, t, rider) {
  const offset = swingOffset(t);
  c.save();
  c.translate(swingX, -171);
  c.save();
  c.transform(1, 0, offset / 114, 1, 0, 0);
  stroke(c, 'M-18 -2L-26 115M17 0L26 114', 1.55);
  stroke(c, 'M-21 -5L-17 2M-18 -5L-15 2M14 -4L18 3M18 -4L21 2M-28 111L-24 113M24 110L28 112', 2.1);
  c.restore();
  c.translate(offset, 114);
  nib(c, 'M-32 1L31 -1L33 5L-30 7Z M-30 4L32 2', 1.5);
  if (rider) drawSeatedGirl(c, rider, t);
  c.restore();
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} t
 * @param {number} dir
 */
function bird(c, x, y, t, dir) {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  stroke(c, 'M3 -5L5 0 M-1 -4L-1 0', 1.4);
  fill(c, 'M-5 -5L-17 -3L-10 -9Q-6 -14 1 -14Q10 -22 12 -10 L17 -8L11 -8Q9 0 -5 -5');
  c.rotate(0.16 * Math.sin(t * 2));
  oval(c, 6, -12, 6.1, 5.8);
  oval(c, 8, -13, 1, 1, paper);
  stroke(c, 'M-7 -7L-1 -10', 0.9, 0.9, paper);
  c.restore();
}
// Space paired leaflets along the pen stroke, using its tangent for their tilt.
/** @param {number[][]} fronds @param {() => number} r */
function featherLeaves(fronds, r) {
  const leaves = [];
  for (const [x, y, cx, cy, ex, ey] of fronds) {
    const pairs = Math.max(2, Math.round(Math.hypot(ex - x, ey - y) / 18));
    for (let i = 0; i <= pairs; i++) {
      const t = i / pairs,
        u = 1 - t;
      const angle = Math.atan2(u * (cx - x) + t * (ex - cx), u * (y - cy) + t * (cy - ey));
      for (const side of i === pairs ? [0] : [-1, 1]) {
        leaves.push({
          x: u * u * x + 2 * t * u * cx + t * t * ex,
          y: u * u * y + 2 * t * u * cy + t * t * ey,
          rot: angle + side * (0.78 + r() * 0.32),
          size: 0.69 - 0.23 * t + r() * 0.16,
          delay: t * 0.44 + r() * 0.24,
          phase: r() * tau,
          tone: Math.floor(r() * 4),
        });
      }
    }
  }
  return leaves;
}
/** @param {{type: number, seed: number}} tree */
function leavesFor(tree) {
  const shape = treesInPen[tree.type],
    r = random(tree.seed * 2343),
    leaves = [];
  if (shape.fronds) return featherLeaves(shape.fronds, r);
  for (const [i, tip] of shape.tips.entries()) {
    const [x, y] = tip;
    const dir = x > 0 ? 1 : -1;
    for (let j = 0; j < 3; j++) {
      leaves.push({
        x,
        y,
        rot: dir * (j === 0 ? -0.5 + r() * 0.72 : j === 1 ? 0.63 + r() * 0.64 : 1.93 + r() * 0.54),
        size: 0.55 + r() * 0.59,
        delay: r() * 0.48 + (300 + y) * 0.003,
        phase: r() * tau,
        tone: (i + j) % 4,
      });
    }
  }
  return leaves;
}
// Preserve the flutter of each leaf, reusing its ink and veins.
/** @type {Map<Paint, HTMLCanvasElement[]>} */
const leafStamps = new Map();
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} x
 * @param {number} y
 * @param {number} rot
 * @param {number} size
 * @param {number} tone
 * @param {Paint} col
 */
function leaf(c, x, y, rot, size, tone, col) {
  let stamps = leafStamps.get(col);
  if (!stamps) {
    stamps = [];
    leafStamps.set(col, stamps);
  }
  if (!stamps[tone]) {
    const stamp = surface(18, 32, 2);
    stamp.translate(9, 30);
    const d = 'M0 0 Q-11 -10 1 -27 Q13 -11 0 0';
    fill(stamp, d, [col.mid, col.light, col.mid, col.wash][tone], 0.93);
    stroke(stamp, d, 1.24, 0.83);
    stroke(stamp, 'M0 -1 Q-2 -10 1 -24 M-1 -9L4 -14 M-1 -14L-4 -17', 0.96, 0.88);
    stamps[tone] = stamp.canvas;
  }
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(size, size);
  c.drawImage(stamps[tone], -9, -30, 18, 32);
  c.restore();
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {Tree} tr
 * @param {number} t
 * @param {Player} person
 */
function drawTree(c, tr, t, person) {
  c.save();
  c.translate(tr.x, tr.y);
  c.scale(tr.dir * tr.size, tr.size);
  if (person.y < tr.y - 32 && person.y > tr.y - 323 * tr.size) {
    const separation = Math.abs(person.x - tr.x) / tr.size;
    const behind = clamp((tr.y - 32 - person.y) / 45) * clamp((163 - separation) / 64);
    c.globalAlpha *= 1 - 0.67 * behind;
  }
  c.drawImage(treeImages[tr.type], -195, -365, 390, 410);
  if (tr.type === 0) swing(c, t, person.swing === tr ? person : null);
  if (tr.bird) {
    if (tr.type === 2) bird(c, 98, -193, t, -1);
    else bird(c, -92, -191, t, 1);
  }
  if (tr.color >= 0) {
    const age = t - tr.start;
    // Test in tree coordinates, allowing for a fully rotated 32px stamp at 1.14x.
    const cx = ((camera.x - tr.x) * tr.dir) / tr.size;
    const cy = (camera.y - tr.y) / tr.size;
    const halfWidth = view.viewW / (2 * tr.size) + 38;
    const halfHeight = view.viewH / (2 * tr.size) + 38;
    for (const l of tr.leaves) {
      if (Math.abs(l.x - cx) > halfWidth || Math.abs(l.y - cy) > halfHeight) continue;
      let ratio = clamp((age - l.delay) * 2.8);
      if (!ratio && tr.previous < 0) continue;
      let col = palette[ratio < 1 && tr.previous >= 0 ? tr.previous : tr.color];
      leaf(
        c,
        l.x,
        l.y,
        l.rot + 0.065 * Math.sin(t * 1.8 + l.phase),
        l.size * (tr.previous >= 0 ? 1 : 1 - (1 - ratio) ** 3),
        l.tone,
        col,
      );
    }
  }
  c.restore();
}
const treeImages = treesInPen.map((_, i) => sketchTree(i));

export { swingGround, swingOffset, drawTree, leaf, leavesFor };
