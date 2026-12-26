import { player, game } from './state.js';
import { woods, isComplete } from './world/objects.js';
import { limits } from './world/garden.js';
import { near, clamp, tau, lerp } from './math.js';
import { palette, fill, ink, stroke, paper, nib, oval, haze } from './pen.js';
import { visible, reduced } from './viewport.js';

const OKAPI = {
  trustPerSecond: 0.65,
  greetingSeconds: 3,
  printSeconds: 4,
  flightRadius: 205,
  trustReduction: 130,
};

const okapi = {};
function resetOkapi() {
  // Start in the outer grove, beyond the usual opening view.
  const side = Math.random() < 0.5 ? -1 : 1;
  Object.assign(okapi, {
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
    prints: [],
    nextColour: 0,
    trust: 0,
    greeting: -Infinity,
    refuge: null,
    lastTree: null,
    waitUntil: 0,
    destination: null,
    side,
    moving: false,
    friendly: false,
    alert: 0,
  });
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

function drawHooves(c) {
  for (const mark of okapi.prints) {
    if (!visible(mark, 12)) continue;
    c.save();
    c.translate(mark.x, mark.y);
    c.rotate(mark.angle);
    c.globalAlpha = 0.78 * clamp((OKAPI.printSeconds - game.time + mark.born) / 2.5);
    const tracks = 'M-1 4Q-8 5 -3 -6Q0 -5 -1 4 M1 4Q8 5 3 -6Q0 -5 1 4';
    if (mark.trust < 1) fill(c, tracks, ink, 1 - mark.trust);
    if (mark.trust) fill(c, tracks, mark.colour, mark.trust);
    c.restore();
  }
}

// Project each hip onto the ground plane. A leg keeps its own phase as
// it crosses from the near side to the far side during a turn.
function drawOkapiLegs(c, o, forward, depth) {
  const legs = [];
  for (const end of [-1, 1]) {
    for (const side of [-1, 1]) {
      const along = end * 27 - side * 5;
      const spread = 11 + 4 * end * depth;
      legs.push({
        end,
        side,
        x: along * forward - side * spread * depth,
        y: (along * depth + side * 12 * forward) * 0.17,
      });
    }
  }
  const trot = clamp((Math.hypot(o.vx, o.vy) - 70) / 95);
  for (const { end, side, x, y } of legs.sort((a, b) => a.y - b.y)) {
    const phase = (o.phase + (side > 0 ? 1 : 0) + (end > 0 ? 0.5 + 0.5 * trot : 0)) % 2;
    const swing = Math.max(phase - 1, 0);
    const along = phase <= 1 ? 0.5 - phase : swing - 0.5 - Math.sin(tau * swing) / Math.PI;
    const lift = Math.sin(Math.PI * swing) ** 2 * o.gait * (4 + 6 * trot * forward ** 2);
    const footX = x + 39 * along * o.gait * forward;
    const footY = y - 4 + 9 * along * o.gait * depth - lift;
    const bend = end < 0 ? -6 - lift * 0.3 : 2 + lift * 0.7;
    const shin = new Path2D();
    shin.moveTo(x, -47);
    shin.lineTo(lerp(x, footX, 0.45) + bend * forward, lerp(-47, footY, 0.52));
    shin.lineTo(footX, footY);
    stroke(c, shin, 8.5);
    stroke(c, shin, 5.2, 1, paper);
    stroke(c, shin, 5, clamp((5 - y) * 0.023), ink);
    const hoof = new Path2D();
    hoof.moveTo(footX - 3, footY - 3);
    hoof.lineTo(footX + 3, footY - 3);
    hoof.lineTo(footX + 5 + 1.6 * forward, footY + 4);
    hoof.lineTo(footX - 5 + 1.6 * forward, footY + 4);
    fill(c, hoof);
  }
}

// Side and end views share the same contours. The chest and rump overlap
// progressively as the animal turns, while the neck keeps its width.
function okapiBody(c, o, side, depth, sway, neck) {
  const rump = -24 * side,
    chest = 23 * side;
  const back = clamp(-depth * 2);
  const body = new Path2D();
  const hip = rump - 16,
    shoulder = chest + 16;
  body.moveTo(hip, -37);
  // Keep both shoulders tangent to the neck, including when seen end-on.
  body.bezierCurveTo(hip - 10, -60, hip - 3, -72, rump - 14 + 13 * side, -76);
  body.bezierCurveTo(rump - 11.5 + 19.5 * side, -78, neck - 10 - 7 * side, -86, neck - 10, -112);
  body.lineTo(neck + 10, -112);
  body.bezierCurveTo(neck + 10 - 8 * side, -87, chest + 11.5 + 3 * side, -78, chest + 14 + 2 * side, -76);
  body.bezierCurveTo(shoulder + 3, -72, shoulder + 10, -60, shoulder, -37);
  body.lineTo(chest + 6, -37);
  body.quadraticCurveTo(chest - 4, -37, chest - 7 * side, -44);
  body.quadraticCurveTo(0, -41, rump + 7 * side, -44);
  body.quadraticCurveTo(rump + 4, -37, rump - 6, -37);
  body.closePath();
  fill(c, body, paper);
  fill(c, body, '#ad5136', o.trust);
  c.save();
  c.clip(body);
  // Slide the boundary around the silhouette. Each flank owns its
  // stripes right up to that boundary, even in a three-quarter view.
  const seam = -25 * depth;
  for (const hind of [true, false]) {
    const edge = hind ? hip - 9 : shoulder + 9;
    // Overlap slightly to avoid a hairline between antialiased edges.
    const join = hind ? seam + 0.65 : seam;
    const half = Math.abs(edge - join) / 2;
    if (half < 0.01) continue;
    const top = hind ? -57 : -51;
    c.save();
    c.translate((edge + join) / 2, 0);
    // Draw from the outside in, meeting at a common stripe height.
    if (!hind) c.scale(-1, 1);
    const outer = top - (hind ? 6 : 5) * side;
    const inner = -54 + 3 * depth + 5 * side;
    const white = new Path2D();
    white.moveTo(-half, -30);
    white.lineTo(-half, outer);
    white.quadraticCurveTo(0, top - 9, half, inner);
    white.lineTo(half, -30);
    fill(c, white, paper);
    for (let j = hind ? -1 : 0; j < 2; j++) {
      const offset = 5 + j * 9;
      const band = new Path2D();
      band.moveTo(-half, outer + offset);
      band.quadraticCurveTo(0, top + offset - 10, half, inner + offset);
      band.lineTo(half, inner + offset + (j < 0 ? 0 : 5));
      band.quadraticCurveTo(0, top + offset - 1, -half, outer + offset + 5);
      fill(c, band, ink);
    }
    c.restore();
  }
  c.restore();
  nib(c, body, 1.95);
  if (depth < 0) stroke(c, 'M-14 -75Q0 -83 14 -75', 1.6, back * (1 - side));
  if (depth <= 0) okapiTail(c, o, side, sway);
}

function okapiTail(c, o, side, sway) {
  c.save();
  c.translate(-39 * side, -66);
  c.rotate(0.12 * sway + o.gait * 0.25 * side);
  const tail = new Path2D();
  tail.moveTo(0, 0);
  tail.quadraticCurveTo(-13 * side, 9, -13 * side, 33);
  stroke(c, tail, 2.8);
  c.translate(-13 * side, 33);
  fill(c, 'M0 -6Q-7 5 -1 11Q6 4 0 -6');
  c.restore();
}

function okapiHead(c, o, side, depth, sway, t, neck) {
  // Hold a three-quarter glance throughout a sideways walk. Turn the
  // whole face away together only when heading into the distance.
  const turn = clamp((-depth - 0.38) / 0.43);
  const rear = turn * turn * (3 - 2 * turn);
  const profile = side * (1 - rear);
  const hello = o.nuzzle;
  c.translate(neck, -110 + sway + hello * 8);
  c.rotate(side * (hello * 0.32 + o.alert * 0.12 + sway * 0.045));
  for (const sign of [-1, 1]) {
    c.save();
    c.scale(sign, 1);
    c.rotate(-0.32 * o.alert + 0.08 * sway * sign * side);
    const ear = 'M6 -10Q5 -32 26 -37Q32 -18 12 -8Z';
    fill(c, ear, paper);
    fill(c, ear, '#ad5136', o.trust);
    nib(c, ear, 1.9);
    fill(c, 'M10 -14Q10 -26 23 -32Q23 -19 10 -14', ink, 0.76 * (1 - rear));
    c.restore();
  }
  const nose = 14 * profile;
  const face = new Path2D();
  face.moveTo(-20, -2);
  face.bezierCurveTo(-20, -29, 20, -29, 20, -2 - 3 * profile);
  face.quadraticCurveTo(20 + nose, 12, nose + 10, 18);
  face.quadraticCurveTo(nose, 25, nose - 10, 18);
  face.quadraticCurveTo(-20, 12, -20, -2);
  fill(c, face, paper);
  fill(c, face, '#98523b', o.trust);
  c.save();
  c.clip(face);
  // Foreshorten the features together as they round the far cheek.
  c.translate(24 * rear, 0);
  c.scale(1 - 0.88 * rear, 1);
  const cheek = new Path2D();
  // A continuous curve keeps the exposed cheek round as it turns.
  cheek.moveTo(-9, 25);
  cheek.bezierCurveTo(-28, 18, -27, -2, -15, 2);
  cheek.bezierCurveTo(-6, 5, 5, 7, 21 + nose, -2 * profile);
  cheek.lineTo(40, 25);
  cheek.closePath();
  fill(c, cheek, paper);
  const eyeHeight = 1 - clamp((rear - 0.43) / 0.22);
  for (const sign of [-1, 1]) {
    c.save();
    c.translate(6 * profile - 8 * rear + sign * (10 - 1.5 * profile - 4 * rear), -3 - sign * profile);
    c.scale(1, eyeHeight);
    if (hello > 0.45 || t % 4.6 < 0.12) stroke(c, 'M-4 -1Q0 4 4 -1', 2);
    else {
      oval(c, 0, 0, 4.1, 5.2);
      oval(c, 1, -1.7, 1.65, 1.65, paper);
      oval(c, -1, 2, 0.7, 0.7, paper, 0.85);
    }
    c.restore();
  }
  c.translate(nose, 13);
  oval(c, 0, 0, 11.5, 8);
  oval(c, 5, -2, 1.6, 1, paper);
  oval(c, -5, -2, 1.6, 1, paper);
  stroke(c, 'M-4 2Q0 6 4 2', 1.2, 0.9, paper);
  c.restore();
  c.save();
  c.clip(face);
  c.translate(-9 * side - 23 * (1 - rear), 0);
  fill(c, 'M-3 -19L4 -22L1 -11L4 -6L1 23L-4 11L-2 -3Z', ink);
  c.restore();
  nib(c, face, 1.95);
  if (hello > 0) {
    c.rotate(-hello * 0.32);
    c.translate(35, -29 + 3 * sway);
    c.globalAlpha *= hello;
    const heart = 'M0 5C-19 -6 -4 -14 0 -6C6 -14 17 -6 0 5Z';
    fill(c, heart, palette[0].mid);
    nib(c, heart, 1.3);
  }
}

function drawOkapi(c, t) {
  const o = okapi;
  if (!visible(o, 170)) return;
  const sway = reduced ? 0 : Math.sin(t * 2.1);
  const depth = Math.sin(o.heading);
  const side = Math.abs(o.turn);
  c.save();
  c.translate(o.x, o.y);
  haze(c, 0, 0, 37 + 23 * side, 8, 0.16);
  const bob = reduced ? 0 : -2 * o.gait * Math.sin(Math.PI * o.phase) ** 2;
  if (depth > 0) {
    c.save();
    c.translate(0, bob);
    c.scale(o.dir, 1);
    okapiTail(c, o, side, sway);
    c.restore();
  }
  drawOkapiLegs(c, o, o.turn, depth);
  c.scale(o.dir, 1);
  c.translate(0, bob);
  const neck = (37 + 7 * o.nuzzle) * side;
  okapiBody(c, o, side, depth, sway, neck);
  okapiHead(c, o, side, depth, sway, t, neck);
  c.restore();
}

export { moveOkapi, okapi, resetOkapi, drawHooves, drawOkapi, greetOkapi };
