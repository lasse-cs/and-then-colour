'use strict';
// Trail caps bound memory. Cache only after the last animated frame.
const TRAILS = { prints: 1700, flowers: 650, tileSize: 256, printSeconds: 5, flowerSeconds: 3 };
const GROUND = { width: 2880, height: 2040, scale: 1.28, seed: 8248 };
const PUDDLE = { enterRadius: 76, exitRadius: 84, rippleSeconds: 0.77 };
const HOLD_SECONDS = 0.22;
const CAMERA = { margin: 0.105, response: 5.5, verticalOffset: 62 };
const WALK = { accelerate: 8, brake: 6, faceThreshold: 0.14, backThreshold: -0.58 };
const FLOWERS = { seedThreshold: 0.42, puddleClearance: 98, spacing: 41 };

const el = (id) => document.getElementById(id);
const canvas = el('world'),
  ctx = canvas.getContext('2d', { alpha: false });
const treeImages = treesInPen.map((_, i) => sketchTree(i));
const paintImages = palette.map((_, i) => paintPool(i));
let width, height, zoom, dpr, sheet, ground, viewW, viewH;
let time = 0,
  lastTimestamp,
  paused = false,
  quiet = false;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const camera = { x: 0, y: 0 },
  keys = new Set();
const player = { size: 1 };
let aim = null,
  held = null,
  hintAt = 0,
  firstStep = false,
  bloomCount = 0;
const isComplete = () => bloomCount === woods.length;
let prints = [],
  flowers = [],
  sparks = [],
  rings = [];
const limits = { x: 1030, y: 640 };
const woods = [
  [-509, 24, 0, 0.98, 1],
  [501, 115, 3, 0.98, 1, 1],
  [196, -199, 2, 0.79, -1, 1],
  [-544, 361, 2, 0.79, 1],
  [501, 616, 2, 1.01, -1],
  [-900, -438, 1, 1.05, -1, 1],
  [-936, 149, 3, 1.12, -1],
  [872, -331, 1, 0.88, 1],
  [903, 442, 0, 1.02, -1],
  [-185, -578, 1, 1.1, 1],
].map(([x, y, type, size, dir, bird], i) => {
  let tr = { x, y, type, size, dir, bird, color: -1, previous: -1, start: 0, seed: i + 1 };
  tr.leaves = leavesFor(tr);
  return tr;
});
function resetCharacters() {
  Object.assign(player, { color: -1, puddle: null, jumpStart: null, coatColors: [] });
  sitOn(woods[0]);
  resetOkapi();
  camera.leftMargin = -player.x;
}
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
  aim = null;
}
const puddles = [
  [-285, 129, 0, 1.04],
  [258, -20, 1, 1],
  [-111, -191, 2, 0.89],
  [-853, -254, 1, 0.88],
  [517, -523, 0, 0.93],
  [874, 14, 2, 0.93],
  [-292, 577, 1, 0.92],
  [-811, 481, 2, 0.95],
].map(([x, y, id, size]) => ({ x, y, id, size, image: paintImages[id] }));
const near = (a, b, d = 125) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.55) < d;
let portrait, layout;
const widePositions = woods.slice(0, 5).map((o) => [o.x, o.y, o.size]);
const widePaint = puddles.slice(0, 3).map((o) => [o.x, o.y, o.size]);
function frameOpening(narrow) {
  // Compose the same clearing north to south for a portrait page. Once a
  // walk starts, preserve the map (and all trails) across orientation changes.
  portrait = narrow;
  const grove = narrow
    ? [
        [-227, -108, 0.86],
        [187, 405, 0.74],
        [199, -211, 0.75],
        [-233, 571, 0.81],
        [495, 603, 1],
      ]
    : widePositions;
  const pools = narrow
    ? [
        [-157, 155, 1],
        [176, -33, 0.92],
        [0, -294, 0.83],
      ]
    : widePaint;
  for (const [items, coords] of [
    [woods, grove],
    [puddles, pools],
  ]) {
    coords.forEach(([x, y, size], i) => Object.assign(items[i], { x, y, size }));
  }
  woods[9].x = narrow ? -536 : -185;
  puddles[6].x = narrow ? -498 : -292;
  if (!narrow && width / height < 1.46) {
    // Square displays see the northern and southern edges of the glade.
    puddles[4].x = 433;
    puddles[4].y = -399;
  } else {
    puddles[4].x = 517;
    puddles[4].y = -523;
  }
  prepareGround();
}
function prepareGround() {
  doodleCells.clear();
  dandelions.length = 0;
  paintedDoodles.clear();
  let c = surface(GROUND.width, GROUND.height, GROUND.scale),
    r = random(GROUND.seed);
  c.translate(GROUND.width / 2, GROUND.height / 2);
  for (const tr of woods) {
    haze(c, tr.x, tr.y - 1, 126 * tr.size, 13 * tr.size, 0.14);
    haze(c, tr.x + 4, tr.y + 4, 77 * tr.size, 6 * tr.size, 0.09);
  }
  // Short, scattered marks follow the plane of the clearing.
  for (let i = 0; i < 610; i++) {
    let x = (r() - 0.5) * 2610,
      y = (r() - 0.5) * 1820;
    if (Math.abs(x) < 245 && Math.abs(y) < 144 && r() > 0.18) continue;
    c.save();
    c.translate(x, y);
    c.globalAlpha = 0.23 + r() * 0.5;
    let scale = 0.48 + r() * 0.79;
    c.scale(scale, scale);
    if (r() < 0.33) {
      stroke(c, 'M-9 0 Q0 -2 7 0 M10 1L15 1.5', 1.14);
      if (r() < 0.3) stroke(c, 'M-14 3L-3 4', 1.02);
    } else {
      oval(c, 0, 0, 1.25, 0.77);
      if (r() < 0.66) oval(c, 4 + r() * 6, r() * 3, 1.1, 0.8);
      if (r() < 0.23) stroke(c, 'M-6 -1L-5 -3L-2 -1Z', 1);
    }
    c.restore();
  }
  for (const [x, y, size, name, dir] of decorative) {
    if (portrait && Math.abs(x) < 390) continue;
    placeDoodle(c, x, y, size, name, dir, 0.93);
  }
  if (portrait) {
    for (const row of portraitDoodles) placeDoodle(c, ...row);
  }
  for (let i = 0; i < 235; i++) {
    let x = (r() - 0.5) * 2580,
      y = (r() - 0.5) * 1730;
    if (Math.abs(x) < 724 && Math.abs(y) < 458) continue;
    if (portrait && Math.abs(x) < 360 && Math.abs(y) < 622) continue;
    if (decorative.some(([cx, cy]) => Math.abs(x - cx) < 91 && Math.abs(y - cy) < 57)) continue;
    if (woods.some((o) => Math.abs(o.x - x) < 175 * o.size && y > o.y - 332 * o.size && y < o.y + 35))
      continue;
    if (puddles.some((p) => near(p, { x, y }, 158))) continue;
    let pattern = r();
    const name = pattern < 0.64 ? 'tuft' : pattern < 0.84 ? 'stones' : 'sprout';
    placeDoodle(c, x, y, 0.52 + r() * 0.63, name, r() < 0.5 ? 1 : -1, 0.78);
  }
  // A dotted perimeter of fine grass is the boundary of the paper garden.
  for (let i = 0; i < 360; i++) {
    let edge = r() < 0.64,
      z = r() * 2 - 1,
      d = r() < 0.5 ? 1 : -1;
    let x = edge ? z * 1100 : d * (1082 + 35 * r()),
      y = edge ? d * (690 + 30 * r()) : z * 686;
    placeDoodle(c, x, y, 0.45 + r() * 0.54, 'tuft', d, 0.52);
  }
  ground = c.canvas;
}
function resize(restarting = false) {
  width = window.innerWidth;
  height = window.innerHeight;
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const framing = width < height * 1.02 ? 'portrait' : width < height * 1.46 ? 'square' : 'wide';
  if (!firstStep && framing !== layout) {
    layout = framing;
    frameOpening(framing === 'portrait');
    resetCharacters();
  } else if (restarting) resetCharacters();
  zoom = width < height * 1.02 ? Math.min(width / 642, height / 1050) : Math.min(width / 1380, height / 790);
  viewW = width / zoom;
  viewH = height / zoom;
  sheet = makePaper(Math.floor(width * dpr), Math.floor(height * dpr));
}
function announce(message, duration = 3.2) {
  el('message').textContent = message;
  el('message').classList.add('show');
  hintAt = time + duration;
}
function hideInstructions() {
  if (firstStep) return;
  firstStep = true;
  el('guidance').classList.add('hide');
  el('page').classList.add('walking');
}
function scatter(x, y, id, n, strength = 1) {
  if (reduced) return;
  for (let i = 0; i < n; i++) {
    let a = Math.random() * tau,
      f = (0.28 + Math.random() * 0.9) * strength;
    sparks.push({
      x,
      y,
      vx: Math.cos(a) * f * 112,
      vy: (Math.sin(a) * 90 - 105) * f,
      start: time,
      life: 0.4 + Math.random() * 0.65,
      id,
      sz: 2 + Math.random() * 5,
      star: i % 3 === 0,
    });
  }
}
function bloom(tree, id) {
  if (tree.color === id) return;
  const first = tree.color < 0;
  tree.previous = tree.color;
  tree.color = id;
  tree.start = time;
  scatter(tree.x, tree.y - 20, id, 22, 1.4);
  bloomSound();
  if (first) {
    bloomCount++;
    if (isComplete()) {
      updateMusic();
      player.coatColors.push(id);
      announce('Every tree is in bloom!', 6);
      for (let i = 0; i < 6; i++) scatter(tree.x - 150 + i * 60, tree.y - 180, i % 3, 12);
    } else announce(bloomCount + ' of ' + woods.length + ' trees in bloom', 2.7);
  }
}
function getPaint(p) {
  const first = player.color === -1;
  player.color = p.id;
  rings.push({ x: p.x, y: p.y, start: time, id: p.id });
  scatter(player.x, player.y, p.id, 23);
  dipSound();
  if (first) announce('Take the colour to a tree', 5);
}
const jumpDuration = 0.4;
function enterPuddle(g) {
  // Leave a small margin so steering along the rim can't trigger repeated hops.
  if (g.puddle && near(g, g.puddle, PUDDLE.exitRadius * g.puddle.size)) return;
  g.puddle = puddles.find((p) => near(g, p, PUDDLE.enterRadius * p.size));
  if (!g.puddle) return;
  if (!isComplete()) {
    if (g.color !== g.puddle.id) getPaint(g.puddle);
    return;
  }
  g.color = g.puddle.id;
  g.jumpStart = time;
}

// The spray spreads out from the boots, then falls back through the ripple.
function drawSplash(c, ring, age) {
  if (reduced || age >= 0.54) return;
  const col = palette[ring.id];
  c.save();
  c.translate(ring.x, ring.y);
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    for (let i = 0; i < 6; i++) {
      const u = clamp(age / (0.38 + 0.03 * i));
      const x = 7 + u * (55 + 11 * i);
      const y = -4 * u * (1 - u) * (20 + ((i * 17 + side * 6) % 31)) + u * ((i % 3) - 1) * 9;
      const size = (i % 2 ? 3 : 4.6) * (1 - u * u);
      oval(c, x, y, size * 1.55, size, i % 3 ? col.mid : col.light, 1, (u - 0.5) * 2.4);
      if (i % 2 === 0) oval(c, x - 1, y - 1, size * 0.42, size * 0.26, paper, 0.9);
    }
    c.restore();
  }
  c.restore();
}

function step(g, dx, dy, side, offset) {
  footstep(g.color !== -1, side);
  stepNearDoodles(g, time);
  if (g.color < 0) return;
  const x = g.x - dx * offset + dy * side * FOOT_SPACING,
    y = g.y - dy * offset - dx * side * 5;
  const seed = Math.random(),
    id = g.color;
  prints.push({ x, y, angle: Math.atan2(dx, -dy), start: time, id, side, seed });
  if (prints.length > TRAILS.prints) tracks.discard(prints);
  const spot = { x: x + dy * side * (16 + seed * 21), y: y - dx * side * (16 + seed * 14) };
  if (
    seed > FLOWERS.seedThreshold &&
    !puddles.some((p) => near(p, spot, FLOWERS.puddleClearance)) &&
    !flowers.some((p) => near(p, spot, FLOWERS.spacing))
  ) {
    flowers.push({ ...spot, id, start: time, side, seed });
    if (flowers.length > TRAILS.flowers) petals.discard(flowers);
  }
  if (seed > 0.79) scatter(x, y, id, 3, 0.34);
}
const stepsPerSecond = 4.158;
function walk(dt) {
  const g = player;
  let dx = +(keys.has('d') || keys.has('arrowright')) - +(keys.has('a') || keys.has('arrowleft'));
  let dy = +(keys.has('s') || keys.has('arrowdown')) - +(keys.has('w') || keys.has('arrowup'));
  let remaining = Infinity;
  if (dx || dy) {
    aim = null;
    held = null;
  }
  if (held && !held.swing && time - held.start > HOLD_SECONDS) aimAt(held, false);
  if (aim) {
    dx = aim.x - g.x;
    dy = aim.y - g.y;
    remaining = Math.hypot(dx, dy);
    if (remaining < 1) {
      if (aim.swing) sitOn(aim.swing);
      aim = null;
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
        if (touching && !d.touching) releaseSeeds(d, time);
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
  if (g.jumpStart !== null && (reduced || time - g.jumpStart >= jumpDuration)) {
    g.jumpStart = null;
    if (!g.coatColors.includes(g.color)) g.coatColors.push(g.color);
    rings.push({ x: g.x, y: g.y, start: time, id: g.color, splash: true });
    dipSound();
    stepNearDoodles(g, time);
  }
  if (!walking) {
    g.gait = clamp(g.gait - dt * WALK.brake);
    if (!g.gait) g.phase = Math.floor(g.phase) + 0.5;
  }
  if (firstStep && g.color < 0 && !hintAt) announce('Step into a puddle of paint', 4.5);
  if (time > hintAt && hintAt > 0) {
    el('message').classList.remove('show');
    hintAt = -1;
  }
  if (!firstStep) return;
  // Keep the opening view steady while she walks towards the centre.
  // Otherwise the camera can pull a held pointer behind her on the first step.
  camera.leftMargin = Math.min(camera.leftMargin, Math.max(0, -g.x));
  const pursue = (pos, span, limit, extraMargin = 0) => {
    const margin = Math.max(span * CAMERA.margin, extraMargin);
    return Math.sign(pos) * clamp((Math.abs(pos) - margin) * 1.04, 0, Math.max(0, limit + 300 - span * 0.5));
  };
  const delay = reduced ? 1 : 1 - Math.exp(-CAMERA.response * dt);
  camera.x = lerp(camera.x, pursue(g.x, viewW, limits.x, camera.leftMargin), delay);
  camera.y = lerp(camera.y, pursue(g.y - CAMERA.verticalOffset, viewH, limits.y), delay);
}
function drawPrint(c, p) {
  c.save();
  c.translate(p.x, p.y);
  c.rotate(p.angle);
  c.scale(p.side, 1);
  let k = palette[p.id],
    age = time - p.start;
  c.globalAlpha = 0.94 - 0.26 * clamp(age / TRAILS.printSeconds);
  haze(c, 0, 0, 21 + p.seed * 9, 28, 0.22, k.wash);
  fill(c, 'M-5 1 Q-8 -10 -1 -10 Q7 -10 5 0 Q4 3 -5 1 M-4 4L4 4 Q6 11 0 10 Q-5 11 -4 4', k.mid);
  oval(c, 9, -4 + p.seed * 7, 0.85 + p.seed * 1.8, 1.3, k.mid);
  oval(c, 7 + p.seed * 7, 5, 0.91, 1.3, k.mid);
  stroke(c, 'M-3 -4Q-3 -8 0 -8', 1, 0.75, k.light);
  c.restore();
}
function flower(c, f) {
  const col = palette[f.id],
    h = 16 + 19 * f.seed;
  const a = clamp((time - f.start - 0.1) * 2.4);
  if (a <= 0) return;
  c.save();
  c.translate(f.x, f.y);
  c.scale(f.side * a, a);
  c.rotate(0.06 * Math.sin(time * 2 + f.seed * 10) * clamp(TRAILS.flowerSeconds - (time - f.start)));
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
const visible = (p, margin = 95) =>
  Math.abs(p.x - camera.x) < viewW / 2 + margin && Math.abs(p.y - camera.y) < viewH / 2 + margin;
// When a mark finishes animating, draw it into small, reusable sections of
// the paper. At the trail limit, only the sections touched by a departing
// mark need repainting. Keep a one-pixel gutter for smooth camera motion.
function markLayer(settleAt, render) {
  const side = TRAILS.tileSize,
    tiles = new Map();
  let collection,
    cursor = 0;
  const coord = (v) => Math.floor(v / side);
  function change(mark, remove) {
    for (let y = coord(mark.y - 52); y <= coord(mark.y + 46); y++) {
      for (let x = coord(mark.x - 46); x <= coord(mark.x + 46); x++) {
        const key = x + ',' + y;
        if (!tiles.has(key)) tiles.set(key, { x: x * side, y: y * side, marks: new Set() });
        const tile = tiles.get(key);
        if (remove) tile.marks.delete(mark);
        else tile.marks.add(mark);
        tile.dirty = true;
        if (!tile.marks.size) tiles.delete(key);
      }
    }
  }
  function discard(list) {
    const oldest = list.shift();
    if (collection === list && cursor > 0) {
      change(oldest, true);
      cursor--;
    }
  }
  function draw(c, list) {
    if (collection !== list) {
      tiles.clear();
      cursor = 0;
      collection = list;
    }
    while (cursor < list.length && time - list[cursor].start >= settleAt) change(list[cursor++], false);
    for (const tile of tiles.values()) {
      const { x, y } = tile;
      if (
        x + side < camera.x - viewW / 2 ||
        x > camera.x + viewW / 2 ||
        y + side < camera.y - viewH / 2 ||
        y > camera.y + viewH / 2
      )
        continue;
      if (tile.dirty) {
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
function paintScene() {
  let c = ctx;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(sheet, 0, 0);
  c.setTransform(
    dpr * zoom,
    0,
    0,
    dpr * zoom,
    dpr * (width * 0.5 - camera.x * zoom),
    dpr * (height * 0.5 - camera.y * zoom),
  );
  c.drawImage(ground, -GROUND.width / 2, -GROUND.height / 2, GROUND.width, GROUND.height);
  drawDoodlePaint(c, time);
  drawHooves(c);
  tracks.draw(c, prints);
  for (const p of puddles) if (visible(p, 130)) drawPuddle(c, p, reduced ? 0 : time);
  petals.draw(c, flowers);
  rings = rings.filter((p) => time - p.start < PUDDLE.rippleSeconds);
  for (const p of rings) {
    const a = (time - p.start) / PUDDLE.rippleSeconds,
      r = p.splash ? 9 + a * 63 : 30 + a * 76,
      b = new Path2D();
    b.ellipse(p.x, p.y, r, r * 0.4, 0, 0, tau);
    stroke(c, b, 2.8, 1 - a, '#ffffff');
    if (p.splash) drawSplash(c, p, time - p.start);
  }
  if (aim) {
    const cursor = new Path2D();
    cursor.ellipse(aim.x, aim.y, 11, 5.5, 0, 0, tau);
    stroke(c, cursor, 1.6, 0.68);
    oval(c, aim.x, aim.y, 2.5, 1.7);
  }
  // Interleave the two walkers with the trunks so the okapi can take cover.
  const behind = okapi.y < player.y;
  const first = Math.min(okapi.y, player.y) + 32;
  const last = Math.max(okapi.y, player.y) + 32;
  for (const tr of woods) if (tr.y <= first && visible(tr, 415)) drawTree(c, tr, time, player);
  if (behind) drawOkapi(c, time);
  else if (!player.swing) drawGirl(c, player, time);
  for (const tr of woods) if (tr.y > first && tr.y <= last && visible(tr, 415)) drawTree(c, tr, time, player);
  if (!behind) drawOkapi(c, time);
  else if (!player.swing) drawGirl(c, player, time);
  for (const tr of woods) if (tr.y > last && visible(tr, 415)) drawTree(c, tr, time, player);
  sparks = sparks.filter((p) => time - p.start < p.life);
  for (const p of sparks) {
    let age = time - p.start,
      alpha = 1 - age / p.life;
    let x = p.x + age * p.vx,
      y = p.y + age * p.vy + 156 * age * age;
    if (p.star) sparkle(c, x, y, p.sz * alpha * 1.8, palette[p.id].mid, alpha);
    else oval(c, x, y, p.sz * alpha, p.sz * alpha, palette[p.id].mid, alpha);
  }
  if (!reduced) {
    for (let i = 0; i < 21; i++) {
      const x = camera.x + (((i * 1747 + time * 11 + Math.sin(time + i) * 2) % viewW) - viewW / 2);
      const y = camera.y + (((i * 661 + time * 5 + Math.sin(time * 0.9 + i) * 10) % viewH) - viewH / 2);
      const size = 1 + Math.sin(i * 660);
      oval(
        c,
        x,
        y,
        size * 1.5,
        size * 0.76,
        isComplete() ? palette[i % 3].mid : ink,
        0.17 + 0.12 * Math.sin(i + time),
        time * 0.7 + i,
      );
    }
  }
}
function frame(now) {
  const dt = Math.min((now - lastTimestamp) / 1000 || 0, 0.06);
  lastTimestamp = now;
  if (!paused && !document.hidden) {
    time += dt;
    walk(dt);
    moveOkapi(dt);
    paintScene();
  }
  requestAnimationFrame(frame);
}
applyLevels();
function forgetMovement() {
  keys.clear();
  held = null;
  aim = null;
}
function confirmRestart(ask) {
  el('actions').hidden = ask;
  el('confirm').hidden = !ask;
  el(ask ? 'keep' : 'resume').focus();
}
function pause() {
  if (paused) return;
  forgetMovement();
  paused = true;
  fadeAudio();
  el('progress').textContent = bloomCount + ' of ' + woods.length + ' trees in bloom';
  el('note').textContent = isComplete()
    ? 'Every tree is in bloom. Jump in a puddle to splash and change colour!'
    : 'Step into a puddle, then walk near a tree to bring its leaves back.';
  el('controls').textContent = matchMedia('(pointer:coarse)').matches
    ? 'Tap to walk, or hold and drag to steer.'
    : 'Use WASD, the arrow keys, or click to walk.';
  el('controls').textContent += ' Tap a swing to sit down.';
  confirmRestart(false);
  el('menu').showModal();
}
function resume() {
  el('menu').close();
  paused = false;
  enableAudio();
  canvas.focus({ preventScroll: true });
}
function restart() {
  camera.x = camera.y = 0;
  woods.forEach((o) => {
    o.color = -1;
    o.previous = -1;
  });
  resetDoodles();
  time = 0;
  firstStep = false;
  bloomCount = 0;
  updateMusic();
  hintAt = 0;
  resize(true);
  prints = [];
  flowers = [];
  rings = [];
  sparks = [];
  el('guidance').classList.remove('hide');
  el('page').classList.remove('walking');
  el('message').classList.remove('show');
  resume();
}
el('pause').onclick = pause;
el('sound').onclick = toggleSound;
el('resume').onclick = resume;
el('restart').onclick = () => confirmRestart(true);
el('keep').onclick = () => confirmRestart(false);
el('clear').onclick = restart;
el('menu').addEventListener('cancel', (e) => {
  e.preventDefault();
  if (el('confirm').hidden) resume();
  else confirmRestart(false);
});
const full = el('expand');
full.hidden = !document.fullscreenEnabled;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    full.hidden = true;
  }
};
document.addEventListener('fullscreenchange', () => {
  full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
});
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.altKey || e.ctrlKey) return;
  const k = e.key.toLowerCase();
  if (k === 'm' && !e.repeat) {
    toggleSound();
    return;
  }
  if (paused) {
    if (k === 'p' && !e.repeat && el('confirm').hidden) resume();
    return;
  }
  if ((k === 'escape' || k === 'p') && !e.repeat) {
    e.preventDefault();
    pause();
    return;
  }
  if (['arrowleft', 'arrowup', 'arrowright', 'arrowdown', 'a', 'w', 's', 'd'].includes(k)) {
    e.preventDefault();
    if (!e.repeat) enableAudio();
    keys.add(k);
  }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
function aimAt(e, snap = true) {
  aim = {
    x: clamp((e.clientX - width / 2) / zoom + camera.x, -limits.x, limits.x),
    y: clamp((e.clientY - height / 2) / zoom + camera.y, -limits.y, limits.y),
  };
  if (snap) {
    const x = (aim.x - okapi.x) * okapi.dir,
      y = aim.y - okapi.y;
    if ((Math.abs(x) < 47 && y > -78 && y < 0) || (x > 16 && x < 74 && y > -137 && y <= -72)) {
      greetOkapi();
      aim = null;
      return;
    }
    for (const d of dandelions) {
      const dx = aim.x - d.x - 6 * d.size * d.dir;
      const dy = aim.y - d.y + 63 * d.size;
      if (Math.hypot(dx, dy) < Math.max(23 * d.size, 18 / zoom)) {
        releaseSeeds(d, time);
        aim = null;
        return;
      }
    }
    // Test the hanging ropes and seat before the trunk, with room for a fingertip.
    for (const tree of woods) {
      if (tree.type !== 0) continue;
      const ground = swingGround(tree);
      const y = (aim.y - tree.y) / tree.size;
      const x = ((aim.x - ground.x) * tree.dir) / tree.size;
      const centre = swingOffset(time) * clamp((y + 171) / 114);
      if (y >= -173 && y <= -29 && Math.abs(x - centre) <= 36) {
        aim = { ...ground, swing: tree };
        held.swing = true;
        return;
      }
    }
    // Tapping the trunk is a request to visit the base. Leave the broad,
    // open gaps among the boughs available as ordinary walk targets.
    const tree = woods.find(
      (o) => Math.abs(aim.x - o.x) < 42 * o.size && aim.y > o.y - 200 * o.size && aim.y <= o.y + 10,
    );
    if (tree) aim = { x: tree.x, y: tree.y + 32 };
  }
}
canvas.addEventListener('pointerdown', (e) => {
  if (paused || e.button !== 0 || !e.isPrimary) return;
  canvas.focus();
  enableAudio();
  held = { id: e.pointerId, start: time, clientX: e.clientX, clientY: e.clientY };
  canvas.setPointerCapture(e.pointerId);
  aimAt(e);
});
canvas.addEventListener('pointermove', (e) => {
  if (held?.id === e.pointerId) {
    if (held.swing && Math.hypot(e.clientX - held.clientX, e.clientY - held.clientY) < 9) return;
    held.swing = false;
    held.clientX = e.clientX;
    held.clientY = e.clientY;
    aimAt(e, false);
  }
});
canvas.addEventListener('pointerup', (e) => {
  if (held?.id === e.pointerId) {
    if (!held.swing && time - held.start > HOLD_SECONDS) aim = null;
    held = null;
  }
});
canvas.addEventListener('pointercancel', forgetMovement);
window.addEventListener('blur', forgetMovement);
document.addEventListener('visibilitychange', () => {
  forgetMovement();
  if (document.hidden) fadeAudio();
  else if (unlocked) enableAudio();
});
window.addEventListener('resize', () => {
  resize();
  paintScene();
});
resize();
paintScene();
requestAnimationFrame(frame);
