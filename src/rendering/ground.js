import { surface } from './pen.js';
import { tileDistance, view } from '../viewport.js';

// Keep drawing instructions for the whole map, but rasterise only visible tiles.
// The one-pixel gutter lets the camera move smoothly across tile edges.
const SIDE = 320;
/** @typedef {(ctx: CanvasRenderingContext2D) => void} Stroke */
/** @type {Map<string, {x: number, y: number, strokes: Stroke[], image?: HTMLCanvasElement | null}>} */
const tiles = new Map();
function clearGround() {
  for (const tile of tiles.values()) if (tile.image) tile.image.width = 0;
  tiles.clear();
}

/**
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @param {Stroke} paint
 */
function addGroundInk(x, y, radius, paint) {
  /** @param {number} v */
  const first = (v) => Math.floor((v - radius) / SIDE);
  for (let j = first(y); j * SIDE <= y + radius; j++) {
    for (let i = first(x); i * SIDE <= x + radius; i++) {
      const key = i + ',' + j;
      let tile = tiles.get(key);
      if (!tile) {
        tile = { x: i * SIDE, y: j * SIDE, strokes: [] };
        tiles.set(key, tile);
      }
      tile.strokes.push(paint);
    }
  }
}

/** @param {CanvasRenderingContext2D} c */
function drawGround(c) {
  const pixels = SIDE * (view.dpr > 1 ? 1.25 : 1);
  const scale = pixels / SIDE;
  for (const tile of tiles.values()) {
    const { x, y } = tile;
    const distance = tileDistance(x, y, SIDE);
    if (distance > 0) {
      // Retain a narrow margin to avoid churn when reversing direction.
      if (tile.image && distance > SIDE / 4) {
        tile.image.width = 0;
        tile.image = null;
      }
      continue;
    }
    if (!tile.image) {
      const local = surface(pixels + 2, pixels + 2);
      local.setTransform(scale, 0, 0, scale, 1 - x * scale, 1 - y * scale);
      for (const paint of tile.strokes) paint(local);
      tile.image = local.canvas;
    }
    const size = tile.image.width - 2;
    c.drawImage(tile.image, 1, 1, size, size, x, y, SIDE, SIDE);
  }
}
export { clearGround, addGroundInk, drawGround };
