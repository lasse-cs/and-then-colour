/** @import { Ring } from '../state.js' */
import { reduced, ctx, view, visible } from '../viewport.js';
import { palette, paper, ink } from '../art/palette.js';
import { clamp, tau } from '../math.js';
import { oval, stroke } from './pen.js';
import { camera, game, player } from '../state.js';
import { drawGround } from './ground.js';
import { drawDoodlePaint } from '../world/scenery.js';
import { drawHooves, drawOkapi } from '../art/okapi.js';
import { tracks, petals } from './trails.js';
import { puddles, woods, isComplete } from '../world/objects.js';
import { drawPuddle, sparkle } from './puddles.js';
import { PUDDLE } from '../gameplay/paint.js';
import { okapi } from '../gameplay/okapi.js';
import { drawTree } from './trees.js';
import { drawGirl } from '../art/girl.js';

// The spray spreads out from the boots, then falls back through the ripple.
/**
 * @param {CanvasRenderingContext2D} c
 * @param {Ring} ring
 * @param {number} age
 */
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

function paintScene() {
  let c = ctx;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = view.sheet ?? paper;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  c.setTransform(
    view.dpr * view.zoom,
    0,
    0,
    view.dpr * view.zoom,
    view.dpr * (view.width * 0.5 - camera.x * view.zoom),
    view.dpr * (view.height * 0.5 - camera.y * view.zoom),
  );
  drawGround(c);
  drawDoodlePaint(c, game.time);
  drawHooves(c);
  tracks.draw(c, game.prints);
  for (const p of puddles) if (visible(p, 130)) drawPuddle(c, p, reduced ? 0 : game.time);
  petals.draw(c, game.flowers);
  for (const p of game.rings) {
    if (!visible(p, 130)) continue;
    const a = (game.time - p.start) / PUDDLE.rippleSeconds,
      r = p.splash ? 9 + a * 63 : 30 + a * 76,
      b = new Path2D();
    b.ellipse(p.x, p.y, r, r * 0.4, 0, 0, tau);
    stroke(c, b, 2.8, 1 - a, '#ffffff');
    if (p.splash) drawSplash(c, p, game.time - p.start);
  }
  if (game.aim && visible(game.aim, 16)) {
    const cursor = new Path2D();
    cursor.ellipse(game.aim.x, game.aim.y, 11, 5.5, 0, 0, tau);
    stroke(c, cursor, 1.6, 0.68);
    oval(c, game.aim.x, game.aim.y, 2.5, 1.7);
  }
  // Interleave the two walkers with the trunks so the okapi can take cover.
  const behind = okapi.y < player.y;
  const first = Math.min(okapi.y, player.y) + 32;
  const last = Math.max(okapi.y, player.y) + 32;
  for (const tr of woods) if (tr.y <= first && visible(tr, 415)) drawTree(c, tr, game.time, player);
  if (behind) drawOkapi(c, game.time);
  else if (!player.swing) drawGirl(c, player, game.time);
  for (const tr of woods)
    if (tr.y > first && tr.y <= last && visible(tr, 415)) drawTree(c, tr, game.time, player);
  if (!behind) drawOkapi(c, game.time);
  else if (!player.swing) drawGirl(c, player, game.time);
  for (const tr of woods) if (tr.y > last && visible(tr, 415)) drawTree(c, tr, game.time, player);
  for (const p of game.sparks) {
    let age = game.time - p.start,
      alpha = 1 - age / p.life;
    let x = p.x + age * p.vx,
      y = p.y + age * p.vy + 156 * age * age;
    if (!visible({ x, y }, 24)) continue;
    if (p.star) sparkle(c, x, y, p.sz * alpha * 1.8, palette[p.id].mid, alpha);
    else oval(c, x, y, p.sz * alpha, p.sz * alpha, palette[p.id].mid, alpha);
  }
  if (!reduced) {
    for (let i = 0; i < 21; i++) {
      const x =
        camera.x +
        (((i * 1747 + game.time * 11 + Math.sin(game.time + i) * 2) % view.viewW) - view.viewW / 2);
      const y =
        camera.y +
        (((i * 661 + game.time * 5 + Math.sin(game.time * 0.9 + i) * 10) % view.viewH) - view.viewH / 2);
      const size = 1 + Math.sin(i * 660);
      oval(
        c,
        x,
        y,
        size * 1.5,
        size * 0.76,
        isComplete() ? palette[i % 3].mid : ink,
        0.17 + 0.12 * Math.sin(i + game.time),
        game.time * 0.7 + i,
      );
    }
  }
}

export { paintScene };
