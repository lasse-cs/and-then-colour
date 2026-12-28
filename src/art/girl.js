/** @import { Player } from '../state.js' */
import { tau, clamp, lerp } from '../math.js';
import { stepLength, FOOT_SPACING, jumpDuration } from '../gameplay/motion.js';
import { stroke, fill, nib, oval, outlineOf, haze } from '../rendering/pen.js';
import { ink, paper, palette } from './palette.js';
import { reduced } from '../viewport.js';

/** @param {Player} g @param {number} side */
function footPose(g, side) {
  const phase = (g.phase + (side === 1 ? 0 : 1)) % 2;
  const through = Math.max(0, phase - 1);
  const lift = Math.sin(through * Math.PI) ** 2;
  const travel = phase <= 1 ? 0.5 - phase : through - 0.5 - 0.22 * Math.sin(tau * through);
  const along = travel * stepLength(g.dx, g.dy);
  const forward = g.dir * g.dx;
  const lateral = side * g.dy;
  const toeOff = Math.sin(Math.PI * clamp((phase - 0.73) / 0.85)) ** 2;
  const heel = Math.sin(Math.PI * clamp((phase - 1.57) / 0.43)) ** 2;
  const stride = g.gait;
  const resting = side * g.dir * (g.back ? -1 : 1);
  const offsetX = along * forward + lateral * g.dir * FOOT_SPACING;
  // Ease the ends of vertical strides into the depth of the page.
  const offsetY = 8 * Math.tanh((along * g.dy) / 8) - side * g.dx * 2.1;
  return {
    x: lerp(resting * FOOT_SPACING, offsetX, stride),
    y: offsetY * stride,
    hip: lerp(resting * 5, lateral * g.dir * 5, stride),
    lift: (3.5 + 3.1 * forward) * lift * stride,
    angle: (toeOff * 0.46 - heel * 0.17) * forward * stride,
  };
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {ReturnType<typeof footPose>} f
 * @param {number} bodyY
 * @param {number} profile
 * @param {string} colour
 * @param {boolean} back
 * @param {boolean} far
 */
function drawLeg(c, f, bodyY, profile, colour, back, far) {
  const x = f.x,
    y = f.y - f.lift;
  const ankleY = y - 7;
  const hipY = bodyY - 26;
  const kneeX = lerp(f.hip, x, 0.48) + f.lift * 0.7 * profile;
  const kneeY = lerp(hipY, ankleY, 0.48);
  const leg = new Path2D();
  leg.moveTo(f.hip, hipY - 2);
  leg.lineTo(kneeX, kneeY);
  leg.lineTo(x, ankleY + 2);
  stroke(c, leg, 3.9, 1, far ? '#3d4862' : ink);
  c.save();
  c.translate(x, y);
  // Pivot on the toe during push-off so that the shoe never sinks into the ground.
  c.translate(6, 0);
  c.rotate(f.angle);
  c.translate(-6, 0);
  const boot = new Path2D();
  boot.moveTo(-4.7, -11);
  boot.lineTo(4, -11);
  boot.lineTo(4, -6);
  boot.quadraticCurveTo(6.3 + profile * 2, -5, 6.3 + profile * 2, -1);
  boot.quadraticCurveTo(3.6, 0.6, -5, 0.1);
  boot.closePath();
  fill(c, boot, far ? '#39445e' : ink);
  stroke(c, boot, 1.35);
  stroke(c, 'M-4 -8Q0 -7.4 3.6 -8', 1.25, 0.95, colour);
  if (!back) stroke(c, 'M2 -4.5L4 -3.6', 0.8, 0.76, paper);
  if (colour !== paper) stroke(c, 'M-5 0L6 0', 1.8, 1, colour);
  c.restore();
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} t
 * @param {number} walk
 * @param {string} colour
 */
function scarf(c, t, walk, colour) {
  const k = 3.3 * Math.sin(t * 2.4) - walk * 4 + 1.35 * walk * Math.sin(t * 6.3);
  c.save();
  c.translate(-13, -56);
  c.scale(1 + walk * 0.13, 1);
  let d =
    'M0 1C-14 15 -31 ' +
    (5 + k) +
    ' -50 ' +
    (14 + k) +
    ' L-43 ' +
    (4 + k) +
    ' L-51 ' +
    (-1 + k) +
    ' C-28 ' +
    (-7 + k) +
    ' -24 7 -3 -6Z';
  fill(c, d, colour);
  nib(c, d, 1.85);
  stroke(c, 'M-37 ' + (k - 2) + 'L-34 ' + (k + 9) + 'M-32 ' + (k - 1) + 'L-29 ' + (k + 9), 1.65, 0.88, paper);
  c.restore();
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} t
 * @param {boolean} back
 * @param {boolean} blink
 * @param {number} look
 * @param {boolean} smiling
 */
function head(c, t, back, blink, look, smiling) {
  const hair = '#1e2b47';
  // Swept bob and stray hairs.
  const bob =
    'M-30 16 Q-38 3 -33 -16 C-29 -35 -12 -40 2 -36 Q24 -37 32 -16 Q37 -6 35 13 Q35 23 41 26 Q35 28 30 24 L32 29 Q26 29 20 26 Q6 34 -14 28 Q-26 31 -35 24 L-33 21 L-41 24 Q-36 20 -35 9Z';
  fill(c, bob, hair);
  nib(c, bob, 1.75);
  nib(
    c,
    'M-34 10Q-42 -27 -14 -34 M-27 -29Q-5 -48 20 -31 M4 -36Q-5 -49 -12 -43 M3 -36Q7 -43 11 -41 M17 -34Q36 -29 37 2 M-34 -11Q-42 -5 -38 11 M34 -3Q40 11 38 15 M-31 7Q-33 26 -45 26 M32 12Q36 30 44 21',
    1.4,
    0.94,
  );
  if (!back) {
    c.save();
    c.translate(look * 8, 1 + look * 1.5);
    c.scale(1 - 0.18 * look, 1);
    const face = 'M-27 0 Q-24 -20 -5 -23 Q26 -26 26 4 Q27 25 2 27 Q-29 27 -27 0Z';
    fill(c, face, '#fffdf6');
    nib(c, face, 1.95);
    if (look < 0.5) oval(c, 25, 10, 4.1, 5.1, '#fffdf6');
    if (look < 0.5) stroke(c, 'M24 6Q31 4 28 12L25 15', 1.39);
    c.translate(look * 2, 0);
    // Her inner brows sit a little higher than their outer ends.
    stroke(c, 'M-17 6Q-13 6 -10 3 M5 3Q8 6 13 6', 1.65);
    for (const x of [-13, 9]) {
      if (blink) stroke(c, 'M' + (x - 3) + ' 12q3 2 6 -.5', 1.75);
      else oval(c, x + look, 11.6, 2.55, 3.85);
    }
    stroke(c, smiling ? 'M-5 19Q-2 23 2 19' : 'M-4 21Q-1.4 18.6 1.6 20.6', 1.4);
    stroke(c, 'M-20 14L-22 17M-17 15L-18 17M14 15L13 17M17 14L16 17', 0.94, 0.56);
    c.restore();
    const bangs =
      'M-30 -10Q-24 -32 -3 -32Q24 -32 29 -11L26 13Q16 6 14 -11 Q10 -3 1 0L4 -8 Q-7 2 -19 3 L-13 -5 Q-26 2 -28 16Z';
    fill(c, bangs, hair);
    stroke(c, bangs, 1.9);
    stroke(c, 'M-27 8Q-25 17 -19 23 M17 -8Q20 7 29 10 M-28 4Q-18 5 -8 -4', 1.4);
  } else {
    stroke(c, 'M-29 -3Q-31 14 -24 17 M15 24Q21 18 20 11 M-18 24L-20 16', 1, 0.7, paper);
  }
  stroke(
    c,
    'M-27 -14Q-23 -24 -14 -27 M-22 -16L-18 -21 M-12 -28L-8 -29 M18 -25Q22 -24 25 -18',
    1.35,
    0.79,
    paper,
  );
  stroke(c, 'M21 -12L29 -7M22 -7L28 -13', 1.95, 1, paper);
}
// The sleeves curve into the pockets. Their shape is fixed to the coat,
// leaving the movement to the hem, scarf and changing weight on each foot.
/**
 * @param {CanvasRenderingContext2D} c
 * @param {number} profile
 * @param {number} weight
 * @param {Player} g
 */
function drawCoat(c, profile, weight, g) {
  const { back, swing: seated, coatColors } = g;
  const base = palette[coatColors[0]]?.mid;
  const first = palette[coatColors[1]]?.mid;
  const second = palette[coatColors[2]]?.mid;
  const fabric = base ?? paper;
  c.save();
  c.translate(0, -54);
  c.transform(1, 0, -0.08 * profile + 0.022 * weight, 1, 0, 0);
  c.scale(1 - profile * 0.14, 1);
  const coat = 'M-9 -6 Q-16 0 -16 13 L-22 32 Q-3 38 22 32 Q16 19 15 8 Q13 -5 7 -6Z';
  fill(c, coat, fabric);
  // Keep the two splashes on opposite sides, under the seams and buttons.
  if (first) {
    c.save();
    c.clip(outlineOf(coat));
    fill(
      c,
      'M-25 24 Q-20 17 -14 20 C-8 23 -13 12 -6 14 Q-2 15 -4 21 C-6 25 4 20 2 27 Q1 30 -5 29 Q-11 29 -9 38 L-24 36Z',
      first,
    );
    oval(c, -3, 10, 1.8, 2.2, first);
    oval(c, 8, 25, 2.1, 1.6, first);
    if (second) {
      fill(c, 'M5 0 C2 6 11 7 6 12 Q1 17 8 18 C14 17 9 24 17 23 L21 21 L18 1Z', second);
      oval(c, 3, 21, 1.6, 1.7, second);
      fill(c, 'M5 36 Q2 30 9 29 C16 29 11 21 17 23 Q21 25 24 23 L25 36Z', second);
    }
    c.restore();
  }
  nib(c, coat, 2.1);
  fill(c, 'M-14 7Q-11 21 -19 32L-9 33L-7 19Z', ink, 0.095);
  stroke(c, 'M-19 28Q2 33 19 28 M-15 26L-11 23 M-12 27L-8 24', 1.18);
  c.save();
  c.translate(profile * 9, 0);
  if (back) {
    stroke(c, 'M0 5L0 27 M-9 16Q0 18 9 16L9 20Q0 22 -9 20Z', 1.26);
    oval(c, -6, 18.6, 1, 1);
    oval(c, 6, 18.6, 1, 1);
  } else {
    stroke(c, 'M0 5Q2 21 0 34', 1.26);
    for (const y of [12, 19]) oval(c, 3, y, 1.3, 1.3);
  }
  c.restore();
  for (const side of [1, -1]) {
    c.save();
    c.translate(profile * 3, 0);
    c.scale(side * (side === 1 ? 1 - 0.27 * profile : 1 + 0.17 * profile), 1);
    if (seated) {
      const sleeve = 'M11 1 Q14 1 19 8 L21 2 L28 4 Q26 22 18 19 Q12 16 10 12';
      fill(c, sleeve, fabric);
      nib(c, sleeve, 1.8);
      stroke(c, 'M20 6L27 8 M16 13L19 9', 1.2);
      oval(c, 24, 1, 4.4, 5, ink);
      stroke(c, 'M22 0L25 1', 1, 0.9, paper);
    } else if (back) {
      const sleeve = 'M11 0 Q22 10 18 19L14 21L12 13';
      if (base) fill(c, sleeve, fabric);
      nib(c, sleeve, 1.65);
    } else {
      const sleeve = 'M11 0 Q19 3 20 12 L15 22 L8 18 L12 10 L10 5';
      fill(c, sleeve, fabric);
      nib(c, sleeve, 1.85);
      stroke(c, 'M9 16L16 20 M7 18L17 24', 1.45);
      stroke(c, 'M12 11L15 12', 1.15, 0.77);
    }
    c.restore();
  }
  c.restore();
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {Player} g
 * @param {number} t
 */
function drawGirl(c, g, t) {
  const progress = g.jumpStart === null ? 0 : clamp((t - g.jumpStart) / jumpDuration);
  const hop = 4 * progress * (1 - progress);
  const walk = g.gait * (1 - hop);
  const profile = Math.abs(g.dx) * walk;
  const weight = Math.sin(Math.PI * g.phase) * walk;
  const rise = (1 - Math.cos(tau * g.phase)) * 0.5 * walk;
  const bob = -rise * (reduced ? 0.7 : 2.7);
  const sway = weight * g.dy * g.dir * (reduced ? 0.45 : 1.9);
  const colour = g.color === -1 ? ink : palette[g.color].mid;
  c.save();
  c.translate(g.x, g.y);
  c.scale(g.dir * g.size, g.size);
  haze(c, 0, 0, 50 - 16 * hop, 8, 0.19 - 0.08 * hop);
  stroke(c, 'M-34 1Q-16 -2 8 0T35 1 M-22 4L18 3M-42 2L-37 2', 1.21, 0.58 * (1 - hop));
  const feet = [footPose(g, -1), footPose(g, 1)];
  for (const f of feet) oval(c, f.x, f.y + 1, 9, 1.85, ink, 0.14 * (1 - f.lift / 8) * (1 - hop));
  if (hop) {
    c.translate(0, -36 * hop);
    for (const [i, f] of feet.entries()) {
      const right = i === 1;
      f.x = lerp(f.x, right ? 10 : -10, hop);
      f.lift = lerp(f.lift, right ? 4 : 10, hop);
      f.angle = lerp(f.angle, right ? -0.32 : 0.46, hop);
    }
  }
  feet.sort((a, b) => a.y - b.y);
  for (const [i, f] of feet.entries())
    drawLeg(c, f, bob, profile, g.color < 0 ? paper : colour, g.back, i === 0 && profile > 0.4);
  c.translate(sway, bob);
  drawUpperBody(c, g, t, profile, weight, colour);
  c.restore();
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {Player} g
 * @param {number} t
 */
function drawSeatedGirl(c, g, t) {
  const colour = g.color < 0 ? ink : palette[g.color].mid;
  c.save();
  // The hem rests on the plank. Her boots dangle independently of the walk cycle.
  c.translate(0, 20);
  for (const side of [-1, 1]) {
    const kick = reduced ? 0 : Math.sin(t * 2.5 + side * 0.6);
    c.save();
    c.scale(side, 1);
    const foot = { hip: 6, x: 8 + kick * 2, y: 5, lift: 2 + kick * 2, angle: -0.15 + kick * 0.12 };
    drawLeg(c, foot, 0, 0, g.color < 0 ? paper : colour, false, false);
    c.restore();
  }
  drawUpperBody(c, g, t, 0, 0, colour);
  c.restore();
}
/**
 * @param {CanvasRenderingContext2D} c
 * @param {Player} g
 * @param {number} t
 * @param {number} profile
 * @param {number} weight
 * @param {string} colour
 */
function drawUpperBody(c, g, t, profile, weight, colour) {
  c.save();
  scarf(c, t, profile, colour);
  drawCoat(c, profile, weight, g);
  const wrap = 'M-16 -60 Q-2 -53 15 -59 L13 -48 Q-1 -44 -17 -49Z';
  fill(c, wrap, colour);
  nib(c, wrap, 2.1);
  stroke(c, 'M-9 -52Q0 -49 8 -51', 1.1, 0.8, paper);
  // Let the head lag behind the rise of the body just a little.
  const lag = reduced ? 0 : 0.57 * g.gait * Math.sin(tau * g.phase);
  c.translate(1 + profile * 4, -84 + lag + Math.sin(t * 1.9) * 0.78);
  c.rotate(-0.073 + profile * 0.16 + Math.sin(t * 1.5) * 0.019 + weight * 0.011);
  head(c, t, g.back, t % 4.83 > 4.66 || (t % 9.1 > 1.67 && t % 9.1 < 1.78), profile, g.coatColors.length > 0);
  c.restore();
}

export { drawGirl, drawSeatedGirl };
