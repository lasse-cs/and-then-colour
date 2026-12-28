/**
 * @typedef {{x: number, y: number}} Point
 * @typedef {typeof import('./world/objects.js').woods[number]} Tree
 * @typedef {typeof import('./world/objects.js').puddles[number]} Puddle
 * @typedef {typeof import('./art/palette.js').palette[number]} Paint
 * @typedef {Point & {
 *   size: number, color: number, coatColors: number[], puddle: Puddle | null | undefined,
 *   jumpStart: number | null, swing: Tree | null, gait: number, phase: number,
 *   back: boolean, dir: number, dx: number, dy: number
 * }} Player
 * @typedef {Point & {id: number, start: number}} Effect
 * @typedef {Effect & {splash?: boolean}} Ring
 * @typedef {Effect & {side: number, seed: number}} Flower
 * @typedef {Flower & {angle: number}} Footprint
 * @typedef {Effect & {vx: number, vy: number, life: number, sz: number, star: boolean}} Spark
 * @typedef {{id: number, start: number, clientX: number, clientY: number, swing?: boolean}} HeldPointer
 */

function createGameState() {
  return {
    time: 0,
    paused: false,
    aim: /** @type {(Point & {swing?: Tree}) | null} */ (null),
    held: /** @type {HeldPointer | null} */ (null),
    hintAt: 0,
    firstStep: false,
    bloomCount: 0,
    prints: /** @type {Footprint[]} */ ([]),
    flowers: /** @type {Flower[]} */ ([]),
    sparks: /** @type {Spark[]} */ ([]),
    rings: /** @type {Ring[]} */ ([]),
  };
}
const game = createGameState();
const camera = { x: 0, y: 0, leftMargin: 0 },
  keys = /** @type {Set<string>} */ (new Set());
/** @type {Player} */
const player = {
  size: 1,
  x: 0,
  y: 0,
  color: -1,
  puddle: null,
  jumpStart: null,
  coatColors: [],
  swing: null,
  gait: 0,
  phase: 0.5,
  back: false,
  dir: 1,
  dx: 0,
  dy: 1,
};
function forgetMovement() {
  keys.clear();
  game.held = null;
  game.aim = null;
}

export { game, player, camera, keys, forgetMovement, createGameState };
