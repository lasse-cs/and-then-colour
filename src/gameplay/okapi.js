/** @import { Point, Tree } from '../state.js' */
/** @typedef {Point & {angle: number, born: number, trust: number, colour: string}} Hoofprint */
import { player, game } from '../state.js';
import { woods, isComplete } from '../world/objects.js';
import { limits } from '../world/garden.js';
import { near, clamp, tau } from '../math.js';
import { palette } from '../art/palette.js';

const OKAPI = {
  trustPerSecond: 0.65,
  greetingSeconds: 3,
  printSeconds: 4,
  flightRadius: 205,
  trustReduction: 130,
};

const okapi = createOkapi(1);
function resetOkapi() {
  Object.assign(okapi, createOkapi(Math.random() < 0.5 ? -1 : 1));
}
/** @param {number} side */
function createOkapi(side) {
  // Start in the outer grove, beyond the usual opening view.
  return {
    x: side * 843,
    y: side < 0 ? -55 : 185,
    dir: -side,
    vx: 0,
    vy: 0,
    turn: -side,
    heading: side > 0 ? Math.PI : 0,
    lookAt: 0,
    nuzzle: 0,
    phase: 0,
    gait: 0,
    prints: /** @type {Hoofprint[]} */ ([]),
    nextColour: 0,
    trust: 0,
    greeting: -Infinity,
    refuge: /** @type {(Point & {tree: Tree}) | null} */ (null),
    lastTree: /** @type {Tree | null} */ (null),
    waitUntil: 0,
    destination: /** @type {Point | null} */ (null),
    side,
    moving: false,
    friendly: false,
    alert: 0,
  };
}

function hideOkapi() {
  const o = okapi;
  if (o.refuge) return;
  // Pick among safe trunks. Reward a clear route away from the girl and
  // enough room for a run, without preferring the nearest or farthest tree.
  const awayX = o.x - player.x,
    awayY = o.y - player.y;
  const separation = Math.max(1, Math.hypot(awayX, awayY));
  let best = -Infinity;
  for (const tree of woods) {
    const x = tree.x,
      y = Math.max(-limits.y, tree.y - 48);
    const dx = x - o.x,
      dy = y - o.y;
    const distance = Math.hypot(dx, dy);
    if (distance < 160 || near(player, { x, y }, 265)) continue;
    const away = (dx * awayX + dy * awayY) / (distance * separation);
    const score =
      away + 1.45 * Math.random() - Math.abs(distance - 540) / 950 - (tree === o.lastTree ? 1 : 0);
    if (score > best) {
      best = score;
      o.refuge = { x, y, tree };
    }
  }
  if (!o.refuge) return;
  // Bow the first part of the run away from the approaching player.
  const dx = o.refuge.x - o.x,
    dy = o.refuge.y - o.y;
  const bend = Math.sign(dx * awayY - dy * awayX) * 0.19;
  o.destination = {
    x: clamp(o.x + dx * 0.42 - dy * bend, -limits.x, limits.x),
    y: clamp(o.y + dy * 0.42 + dx * bend, -limits.y, limits.y),
  };
}

function greetOkapi() {
  if (okapi.friendly) okapi.greeting = game.time;
  else hideOkapi();
}

/** @param {typeof okapi} o @param {number} distance */
function okapiTarget(o, distance) {
  if (o.friendly) {
    const greeting = game.time - o.greeting < OKAPI.greetingSeconds;
    // Keep a side instead of changing the target whenever the girl overtakes us.
    if (Math.abs(player.x) > limits.x - 128) o.side = -Math.sign(player.x);
    const x = player.x + o.side * (greeting ? 97 : 122);
    const y = player.y + (greeting ? 3 : -4);
    const gap = Math.hypot(x - o.x, y - o.y);
    if (gap > (greeting ? 4 : 48)) o.moving = true;
    if (gap < 3) o.moving = false;
    return o.moving ? { x, y } : null;
  }

  if (!game.firstStep && !o.refuge) return null;
  if (!o.refuge && distance < OKAPI.flightRadius - OKAPI.trustReduction * o.trust) hideOkapi();
  if (o.refuge) {
    if (o.destination && Math.hypot(o.destination.x - o.x, o.destination.y - o.y) < 70) o.destination = null;
    if (Math.hypot(o.refuge.x - o.x, o.refuge.y - o.y) > 5) return o.destination || o.refuge;
    o.lastTree = o.refuge.tree;
    o.refuge = null;
    o.destination = null;
    o.waitUntil = game.time + 3 + Math.random() * 4;
  }
  // Take a few exploratory steps, then pause to look around. These targets
  // stay fixed even if the girl moves away. Only a friend tracks her position.
  if (o.destination && Math.hypot(o.destination.x - o.x, o.destination.y - o.y) < 5) {
    o.destination = null;
    o.waitUntil = game.time + 4 + Math.random() * 5;
  }
  if (!o.destination && game.time >= o.waitUntil) {
    const curious = o.trust >= 0.3 && distance > 440 - 200 * o.trust;
    const angle = curious ? Math.atan2(player.y - o.y, player.x - o.x) : Math.random() * tau;
    const length = curious ? 190 : 65 + 70 * Math.random();
    const x = clamp(o.x + Math.cos(angle) * length, -limits.x + 40, limits.x - 40);
    const y = clamp(o.y + Math.sin(angle) * length, -limits.y + 30, limits.y - 30);
    if (Math.hypot(player.x - x, player.y - y) > 235 - 100 * o.trust) o.destination = { x, y };
    else o.waitUntil = game.time + 3;
  }
  return o.destination;
}

/** @param {number} dt */
function moveOkapi(dt) {
  const o = okapi;
  o.trust = Math.min(game.bloomCount / woods.length, o.trust + dt * OKAPI.trustPerSecond);
  if (isComplete() && o.trust === 1 && !o.friendly) {
    o.friendly = true;
    o.refuge = o.destination = null;
    o.side = o.x < player.x ? -1 : 1;
  }
  const distance = Math.hypot(player.x - o.x, player.y - o.y);
  const target = okapiTarget(o, distance);
  const dx = target ? target.x - o.x : 0,
    dy = target ? target.y - o.y : 0;
  const remaining = Math.hypot(dx, dy);
  const vertical = remaining ? Math.abs(dy) / remaining : 0;
  const pace = o.refuge ? 224 - 56 * vertical : o.friendly ? 190 - 42 * vertical : 65;
  const acceleration = o.refuge ? 650 : 460;
  // Brake before reversing. Turn in place for tight corners so the body
  // never slides backwards or orbits a close target.
  const oldSpeed = Math.hypot(o.vx, o.vy);
  let heading = o.heading;
  if (remaining > 2) heading = Math.atan2(dy, dx);
  else if (!target && oldSpeed < 2 && game.time > o.lookAt && Math.abs(player.x - o.x) > 30)
    heading = player.x < o.x ? Math.PI : 0;
  const delta = heading - o.heading;
  const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
  const braking = Math.abs(angle) > 0.75 && oldSpeed > 1;
  if (!braking) {
    const turnRate = 4.1 + 0.8 * o.gait;
    o.heading += clamp(angle * (1 - Math.exp(-9 * dt)), -turnRate * dt, turnRate * dt);
  }
  const speed =
    Math.abs(angle) > 0.42 ? 0 : Math.min(pace, Math.sqrt(1.6 * acceleration * remaining), remaining * 6);
  const paceNow = oldSpeed + clamp(speed - oldSpeed, -acceleration * dt, acceleration * dt);
  if (paceNow > 10) o.lookAt = game.time + 0.32;
  o.turn = Math.cos(o.heading);
  o.dir = o.turn < 0 ? -1 : 1;
  o.vx = paceNow * o.turn;
  o.vy = paceNow * Math.sin(o.heading);
  const travel = paceNow * dt;
  o.x = clamp(o.x + o.vx * dt, -limits.x, limits.x);
  o.y = clamp(o.y + o.vy * dt, -limits.y, limits.y);
  o.alert += ((o.refuge ? 1 : 0) - o.alert) * Math.min(1, dt * 7);
  const greeting =
    o.friendly &&
    game.time - o.greeting < OKAPI.greetingSeconds &&
    near(o, player, 103) &&
    (player.x - o.x) * o.turn > 80;
  o.nuzzle += ((greeting ? 1 : 0) - o.nuzzle) * (1 - Math.exp(-10 * dt));
  o.gait = clamp(paceNow / 65);
  const before = o.phase;
  // One distance clock for all four legs, even on a vertical run.
  o.phase = (o.phase + travel / 39) % 2;
  if (travel && Math.floor(before) !== Math.floor(o.phase)) {
    const side = o.phase < 1 ? -1 : 1;
    o.prints.push({
      x: o.x + (side * 8 * o.vy - 26 * o.vx) / paceNow,
      y: o.y + (-side * 6 * o.vx - 26 * o.vy) / paceNow,
      angle: Math.atan2(o.vx, -o.vy),
      born: game.time,
      trust: o.trust,
      colour: palette[o.nextColour++ % palette.length].mid,
    });
  }
  while (o.prints.length && game.time - o.prints[0].born > OKAPI.printSeconds) o.prints.shift();
}

export { moveOkapi, okapi, greetOkapi, OKAPI, resetOkapi };
