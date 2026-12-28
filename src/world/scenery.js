/** @import { Sketch, PlacedDoodle } from '../art/doodles.js' */
/** @import { Player } from '../state.js' */
import { sketches, drawSeeds } from '../art/doodles.js';
import { near, clamp } from '../math.js';
import { visible } from '../viewport.js';
import { palette } from '../art/palette.js';

/** @type {PlacedDoodle[]} */
const dandelions = [];
// Register gameplay objects once, independently of the lifetime of their ink tiles.
/** @type {Map<string, PlacedDoodle[]>} */
const doodleCells = new Map();
/** @type {Set<PlacedDoodle>} */
const paintedDoodles = new Set();
const cellSize = 160;
/** @param {number} value */
const cellOf = (value) => Math.floor(value / cellSize);

/**
 * @param {typeof import('../rendering/ground.js').addGroundInk} addInk
 * @param {number} x
 * @param {number} y
 * @param {number} size
 * @param {keyof typeof sketches} name
 * @param {number} [opacity]
 */
function placeDoodle(addInk, x, y, size, name, dir = 1, opacity) {
  /** @type {Sketch} */
  const sketch = sketches[name];
  addInk(x, y, 150 * size, (c) => {
    c.save();
    c.translate(x, y);
    c.scale(size * dir, size);
    sketch.ink(c, opacity);
    c.restore();
  });
  if (!sketch.wash && !sketch.onStep) return;
  const key = cellOf(x) + ',' + cellOf(y);
  let group = doodleCells.get(key);
  if (!group) {
    group = [];
    doodleCells.set(key, group);
  }
  const item = { sketch, x, y, size, dir, color: -1, start: 0 };
  group.push(item);
  if (sketch === sketches.dandelion) {
    sketch.reset?.(item);
    dandelions.push(item);
  }
}

/** @param {Player} g @param {number} t */
function stepNearDoodles(g, t) {
  const radius = 97;
  for (let j = cellOf(g.y - radius); j <= cellOf(g.y + radius); j++) {
    for (let i = cellOf(g.x - radius); i <= cellOf(g.x + radius); i++) {
      const group = doodleCells.get(i + ',' + j);
      if (!group) continue;
      for (const d of group) {
        if (!near(g, d, d.sketch.radius ?? radius)) continue;
        d.sketch.onStep?.(d, g, t);
        if (!d.sketch.wash || g.color < 0 || d.color === g.color) continue;
        d.color = g.color;
        d.start = t;
        paintedDoodles.add(d);
      }
    }
  }
}

/** @param {CanvasRenderingContext2D} c @param {number} t */
function drawDoodlePaint(c, t) {
  for (const d of dandelions) if (visible(d, 190 * d.size)) drawSeeds(c, d, t);
  for (const d of paintedDoodles) {
    if (!visible(d, 95 * d.size)) continue;
    c.save();
    c.translate(d.x, d.y);
    c.scale(d.size * d.dir, d.size);
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 0.86 * clamp((t - d.start) * 3.8);
    d.sketch.wash?.(c, palette[d.color]);
    c.restore();
  }
}

function resetDoodles() {
  for (const group of doodleCells.values())
    for (const d of group) {
      d.color = -1;
      d.start = 0;
      d.sketch.reset?.(d);
    }
  paintedDoodles.clear();
}

export {
  dandelions,
  stepNearDoodles,
  paintedDoodles,
  placeDoodle,
  resetDoodles,
  drawDoodlePaint,
  doodleCells,
};
