const limits = { x: 1030, y: 640 };
const GROUND = { width: 2880, height: 2040, scale: 1.28, seed: 8248 };
/**
 * @typedef {{x:number, y:number, size:number}} Position
 * @typedef {Position & {key:string, portrait?:Partial<Position>, square?:Partial<Position>}} Placement
 * @typedef {'wide'|'square'|'portrait'} Framing
 * @typedef {[number, number, number, keyof typeof import('../art/doodles.js').sketches, 1|-1]} Doodle
 */
/** @type {(Placement & {type:0|1|2|3, dir:1|-1, seed:number, bird:boolean})[]} */
const treePlacements = [
  {
    key: 'opening-swing',
    x: -509,
    y: 24,
    type: 0,
    size: 0.98,
    dir: 1,
    seed: 1,
    bird: false,
    portrait: { x: -227, y: -108, size: 0.86 },
  },
  {
    key: 'east-bird',
    x: 501,
    y: 115,
    type: 3,
    size: 0.98,
    dir: 1,
    bird: true,
    seed: 2,
    portrait: { x: 187, y: 405, size: 0.74 },
  },
  {
    key: 'north-bird',
    x: 196,
    y: -199,
    type: 2,
    size: 0.79,
    dir: -1,
    bird: true,
    seed: 3,
    portrait: { x: 199, y: -211, size: 0.75 },
  },
  {
    key: 'southwest',
    x: -544,
    y: 361,
    type: 2,
    size: 0.79,
    dir: 1,
    seed: 4,
    bird: false,
    portrait: { x: -233, y: 571, size: 0.81 },
  },
  {
    key: 'south',
    x: 501,
    y: 616,
    type: 2,
    size: 1.01,
    dir: -1,
    seed: 5,
    bird: false,
    portrait: { x: 495, y: 603, size: 1 },
  },
  { key: 'northwest', x: -900, y: -438, type: 1, size: 1.05, dir: -1, bird: true, seed: 6 },
  { key: 'west', x: -936, y: 149, type: 3, size: 1.12, dir: -1, seed: 7, bird: false },
  { key: 'northeast', x: 872, y: -331, type: 1, size: 0.88, dir: 1, seed: 8, bird: false },
  { key: 'east-swing', x: 903, y: 442, type: 0, size: 1.02, dir: -1, seed: 9, bird: false },
  {
    key: 'north',
    x: -185,
    y: -578,
    type: 1,
    size: 1.1,
    dir: 1,
    seed: 10,
    bird: false,
    portrait: { x: -536 },
  },
];
/** @type {(Placement & {id:0|1|2})[]} */
const poolPlacements = [
  { key: 'opening-rose', x: -285, y: 129, id: 0, size: 1.04, portrait: { x: -157, y: 155, size: 1 } },
  { key: 'opening-blue', x: 258, y: -20, id: 1, size: 1, portrait: { x: 176, y: -33, size: 0.92 } },
  { key: 'opening-gold', x: -111, y: -191, id: 2, size: 0.89, portrait: { x: 0, y: -294, size: 0.83 } },
  { key: 'northwest', x: -853, y: -254, id: 1, size: 0.88 },
  { key: 'northeast', x: 517, y: -523, id: 0, size: 0.93, square: { x: 433, y: -399 } },
  { key: 'east', x: 874, y: 14, id: 2, size: 0.93 },
  { key: 'south', x: -292, y: 577, id: 1, size: 0.92, portrait: { x: -498 } },
  { key: 'southwest', x: -811, y: 481, id: 2, size: 0.95 },
];
/**
 * @param {number} width
 * @param {number} height
 * @returns {Framing}
 */
function framingFor(width, height) {
  return width < height * 1.02 ? 'portrait' : width < height * 1.46 ? 'square' : 'wide';
}
// Always resolve from the original placement so rotating twice restores the opening.
/**
 * @param {Placement} placement
 * @param {Framing} layout
 * @returns {Position}
 */
function positionFor({ x, y, size, portrait, square }, layout) {
  const override = layout === 'portrait' ? portrait : layout === 'square' ? square : undefined;
  return { x, y, size, ...override };
}
// [x, y, scale, sketch, direction]. A direction of -1 mirrors the drawing.
// Portrait uses a separate group near the centre to leave room for its trees.
/** @type {Doodle[]} */
const decorative = [
  [-362, 15, 0.92, 'sprout', 1],
  [398, 180, 0.91, 'fern', -1],
  [-599, 373, 0.62, 'sprout', -1],
  [-384, 316, 0.93, 'fern', 1],
  [260, 292, 0.98, 'sprout', 1],
  [-68, -316, 0.6, 'sprout', -1],
  [694, 419, 0.98, 'dandelion', -1],
  [-790, 148, 0.88, 'dandelion', 1],
  [67, -194, 0.78, 'stones', -1],
  [-204, 211, 0.86, 'ripple', 1],
  [-143, 232, 1, 'current', 1],
  [-80, 239, 0.91, 'spiral', -1],
  [-26, 226, 0.72, 'ripple', -1],
  [306, -117, 0.8, 'stones', 1],
  [619, 137, 0.9, 'spiral', 1],
  [675, 120, 0.88, 'ripple', -1],
  [736, 92, 1, 'current', 1],
  [-598, 19, 0.83, 'stones', -1],
  [101, 155, 0.96, 'dandelion', 1],
  [120, 158, 0.41, 'tuft', -1],
  [-217, -66, 0.82, 'tuft', -1],
  [344, 50, 0.79, 'tuft', 1],
  [-449, 35, 0.78, 'tuft', 1],
  [-556, 23, 0.89, 'tuft', -1],
  [558, 110, 0.91, 'tuft', 1],
  [481, 124, 0.65, 'tuft', -1],
  [241, -201, 0.61, 'tuft', 1],
  [-294, -213, 0.75, 'fern', 1],
  [-329, 322, 0.75, 'tuft', -1],
  [313, 301, 0.69, 'tuft', 1],
  [354, 421, 0.8, 'stones', 1],
  [-205, -317, 0.64, 'stones', 1],
  [-109, 298, 0.6, 'tuft', -1],
  [-192, 250, 0.59, 'tuft', -1],
  [-475, 521, 0.84, 'stump', 1],
];
/** @type {Doodle[]} */
const portraitDoodles = [
  [38, 297, 0.91, 'sprout', -1],
  [-247, 12, 0.98, 'fern', 1],
  [56, -395, 0.62, 'sprout', 1],
  [-167, -112, 0.74, 'tuft', -1],
  [237, 413, 0.73, 'tuft', 1],
  [-91, -65, 0.81, 'tuft', -1],
  [212, -153, 0.7, 'stones', 1],
  [-108, 245, 1, 'current', -1],
  [-43, 237, 1.04, 'spiral', 1],
  [21, 221, 0.95, 'ripple', 1],
  [94, 129, 1, 'dandelion', -1],
  [140, -206, 0.74, 'tuft', -1],
  [-72, -430, 0.67, 'tuft', 1],
  [14, -178, 0.56, 'tuft', 1],
  [-24, 442, 0.91, 'fern', 1],
  [227, 560, 0.8, 'tuft', -1],
];

export {
  decorative,
  limits,
  GROUND,
  treePlacements,
  poolPlacements,
  positionFor,
  portraitDoodles,
  framingFor,
};
