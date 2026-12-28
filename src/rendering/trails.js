/** @import { Flower, Footprint } from '../state.js' */
import { palette, paper } from '../art/palette.js';
import { game } from '../state.js';
import { clamp, tau } from '../math.js';
import { haze, fill, oval, stroke, surface } from './pen.js';
import { leaf } from './trees.js';
import { tileDistance, visible } from '../viewport.js';

// Trail caps bound memory. Cache only after the last animated frame.
const TRAILS = { prints: 1700, flowers: 650, tileSize: 256, printSeconds: 5, flowerSeconds: 3 };
/** @param {CanvasRenderingContext2D} c @param {Footprint} p */
function drawPrint(c, p) {
  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.angle);
  c.scale(p.side, 1);
  let k = palette[p.id],
    age = game.time - p.start;
  c.globalAlpha = 0.94 - 0.26 * clamp(age / TRAILS.printSeconds);
  haze(c, 0, 0, 21 + p.seed * 9, 28, 0.22, k.wash);
  fill(c, 'M-5 1 Q-8 -10 -1 -10 Q7 -10 5 0 Q4 3 -5 1 M-4 4L4 4 Q6 11 0 10 Q-5 11 -4 4', k.mid);
  oval(c, 9, -4 + p.seed * 7, 0.85 + p.seed * 1.8, 1.3, k.mid);
  oval(c, 7 + p.seed * 7, 5, 0.91, 1.3, k.mid);
  stroke(c, 'M-3 -4Q-3 -8 0 -8', 1, 0.75, k.light);
  c.restore();
}
/** @param {CanvasRenderingContext2D} c @param {Flower} f */
function flower(c, f) {
  const col = palette[f.id],
    h = 16 + 19 * f.seed;
  const a = clamp((game.time - f.start - 0.1) * 2.4);
  if (a <= 0) return;
  c.save();
  c.translate(f.x, f.y);
  c.scale(f.side * a, a);
  c.rotate(
    0.06 * Math.sin(game.time * 2 + f.seed * 10) * clamp(TRAILS.flowerSeconds - (game.time - f.start)),
  );
  stroke(c, 'M0 1Q-3 -10 4 ' + -h, 1.27, 0.86);
  leaf(c, 0, -4, 1.05, 0.49, 1, col);
  leaf(c, 1, -9, -0.73, 0.37, 0, col);
  c.translate(4, -h);
  for (let j = 0; j < 5; j++) {
    c.rotate(tau / 5);
    oval(c, 0, -4, 3.2, 4.4, col.mid);
  }
  oval(c, 0, 0, 2.7, 2.7, paper);
  oval(c, 0, 0, 1.4, 1.4);
  c.restore();
}
// When a mark finishes animating, draw it into small, reusable sections of
// the paper. At the trail limit, only the sections touched by a departing
// mark need repainting. Keep a one-pixel gutter for smooth camera motion.
/**
 * @template {Flower} T
 * @param {number} settleAt
 * @param {(ctx: CanvasRenderingContext2D, mark: T) => void} render
 */
function markLayer(settleAt, render) {
  const side = TRAILS.tileSize;
  /** @type {Map<string, {x: number, y: number, marks: Set<T>, dirty: boolean, ctx: CanvasRenderingContext2D | null}>} */
  const tiles = new Map();
  /** @type {T[] | undefined} */
  let collection;
  let cursor = 0;
  /** @param {number} v */
  const coord = (v) => Math.floor(v / side);
  /** @param {T} mark @param {boolean} remove */
  function change(mark, remove) {
    for (let y = coord(mark.y - 52); y <= coord(mark.y + 46); y++) {
      for (let x = coord(mark.x - 46); x <= coord(mark.x + 46); x++) {
        const key = x + ',' + y;
        let tile = tiles.get(key);
        if (!tile) {
          tile = { x: x * side, y: y * side, marks: new Set(), dirty: true, ctx: null };
          tiles.set(key, tile);
        }
        if (remove) tile.marks.delete(mark);
        else tile.marks.add(mark);
        tile.dirty = true;
        if (!tile.marks.size) tiles.delete(key);
      }
    }
  }
  /** @param {T[]} list */
  function discard(list) {
    const oldest = list.shift();
    if (oldest && collection === list && cursor > 0) {
      change(oldest, true);
      cursor--;
    }
  }
  /** @param {CanvasRenderingContext2D} c @param {T[]} list */
  function draw(c, list) {
    if (collection !== list) {
      tiles.clear();
      cursor = 0;
      collection = list;
    }
    while (cursor < list.length && game.time - list[cursor].start >= settleAt) change(list[cursor++], false);
    for (const tile of tiles.values()) {
      const { x, y } = tile;
      const distance = tileDistance(x, y, side);
      if (distance > 0) {
        if (tile.ctx && distance > side * 1.5) {
          tile.ctx.canvas.width = 0;
          tile.ctx = null;
          tile.dirty = true;
        }
        continue;
      }
      if (!tile.ctx || tile.dirty) {
        const local = (tile.ctx ??= surface(side + 2, side + 2));
        local.setTransform(1, 0, 0, 1, 1 - x, 1 - y);
        local.clearRect(x - 1, y - 1, side + 2, side + 2);
        for (const mark of tile.marks) render(local, mark);
        tile.dirty = false;
      }
      c.drawImage(tile.ctx.canvas, 1, 1, side, side, x, y, side, side);
    }
    for (let i = cursor; i < list.length; i++) if (visible(list[i])) render(c, list[i]);
  }
  return { discard, draw };
}
const tracks = markLayer(TRAILS.printSeconds, drawPrint),
  petals = markLayer(TRAILS.flowerSeconds, flower);

export { TRAILS, tracks, petals };
