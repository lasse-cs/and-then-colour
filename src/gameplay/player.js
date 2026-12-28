/** @import { Tree } from '../state.js' */
import { player, camera, game, keys } from '../state.js';
import { openingSwing, woods } from '../world/objects.js';
import { resetOkapi } from './okapi.js';
import { swingGround } from '../rendering/trees.js';
import { HOLD_SECONDS, aimAt } from '../input.js';
import { stepLength, jumpDuration } from './motion.js';
import { clamp, near } from '../math.js';
import { limits } from '../world/garden.js';
import { hideInstructions, announce } from '../ui.js';
import { dandelions, stepNearDoodles } from '../world/scenery.js';
import { releaseSeeds } from '../art/doodles.js';
import { enterPuddle, step, bloom } from './paint.js';
import { reduced, el } from '../viewport.js';
import { dipSound } from '../sound.js';
import { followPlayer } from './camera.js';

const WALK = { accelerate: 8, brake: 6, faceThreshold: 0.14, backThreshold: -0.58 };
function resetCharacters() {
  Object.assign(player, { color: -1, puddle: null, jumpStart: null, coatColors: [] });
  sitOn(openingSwing);
  resetOkapi();
  camera.leftMargin = -player.x;
}
/** @param {Tree} tree */
function sitOn(tree) {
  Object.assign(player, swingGround(tree), {
    swing: tree,
    gait: 0,
    phase: 0.5,
    back: false,
    dir: tree.dir,
    dx: 0,
    dy: 1,
  });
  game.aim = null;
}
const stepsPerSecond = 4.158;
/** @param {number} dt */
function walk(dt) {
  const g = player;
  let dx = +(keys.has('d') || keys.has('arrowright')) - +(keys.has('a') || keys.has('arrowleft'));
  let dy = +(keys.has('s') || keys.has('arrowdown')) - +(keys.has('w') || keys.has('arrowup'));
  let remaining = Infinity;
  if (dx || dy) {
    game.aim = null;
    game.held = null;
  }
  if (game.held && !game.held.swing && game.time - game.held.start > HOLD_SECONDS) aimAt(game.held, false);
  if (game.aim) {
    dx = game.aim.x - g.x;
    dy = game.aim.y - g.y;
    remaining = Math.hypot(dx, dy);
    if (remaining < 1) {
      if (game.aim.swing) sitOn(game.aim.swing);
      game.aim = null;
      dx = dy = 0;
    }
  }
  const mag = Math.hypot(dx, dy);
  let walking = false;
  if (mag > 0) {
    dx /= mag;
    dy /= mag;
    const speed = Math.min(remaining, dt * stepLength(dx, dy) * stepsPerSecond);
    const nx = clamp(g.x + dx * speed, -limits.x, limits.x);
    const ny = clamp(g.y + dy * speed, -limits.y, limits.y);
    const travel = Math.hypot(nx - g.x, ny - g.y);
    if (travel > 0) {
      g.swing = null;
      walking = true;
      hideInstructions();
      dx = (nx - g.x) / travel;
      dy = (ny - g.y) / travel;
      g.x = nx;
      g.y = ny;
      for (const d of dandelions) {
        const touching = near(g, d, 42);
        if (touching && !d.touching) releaseSeeds(d, game.time);
        d.touching = touching;
      }
      const length = stepLength(dx, dy);
      if (Math.abs(dx) > WALK.faceThreshold) g.dir = dx > 0 ? 1 : -1;
      g.back = dy < WALK.backThreshold;
      g.dx = dx;
      g.dy = dy;
      g.gait = clamp(g.gait + dt * WALK.accelerate);
      enterPuddle(g);
      const before = g.phase;
      g.phase = (g.phase + travel / length) % 2;
      if (g.jumpStart === null && Math.floor(before) !== Math.floor(g.phase)) {
        // The planted foot strikes as the other boot lifts, revealing its print.
        step(g, dx, dy, g.phase < 1 ? -1 : 1, (0.5 + (g.phase % 1)) * length);
      }
      if (g.color >= 0)
        for (const tree of woods) if (near(g, tree, 124 * tree.size + 16)) bloom(tree, g.color);
    }
  }
  // Finish even if a tap ended at the centre or the player released a key.
  if (g.jumpStart !== null && (reduced || game.time - g.jumpStart >= jumpDuration)) {
    g.jumpStart = null;
    if (!g.coatColors.includes(g.color)) g.coatColors.push(g.color);
    game.rings.push({ x: g.x, y: g.y, start: game.time, id: g.color, splash: true });
    dipSound();
    stepNearDoodles(g, game.time);
  }
  if (!walking) {
    g.gait = clamp(g.gait - dt * WALK.brake);
    if (!g.gait) g.phase = Math.floor(g.phase) + 0.5;
  }
  if (game.firstStep && g.color < 0 && !game.hintAt) announce('Step into a puddle of paint', 4.5);
  if (game.time > game.hintAt && game.hintAt > 0) {
    el('message').classList.remove('show');
    game.hintAt = -1;
  }
  followPlayer(g, dt);
}

export { walk, resetCharacters };
