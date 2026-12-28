/** @import { Player, Puddle, Tree } from '../state.js' */
import { palette } from '../art/palette.js';
import { reduced } from '../viewport.js';
import { tau, near } from '../math.js';
import { game, player } from '../state.js';
import { bloomSound, updateMusic, dipSound, footstep } from '../sound.js';
import { isComplete, woods, puddles } from '../world/objects.js';
import { announce } from '../ui.js';
import { stepNearDoodles } from '../world/scenery.js';
import { FOOT_SPACING } from './motion.js';
import { TRAILS, tracks, petals } from '../rendering/trails.js';

const PUDDLE = { enterRadius: 76, exitRadius: 84, rippleSeconds: 0.77 };
const FLOWERS = { seedThreshold: 0.42, puddleClearance: 98, spacing: 41 };
/**
 * @param {number} x
 * @param {number} y
 * @param {number} id
 * @param {number} n
 */
function scatter(x, y, id, n, strength = 1) {
  if (reduced) return;
  for (let i = 0; i < n; i++) {
    let a = Math.random() * tau,
      f = (0.28 + Math.random() * 0.9) * strength;
    game.sparks.push({
      x,
      y,
      vx: Math.cos(a) * f * 112,
      vy: (Math.sin(a) * 90 - 105) * f,
      start: game.time,
      life: 0.4 + Math.random() * 0.65,
      id,
      sz: 2 + Math.random() * 5,
      star: i % 3 === 0,
    });
  }
}
/** @param {Tree} tree @param {number} id */
function bloom(tree, id) {
  if (tree.color === id) return;
  const first = tree.color < 0;
  tree.previous = tree.color;
  tree.color = id;
  tree.start = game.time;
  scatter(tree.x, tree.y - 20, id, 22, 1.4);
  bloomSound();
  if (first) {
    game.bloomCount++;
    if (isComplete()) {
      updateMusic();
      player.coatColors.push(id);
      announce('Every tree is in bloom!', 6);
      for (let i = 0; i < 6; i++) scatter(tree.x - 150 + i * 60, tree.y - 180, i % 3, 12);
    } else announce(game.bloomCount + ' of ' + woods.length + ' trees in bloom', 2.7);
  }
}
/** @param {Puddle} p */
function getPaint(p) {
  const first = player.color === -1;
  player.color = p.id;
  game.rings.push({ x: p.x, y: p.y, start: game.time, id: p.id });
  scatter(player.x, player.y, p.id, 23);
  dipSound();
  const paint = palette[p.id].name + ' paint';
  announce(first ? paint + '. Take it to a tree' : paint, first ? 5 : 3);
}
/** @param {Player} g */
function enterPuddle(g) {
  // Leave a small margin so steering along the rim can't trigger repeated hops.
  if (g.puddle && near(g, g.puddle, PUDDLE.exitRadius * g.puddle.size)) return;
  g.puddle = puddles.find((p) => near(g, p, PUDDLE.enterRadius * p.size));
  if (!g.puddle) return;
  if (!isComplete()) {
    if (g.color !== g.puddle.id) getPaint(g.puddle);
    return;
  }
  if (g.color !== g.puddle.id) announce(palette[g.puddle.id].name + ' paint');
  g.color = g.puddle.id;
  g.jumpStart = game.time;
}

/**
 * @param {Player} g
 * @param {number} dx
 * @param {number} dy
 * @param {number} side
 * @param {number} offset
 */
function step(g, dx, dy, side, offset) {
  footstep(g.color !== -1, side);
  stepNearDoodles(g, game.time);
  if (g.color < 0) return;
  const x = g.x - dx * offset + dy * side * FOOT_SPACING,
    y = g.y - dy * offset - dx * side * 5;
  const seed = Math.random(),
    id = g.color;
  game.prints.push({ x, y, angle: Math.atan2(dx, -dy), start: game.time, id, side, seed });
  if (game.prints.length > TRAILS.prints) tracks.discard(game.prints);
  const spot = { x: x + dy * side * (16 + seed * 21), y: y - dx * side * (16 + seed * 14) };
  if (
    seed > FLOWERS.seedThreshold &&
    !puddles.some((p) => near(p, spot, FLOWERS.puddleClearance)) &&
    !game.flowers.some((p) => near(p, spot, FLOWERS.spacing))
  ) {
    game.flowers.push({ ...spot, id, start: game.time, side, seed });
    if (game.flowers.length > TRAILS.flowers) petals.discard(game.flowers);
  }
  if (seed > 0.79) scatter(x, y, id, 3, 0.34);
}

export { enterPuddle, bloom, PUDDLE, step };
