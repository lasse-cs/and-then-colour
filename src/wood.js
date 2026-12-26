import { stroke, surface, fill, paper, ink, nib, oval, palette } from './pen.js';
import { random, tau, clamp } from './math.js';
import { reduced, view } from './viewport.js';
import { drawSeatedGirl } from './girl.js';
import { camera } from './state.js';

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
  {
    // Feather tree. Each frond follows a quadratic curve from a fork to its tip.
    bark: 'M-46 3 Q-5 -4 -7 -80 Q-7 -129 -59 -165 Q-73 -176 -92 -191 Q-130 -190 -151 -213 Q-128 -196 -97 -196 Q-113 -215 -110 -246 Q-108 -207 -77 -187 Q-57 -170 -39 -166 Q-61 -202 -56 -244 Q-54 -188 -7 -152 Q8 -194 -9 -236 Q-22 -276 6 -314 Q-16 -274 -2 -240 Q11 -214 9 -183 Q46 -215 58 -269 Q57 -224 24 -191 Q8 -171 5 -135 Q33 -155 69 -164 Q92 -174 90 -223 Q100 -191 82 -166 Q125 -178 151 -211 Q131 -173 79 -161 Q7 -143 6 -100 Q2 -31 30 -6 L48 0 M32 -2 Q12 -3 6 -18 Q7 -4 -4 4 L-5 -13 Q-15 0 -33 2',
    shade: 'M-37 2 Q3 -5 -7 -80 Q-5 -120 -47 -154 Q4 -120 -1 -77 Q1 -10 -37 2',
    marks:
      'M-19 -5 Q2 -26 -3 -85 M16 -15 Q5 -34 6 -73 M-7 -119 Q-16 -139 -43 -154 M10 -130 Q28 -152 59 -158 M-3 -168 Q6 -192 -5 -225',
    hatch: 'M-12 -20L-4 -25 M-10 -26L-3 -31 M-8 -33L-2 -37 M-7 -40L-2 -44 M-6 -48L-1 -51',
    twigs: [],
    fronds: [
      [-92, -193, -129, -191, -151, -213],
      [-78, -185, -124, -152, -160, -173],
      [-110, -239, -112, -261, -135, -274],
      [-109, -224, -142, -226, -157, -254],
      [-55, -236, -60, -276, -91, -296],
      [-54, -214, -80, -224, -79, -244],
      [-13, -255, -42, -284, -37, -321],
      [4, -311, 14, -326, 34, -333],
      [-4, -236, 29, -261, 32, -293],
      [58, -263, 65, -291, 96, -304],
      [48, -231, 83, -243, 101, -275],
      [93, -211, 109, -230, 139, -239],
      [76, -162, 118, -133, 158, -162],
      [122, -182, 154, -177, 172, -194],
      [146, -204, 155, -223, 165, -223],
      [39, -151, 62, -169, 60, -199],
      [-29, -159, -37, -196, -31, -217],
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
  for (const [x, y, cx, cy, ex, ey] of tree.fronds || []) {
    pressureLine(c, `M${x} ${y}Q${cx} ${cy} ${ex} ${ey}`, r, 1.6, 0.96);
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
// The walking target stays on the ground as the seat moves above it.
const swingX = 79;
function swingGround(tree) {
  return { x: tree.x + tree.dir * swingX * tree.size, y: tree.y + 5 };
}
function swingOffset(t) {
  return reduced ? 0 : 8 * Math.sin(t * 1.25);
}
function swing(c, t, rider) {
  const offset = swingOffset(t);
  c.save();
  c.translate(swingX, -171);
  c.save();
  c.transform(1, 0, offset / 114, 1, 0, 0);
  stroke(c, 'M-18 -2L-26 115M17 0L26 114', 1.55);
  stroke(c, 'M-21 -5L-17 2M-18 -5L-15 2M14 -4L18 3M18 -4L21 2M-28 111L-24 113M24 110L28 112', 2.1);
  c.restore();
  c.translate(offset, 114);
  nib(c, 'M-32 1L31 -1L33 5L-30 7Z M-30 4L32 2', 1.5);
  if (rider) drawSeatedGirl(c, rider, t);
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
// Space paired leaflets along the pen stroke, using its tangent for their tilt.
function featherLeaves(fronds, r) {
  const leaves = [];
  for (const [x, y, cx, cy, ex, ey] of fronds) {
    const pairs = Math.max(2, Math.round(Math.hypot(ex - x, ey - y) / 18));
    for (let i = 0; i <= pairs; i++) {
      const t = i / pairs,
        u = 1 - t;
      const angle = Math.atan2(u * (cx - x) + t * (ex - cx), u * (y - cy) + t * (cy - ey));
      for (const side of i === pairs ? [0] : [-1, 1]) {
        leaves.push({
          x: u * u * x + 2 * t * u * cx + t * t * ex,
          y: u * u * y + 2 * t * u * cy + t * t * ey,
          rot: angle + side * (0.78 + r() * 0.32),
          size: 0.69 - 0.23 * t + r() * 0.16,
          delay: t * 0.44 + r() * 0.24,
          phase: r() * tau,
          tone: Math.floor(r() * 4),
        });
      }
    }
  }
  return leaves;
}
function leavesFor(tree) {
  const shape = treesInPen[tree.type],
    r = random(tree.seed * 2343),
    leaves = [];
  if (shape.fronds) return featherLeaves(shape.fronds, r);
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
// Preserve the flutter of each leaf, reusing its ink and veins.
const leafStamps = new Map(palette.map((col) => [col, []]));
function leaf(c, x, y, rot, size, tone, col) {
  const stamps = leafStamps.get(col);
  if (!stamps[tone]) {
    const stamp = surface(18, 32, 2);
    stamp.translate(9, 30);
    const d = 'M0 0 Q-11 -10 1 -27 Q13 -11 0 0';
    fill(stamp, d, [col.mid, col.light, col.mid, col.wash][tone], 0.93);
    stroke(stamp, d, 1.24, 0.83);
    stroke(stamp, 'M0 -1 Q-2 -10 1 -24 M-1 -9L4 -14 M-1 -14L-4 -17', 0.96, 0.88);
    stamps[tone] = stamp.canvas;
  }
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.scale(size, size);
  c.drawImage(stamps[tone], -9, -30, 18, 32);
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
  if (tr.type === 0) swing(c, t, person.swing === tr ? person : null);
  if (tr.bird) {
    if (tr.type === 2) bird(c, 98, -193, t, -1);
    else bird(c, -92, -191, t, 1);
  }
  if (tr.color >= 0) {
    const age = t - tr.start;
    // Test in tree coordinates, allowing for a fully rotated 32px stamp at 1.14x.
    const cx = ((camera.x - tr.x) * tr.dir) / tr.size;
    const cy = (camera.y - tr.y) / tr.size;
    const halfWidth = view.viewW / (2 * tr.size) + 38;
    const halfHeight = view.viewH / (2 * tr.size) + 38;
    for (const l of tr.leaves) {
      if (Math.abs(l.x - cx) > halfWidth || Math.abs(l.y - cy) > halfHeight) continue;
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
const treeImages = treesInPen.map((_, i) => sketchTree(i));

export { swingGround, swingOffset, drawTree, leaf, leavesFor };
