import { woods, puddles } from './objects.js';
import {
  treePlacements,
  poolPlacements,
  positionFor,
  GROUND,
  decorative,
  portraitDoodles,
  framingFor,
} from './garden.js';
import { doodleCells, dandelions, paintedDoodles, placeDoodle } from './scenery.js';
import { surface, haze, stroke, oval } from '../rendering/pen.js';
import { random, near } from '../math.js';
import { view, canvas, ctx } from '../viewport.js';
import { game } from '../state.js';
import { resetCharacters } from '../gameplay/player.js';
import { makePaper } from '../rendering/paper.js';

let portrait, layout;
function frameOpening(framing) {
  portrait = framing === 'portrait';
  for (const [items, placements] of [
    [woods, treePlacements],
    [puddles, poolPlacements],
  ]) {
    for (const item of items) {
      const placement = placements.find((p) => p.key === item.key);
      Object.assign(item, positionFor(placement, framing));
    }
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
  view.ground = c.canvas;
}
function resize(restarting = false) {
  view.width = window.innerWidth;
  view.height = window.innerHeight;
  view.dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = view.width * view.dpr;
  canvas.height = view.height * view.dpr;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const framing = framingFor(view.width, view.height);
  if (!game.firstStep && framing !== layout) {
    layout = framing;
    frameOpening(framing);
    resetCharacters();
  } else if (restarting) resetCharacters();
  view.zoom =
    framing === 'portrait'
      ? Math.min(view.width / 642, view.height / 1050)
      : Math.min(view.width / 1380, view.height / 790);
  view.viewW = view.width / view.zoom;
  view.viewH = view.height / view.zoom;
  view.sheet = makePaper(Math.floor(view.width * view.dpr), Math.floor(view.height * view.dpr));
}

export { prepareGround, resize };
