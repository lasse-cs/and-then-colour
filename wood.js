'use strict';
// Paths stay open at each fork. The last few strokes of each branch are
// also the anchor points for the coloured leaves that grow there.
const treesInPen = [
  {
    bark: 'M-64 2 Q-34 -2 -24 -25 Q-10 -83 -29 -119 L-53 -164 Q-91 -175 -128 -211 L-88 -188 L-58 -181 Q-75 -216 -62 -265 L-62 -226 Q-55 -185 -18 -150 L-12 -188 L-20 -247 L-10 -289 L-13 -246 L-1 -206 L13 -252 L47 -288 L18 -246 Q2 -190 -2 -144 L24 -170 L50 -177 L84 -212 L61 -179 L108 -175 L147 -188 L110 -169 L55 -168 Q27 -169 1 -120 Q-8 -84 10 -39 Q16 -11 51 -3 M26 -5 Q7 -10 1 -21 Q-1 -8 -13 4 Q-13 -6 -18 -11 Q-29 -2 -43 -1',
    shade: 'M-51 0 Q-7 -5 -12 -73 L-29 -119 L-21 -57 L-26 -24Z M-46 -173L-13 -133 L-33 -150Z',
    marks:
      'M-64 4Q-24 -4 -22 -31 M-25 -18Q-15 -56 -22 -94 M13 -22Q3 -65 3 -83 M-24 -132 L-37 -159 M-18 -148 L-10 -181 L-14 -219 M-47 -165Q-67 -170 -92 -184 M17 -157L47 -174L98 -173 M-64 -222L-60 -257 M3 -182L13 -239',
    hatch:
      'M-27 -18L-14 -25 M-24 -26L-13 -32M-22 -34L-12 -40M-20 -42L-10 -48M-20 -50L-12 -54 M-19 -58L-13 -62 M-24 -105L-16 -111 M-27 -113L-18 -117 M-31 -121L-22 -126 M-34 -129L-28 -132',
    twigs: [
      [-85, -185, -101, -211, -102, -246],
      [-108, -198, -144, -201],
      [-63, -227, -84, -258],
      [-64, -244, -52, -281],
      [-16, -244, -41, -268, -48, -296],
      [-11, -279, 3, -307],
      [13, -241, 8, -270],
      [34, -275, 36, -306],
      [44, -285, 70, -294],
      [55, -178, 52, -210, 41, -235],
      [74, -201, 98, -220],
      [100, -171, 125, -150, 148, -147],
      [106, -175, 118, -205, 138, -225],
      [130, -181, 166, -180],
    ],
    tips: [
      [-144, -201],
      [-102, -246],
      [-128, -211],
      [-84, -258],
      [-52, -281],
      [-48, -296],
      [3, -307],
      [36, -306],
      [8, -270],
      [70, -294],
      [41, -235],
      [98, -220],
      [148, -147],
      [138, -225],
      [166, -180],
    ],
    swing: true,
  },
  {
    bark: 'M-56 1 Q-30 -7 -24 -31 Q-7 -99 -20 -148 Q-54 -184 -104 -185 L-140 -205 L-102 -191 L-69 -191 Q-100 -218 -105 -263 L-91 -227 Q-52 -187 -23 -171 L-39 -215 L-26 -252 L-31 -217 L-14 -188 L-9 -230 L14 -265 L4 -303 L19 -269 L37 -297 L21 -260 L-1 -226 Q-5 -187 -3 -161 Q19 -200 64 -215 L76 -265 L70 -217 L109 -243 L69 -208 L32 -189 Q14 -177 7 -142 Q40 -161 78 -147 L113 -162 L80 -142 Q40 -153 11 -125 Q22 -91 8 -35 Q12 -10 61 2 M37 1 L5 -10 L-3 -20 L-8 4 L-16 -10 L-38 0',
    shade: 'M-46 0Q-11 -15 -8 -55 L-5 -88L-18 -140L-13 -85L-26 -27Z M-10 -169 L-9 -224 L4 -246L-5 -224Z',
    marks:
      'M-52 3Q-32 -5 -22 -20 L-12 -68 M-17 -59 L-13 -93L-19 -134 M-9 -113 L-13 -131 M23 -7L9 -22 L6 -44 M9 -141L23 -181 M-57 -177L-102 -188 M-29 -215L-28 -236 M-4 -197L-6 -227 L15 -257 M37 -200L62 -211 M54 -150L81 -144 M-16 -78 L-14 -100',
    hatch:
      'M-28 -20L-14 -25 M-25 -27L-12 -32 M-24 -34L-12 -40 M-23 -42L-14 -46 M-19 -48L-12 -52 M-17 -56L-11 -60 M-14 -89L-6 -96 M-14 -97L-6 -102 M-15 -105L-8 -110 M-16 -115L-9 -120 M-17 -122L-10 -126 M-18 -131L-11 -135',
    twigs: [
      [-101, -188, -128, -174, -154, -180],
      [-90, -221, -123, -238],
      [-72, -201, -75, -237, -65, -255],
      [-34, -211, -58, -239],
      [-6, -229, -14, -265, -35, -289],
      [-14, -265, -11, -287],
      [12, -280, 15, -319],
      [29, -282, 51, -296],
      [16, -256, 52, -256, 72, -276],
      [51, -206, 47, -230],
      [71, -240, 90, -279],
      [96, -233, 128, -236, 144, -257],
      [102, -237, 121, -272],
      [70, -146, 105, -130, 123, -134],
      [99, -156, 119, -183, 149, -197],
      [118, -181, 116, -213],
    ],
    tips: [
      [-140, -205],
      [-154, -180],
      [-123, -238],
      [-105, -263],
      [-65, -255],
      [-58, -239],
      [-26, -252],
      [-35, -289],
      [-11, -287],
      [15, -319],
      [51, -296],
      [72, -276],
      [47, -230],
      [90, -279],
      [144, -257],
      [121, -272],
      [123, -134],
      [149, -197],
      [116, -213],
    ],
  },
  {
    bark: 'M-51 2 Q-20 -5 -16 -39 L-23 -100 L-3 -158 Q-31 -208 -85 -214 L-118 -243 L-82 -221 L-43 -214 L-61 -254 L-55 -284 L-55 -255 Q-37 -210 -1 -182 L-14 -249 L0 -293 L-8 -249 L11 -191 Q27 -242 61 -251 L37 -231 L15 -169 L61 -191 L90 -225 L70 -191 L118 -196 L73 -184 L8 -148 Q-11 -92 9 -26 Q10 -8 41 1 M23 0 Q12 -2 2 -13 L-6 6 L-9 -15 Q-23 0 -35 0',
    shade: 'M-42 0Q-4 -18 -10 -54 L-20 -100L-16 -36Z M-20 -101L-3 -154L-16 -129Z',
    marks:
      'M-38 -1 Q-14 -9 -17 -52L-23 -91 M-23 -103L-7 -154 M7 -43L-1 -97L4 -116 M-3 -179L-12 -232 M26 -181L59 -195 M-53 -245L-24 -199',
    hatch:
      'M-18 -25L-7 -29 M-18 -32L-9 -36 M-17 -39L-10 -41 M-17 -45L-11 -48 M-18 -52L-12 -56 M-20 -64L-13 -67 M-21 -74L-14 -78 M-21 -83L-16 -86',
    twigs: [
      [-83, -217, -96, -246],
      [-56, -253, -72, -277],
      [-10, -241, -28, -264, -35, -288],
      [-3, -277, 15, -303],
      [30, -226, 27, -265],
      [50, -245, 77, -264],
      [56, -189, 59, -219],
      [89, -224, 104, -232],
      [93, -191, 129, -178],
    ],
    tips: [
      [-118, -243],
      [-96, -246],
      [-72, -277],
      [-55, -284],
      [-35, -288],
      [15, -303],
      [27, -265],
      [77, -264],
      [59, -219],
      [104, -232],
      [118, -196],
      [129, -178],
    ],
  },
];
// Draw each stroke with a slightly bowed centre and let pressure fall away
// at the ends, like the long single strokes of a ballpoint pen.
function pressureLine(c, source, r, width, opacity) {
  let sx = 0,
    sy = 0;
  for (const piece of source.match(/[MLQ][^MLQ]*/g)) {
    let pts = piece.slice(1).trim().split(/ +/).map(Number);
    const x = pts.at(-2),
      y = pts.at(-1),
      dx = x - sx,
      dy = y - sy;
    if (piece[0] !== 'M') {
      let z = (r() - 0.5) * 0.26;
      const mx = pts.length === 4 ? pts[0] : sx + dx * 0.51 - dy * z;
      const my = pts.length === 4 ? pts[1] : sy + dy * 0.51 + dx * z;
      let px = sx,
        py = sy;
      let w = width * (0.72 + r() * 0.47);
      let curve = new Path2D();
      curve.moveTo(sx, sy);
      curve.quadraticCurveTo(mx, my, x, y);
      stroke(c, curve, w * 0.66, opacity * 0.96);
      const nx = (r() - 0.5) * 1.48,
        ny = (r() - 0.5) * 1.38;
      const center = 0.28 + r() * 0.39;
      for (let j = 1; j <= 8; j++) {
        const t = j / 8,
          m = 1 - t,
          a = sx * m * m + mx * 2 * t * m + x * t * t,
          b = sy * m * m + my * 2 * t * m + y * t * t;
        const path = new Path2D();
        path.moveTo(px, py);
        path.lineTo(a, b);
        stroke(c, path, w * (1.2 - Math.abs(t - center) * 1.3), opacity * 0.85);
        px = a;
        py = b;
      }
      if (r() > 0.43) {
        c.save();
        c.translate(nx * 2, ny * 2);
        stroke(c, curve, 0.89, opacity * 0.52);
        c.restore();
      }
    }
    sx = x;
    sy = y;
  }
}
function sketchTree(index) {
  const tree = treesInPen[index],
    c = surface(390, 410, 2);
  const r = random(index + 12);
  c.translate(195, 365);

  for (const t of tree.twigs) {
    const [x, y, tx, ty, ex, ey] = t;
    const a = (r() - 0.5) * 5;
    const path =
      'M' +
      x +
      ' ' +
      y +
      'Q' +
      ((tx + x) / 2 + a) +
      ' ' +
      ((ty + y) / 2 + a) +
      ' ' +
      tx +
      ' ' +
      ty +
      (ex ? 'L' + ex + ' ' + ey : '');
    pressureLine(c, path, r, 1.54, 0.96);
    stroke(c, 'M' + (x - 1.5) + ' ' + (y + 1) + 'L' + tx + ' ' + ty, 1.04, 0.83);
  }
  fill(c, tree.bark, paper);
  fill(c, tree.shade, ink, 0.07);
  pressureLine(c, tree.bark, r, 2.08, 0.98);
  stroke(c, tree.marks, 1.19, 0.8);
  pressureLine(c, tree.hatch, r, 1.21, 0.86);
  nib(
    c,
    'M-82 2Q-61 -4 -28 0L-5 3 M-62 4Q-43 0 -16 5T42 3L77 5 M-20 7Q0 12 35 6 M12 1Q43 -1 63 3',
    1.3,
    0.82,
  );
  return c.canvas;
}
function swing(c, t) {
  const k = Math.sin(t * 1.25) * 3;
  c.save();
  c.translate(79, -171);
  c.transform(1, 0, k * 0.009, 1, 0, 0);
  stroke(c, 'M-18 -2L-19 115M17 0L18 114', 1.42);
  nib(c, 'M-24 115L23 113L25 119L-22 121Z M-22 118L24 116', 1.5);
  stroke(c, 'M-21 -5L-17 2M-18 -5L-15 2M14 -4L18 3M18 -4L21 2M-20 111L-17 113M16 110L20 112', 2.1);
  c.restore();
}
function bird(c, x, y, t, dir) {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  stroke(c, 'M3 -5L5 0 M-1 -4L-1 0', 1.4);
  fill(c, 'M-5 -5L-17 -3L-10 -9Q-6 -14 1 -14Q10 -22 12 -10 L17 -8L11 -8Q9 0 -5 -5');
  c.rotate(0.16 * Math.sin(t * 2));
  oval(c, 6, -12, 6.1, 5.8);
  oval(c, 8, -13, 1, 1, paper);
  stroke(c, 'M-7 -7L-1 -10', 0.9, 0.9, paper);
  c.restore();
}
function leavesFor(tree) {
  const shape = treesInPen[tree.type],
    r = random(tree.seed * 2343),
    leaves = [];
  for (const [i, tip] of shape.tips.entries()) {
    const [x, y] = tip;
    const dir = x > 0 ? 1 : -1;
    for (let j = 0; j < 3; j++) {
      leaves.push({
        x,
        y,
        rot: dir * (j === 0 ? -0.5 + r() * 0.72 : j === 1 ? 0.63 + r() * 0.64 : 1.93 + r() * 0.54),
        size: 0.55 + r() * 0.59,
        delay: r() * 0.48 + (300 + y) * 0.003,
        phase: r() * tau,
        tone: (i + j) % 4,
      });
    }
  }
  return leaves;
}
function leaf(c, x, y, rot, size, tone, col) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(size, size);
  let d = 'M0 0 Q-11 -10 1 -27 Q13 -11 0 0';
  fill(c, d, [col.mid, col.light, col.mid, col.wash][tone], 0.93);
  stroke(c, d, 1.24, 0.83);
  stroke(c, 'M0 -1 Q-2 -10 1 -24 M-1 -9L4 -14 M-1 -14L-4 -17', 0.96, 0.88);
  c.restore();
}
function drawTree(c, tr, t, person) {
  c.save();
  c.translate(tr.x, tr.y);
  c.scale(tr.dir * tr.size, tr.size);
  if (person.y < tr.y - 32 && person.y > tr.y - 323 * tr.size) {
    const separation = Math.abs(person.x - tr.x) / tr.size;
    const behind = clamp((tr.y - 32 - person.y) / 45) * clamp((163 - separation) / 64);
    c.globalAlpha *= 1 - 0.67 * behind;
  }
  c.drawImage(treeImages[tr.type], -195, -365, 390, 410);
  if (tr.type === 0) swing(c, t);
  if (tr.bird) bird(c, tr.type === 1 ? -92 : 98, tr.type === 1 ? -191 : -193, t, tr.type === 1 ? 1 : -1);
  if (tr.color >= 0) {
    let age = t - tr.start;
    for (const l of tr.leaves) {
      let ratio = clamp((age - l.delay) * 2.8);
      if (!ratio && tr.previous < 0) continue;
      let col = palette[ratio < 1 && tr.previous >= 0 ? tr.previous : tr.color];
      leaf(
        c,
        l.x,
        l.y,
        l.rot + 0.065 * Math.sin(t * 1.8 + l.phase),
        l.size * (tr.previous >= 0 ? 1 : 1 - (1 - ratio) ** 3),
        l.tone,
        col,
      );
    }
  }
  c.restore();
}
function tuft(c, x, y, scale, dir = 1, alpha = 0.75) {
  c.save();
  c.translate(x, y);
  c.scale(scale * dir, scale);
  c.globalAlpha *= alpha;
  nib(c, 'M-6 0L-13 -15L-8 -11M-4 -4Q-4 -13 2 -22 M0 0Q6 -11 13 -12L7 -6 M7 1L16 -2', 1.62, 0.98);
  stroke(c, 'M-25 2Q-16 0 -5 2T12 3 M17 2L22 2', 1.28, 0.93);
  c.restore();
}
function stones(c, x, y, scale, dir) {
  c.save();
  c.translate(x, y);
  c.scale(scale * dir, scale);
  nib(
    c,
    'M-27 -1L-20 -11L-6 -14L6 -8L10 -1 L-5 1Z M14 -1L19 -6L25 -5L29 -1Z M-40 1Q-23 -2 -4 2T39 1',
    1.55,
    0.9,
  );
  stroke(c, 'M-25 -2L-17 -10M-20 -2L-13 -9 M-16 -3L-10 -7 M18 -2L22 -5 M-23 5L3 5', 1.1, 0.8);
  c.restore();
}
function stump(c, x, y, scale) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const outside = 'M-41 0Q-26 -7 -26 -39Q-9 -49 23 -40 Q20 -8 39 -2 L15 -4L3 2 L-12 -4Z';
  fill(c, outside, paper);
  nib(c, outside, 2.2);
  nib(
    c,
    'M-26 -39Q-11 -28 23 -40 M-29 -7L-21 -19L-21 -34 M-14 -7L-9 -29 M13 -31L17 -15 M5 -6L4 -19 M-54 3 Q-30 0 -4 4T51 1',
    1.6,
    0.87,
  );
  stroke(
    c,
    'M-17 -40Q-8 -34 12 -39Q4 -42 -13 -39 M-26 -19L-19 -22 M-27 -14L-22 -17 M-22 -12L-15 -16',
    1.22,
  );
  c.restore();
}
