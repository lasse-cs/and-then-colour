/** @import { Framing, Placement } from './garden.js' */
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
import { clearGround, addGroundInk } from '../rendering/ground.js';
import { haze, stroke, oval } from '../rendering/pen.js';
import { random, near } from '../math.js';
import { view, canvas, ctx } from '../viewport.js';
import { game } from '../state.js';
import { resetCharacters } from '../gameplay/player.js';
import { makePaper } from '../rendering/paper.js';

let portrait = false;
/** @type {Framing | undefined} */
let layout;
/** @param {Framing} framing */
function frameOpening(framing) {
  portrait = framing === 'portrait';
  /** @param {Placement[]} items @param {Placement[]} placements */
  function positionItems(items, placements) {
    for (const item of items) {
      const placement = placements.find((p) => p.key === item.key);
      if (!placement) throw new Error('Missing placement for ' + item.key);
      Object.assign(item, positionFor(placement, framing));
    }
  }
  positionItems(woods, treePlacements);
  positionItems(puddles, poolPlacements);
  prepareGround();
}
function prepareGround() {
  doodleCells.clear();
  dandelions.length = 0;
  paintedDoodles.clear();
  clearGround();
  const r = random(GROUND.seed);
  for (const { x, y, size } of woods) {
    addGroundInk(x, y, 130 * size, (c) => {
      haze(c, x, y - 1, 126 * size, 13 * size, 0.14);
      haze(c, x + 4, y + 4, 77 * size, 6 * size, 0.09);
    });
  }
  // Short, scattered marks follow the plane of the clearing.
  for (let i = 0; i < 610; i++) {
    let x = (r() - 0.5) * 2610,
      y = (r() - 0.5) * 1820;
    if (Math.abs(x) < 245 && Math.abs(y) < 144 && r() > 0.18) continue;
    // Resolve randomness once so tiles agree at their shared edges.
    const opacity = 0.23 + r() * 0.5;
    const scale = 0.48 + r() * 0.79;
    const line = r() < 0.33;
    const second = r() < (line ? 0.3 : 0.66);
    const px = !line && second ? 4 + r() * 6 : 0;
    const py = !line && second ? r() * 3 : 0;
    const triangle = !line && r() < 0.23;
    addGroundInk(x, y, 22, (c) => {
      c.save();
      c.translate(x, y);
      c.globalAlpha = opacity;
      c.scale(scale, scale);
      if (line) {
        stroke(c, 'M-9 0 Q0 -2 7 0 M10 1L15 1.5', 1.14);
        if (second) stroke(c, 'M-14 3L-3 4', 1.02);
      } else {
        oval(c, 0, 0, 1.25, 0.77);
        if (second) oval(c, px, py, 1.1, 0.8);
        if (triangle) stroke(c, 'M-6 -1L-5 -3L-2 -1Z', 1);
      }
      c.restore();
    });
  }
  for (const [x, y, size, name, dir] of decorative) {
    if (portrait && Math.abs(x) < 390) continue;
    placeDoodle(addGroundInk, x, y, size, name, dir, 0.93);
  }
  if (portrait) {
    for (const row of portraitDoodles) placeDoodle(addGroundInk, ...row);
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
    placeDoodle(addGroundInk, x, y, 0.52 + r() * 0.63, name, r() < 0.5 ? 1 : -1, 0.78);
  }
  // A dotted perimeter of fine grass is the boundary of the paper garden.
  for (let i = 0; i < 360; i++) {
    let edge = r() < 0.64,
      z = r() * 2 - 1,
      d = r() < 0.5 ? 1 : -1;
    let x = edge ? z * 1100 : d * (1082 + 35 * r()),
      y = edge ? d * (690 + 30 * r()) : z * 686;
    placeDoodle(addGroundInk, x, y, 0.45 + r() * 0.54, 'tuft', d, 0.52);
  }
}
function resize(restarting = false) {
  view.width = window.innerWidth;
  view.height = window.innerHeight;
  view.dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.floor(view.width * view.dpr);
  const height = Math.floor(view.height * view.dpr);
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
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
  view.sheet ??= makePaper(ctx);
}

export { prepareGround, resize };
