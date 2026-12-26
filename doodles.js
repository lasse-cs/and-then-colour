'use strict';
// Each sketch is drawn around its foot at (0, 0). Y increases down the page.
// Only the blue ink is permanent. A wash is an optional layer of paint.
const sketches = {
  sprout: {
    ink(c, alpha = 0.88) {
      c.globalAlpha *= alpha;
      nib(
        c,
        'M-16 -3 Q-26 -17 -13 -39 Q-2 -59 23 -62 Q17 -55 8 -50 L-4 -37 L-14 -21 Q-19 -10 -16 -3',
        1.45,
        1,
      );
      stroke(
        c,
        'M-18 -10Q-13 -45 21 -61 M-16 -25L-21 -21M-16 -28L-11 -29 M-12 -35L-4 -38 M-8 -41L2 -44 M-1 -48L10 -51 M6 -54L17 -57',
        1.05,
        0.95,
      );
      nib(
        c,
        'M-9 -5Q-4 -37 20 -40 Q12 -30 5 -15 L-7 -10 M-9 -5 Q-4 -25 18 -39 M-5 -17L5 -19 M-1 -24L9 -25 M5 -30L13 -31',
        1.42,
        0.98,
      );
      nib(
        c,
        'M-2 -3 Q15 -30 44 -24 Q24 -21 15 -10 Q4 -9 -2 -3 Q15 -21 34 -24 M7 -11L17 -13 M13 -16 L23 -17',
        1.3,
        0.95,
      );
      stroke(
        c,
        'M-45 1Q-30 -3 -13 0T34 -1 M-39 3Q-23 -2 3 2T43 0 M-23 4Q-1 8 24 3 M15 -2Q33 -8 47 -5',
        1.1,
        0.91,
      );
    },
    wash(c, col) {
      fill(
        c,
        'M-16 -4 Q-26 -17 -13 -39 Q-2 -59 23 -62 Q17 -55 8 -50 L-4 -37 L-14 -21 Q-19 -10 -16 -4',
        col.mid,
      );
      fill(c, 'M-9 -5 Q-4 -37 20 -40 Q12 -30 5 -15 L-7 -10Z', col.wash);
      fill(c, 'M-2 -3 Q15 -30 44 -24 Q24 -21 15 -10 Q4 -9 -2 -3', col.light);
    },
  },
  tuft: {
    ink(c, alpha = 0.75) {
      c.globalAlpha *= alpha;
      nib(c, 'M-6 0L-13 -15L-8 -11M-4 -4Q-4 -13 2 -22 M0 0Q6 -11 13 -12L7 -6 M7 1L16 -2', 1.62, 0.98);
      stroke(c, 'M-25 2Q-16 0 -5 2T12 3 M17 2L22 2', 1.28, 0.93);
    },
  },
  stones: {
    ink(c) {
      nib(
        c,
        'M-27 -1L-20 -11L-6 -14L6 -8L10 -1 L-5 1Z M14 -1L19 -6L25 -5L29 -1Z M-40 1Q-23 -2 -4 2T39 1',
        1.55,
        0.9,
      );
      stroke(c, 'M-25 -2L-17 -10M-20 -2L-13 -9 M-16 -3L-10 -7 M18 -2L22 -5 M-23 5L3 5', 1.1, 0.8);
    },
  },
  stump: {
    ink(c) {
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
    },
  },
};

// [x, y, scale, sketch, direction]. A direction of -1 mirrors the drawing.
// Portrait uses a separate group near the centre to leave room for its trees.
const decorative = [
  [-362, 15, 0.92, 'sprout', 1],
  [398, 180, 0.96, 'sprout', -1],
  [-599, 373, 0.62, 'sprout', -1],
  [-384, 316, 1.06, 'sprout', 1],
  [260, 292, 0.98, 'sprout', 1],
  [-68, -316, 0.6, 'sprout', -1],
  [694, 419, 1.09, 'sprout', -1],
  [-790, 148, 1.06, 'sprout', 1],
  [67, -194, 0.78, 'stones', -1],
  [-155, 248, 0.76, 'stones', 1],
  [306, -117, 0.8, 'stones', 1],
  [593, 122, 0.8, 'stones', 1],
  [-598, 19, 0.83, 'stones', -1],
  [101, 155, 0.81, 'tuft', 1],
  [120, 158, 0.41, 'tuft', -1],
  [-217, -66, 0.82, 'tuft', -1],
  [344, 50, 0.79, 'tuft', 1],
  [-449, 35, 0.78, 'tuft', 1],
  [-556, 23, 0.89, 'tuft', -1],
  [558, 110, 0.91, 'tuft', 1],
  [481, 124, 0.65, 'tuft', -1],
  [241, -201, 0.61, 'tuft', 1],
  [-294, -213, 0.88, 'tuft', 1],
  [-329, 322, 0.75, 'tuft', -1],
  [313, 301, 0.69, 'tuft', 1],
  [354, 421, 0.8, 'stones', 1],
  [-205, -317, 0.64, 'stones', 1],
  [-109, 298, 0.6, 'tuft', -1],
  [-192, 250, 0.59, 'tuft', -1],
  [-475, 521, 0.84, 'stump', 1],
];
const portraitDoodles = [
  [38, 297, 0.91, 'sprout', -1],
  [-247, 12, 0.88, 'sprout', 1],
  [56, -395, 0.62, 'sprout', 1],
  [-167, -112, 0.74, 'tuft', -1],
  [237, 413, 0.73, 'tuft', 1],
  [-91, -65, 0.81, 'tuft', -1],
  [212, -153, 0.7, 'stones', 1],
  [-44, 233, 0.72, 'stones', 1],
  [117, 129, 0.65, 'tuft', -1],
  [140, -206, 0.74, 'tuft', -1],
  [-72, -430, 0.67, 'tuft', 1],
  [14, -178, 0.56, 'tuft', 1],
  [-53, 442, 0.85, 'sprout', 1],
  [227, 560, 0.8, 'tuft', -1],
];

// Static ink goes straight onto the existing paper layer. Only sketches
// with a wash or a step response need an instance after the layer is built.
const doodleCells = new Map();
const paintedDoodles = new Set();
const cellSize = 160;
const cellOf = (value) => Math.floor(value / cellSize);

function placeDoodle(c, x, y, size, name, dir = 1, opacity) {
  const sketch = sketches[name];
  c.save();
  c.translate(x, y);
  c.scale(size * dir, size);
  sketch.ink(c, opacity);
  c.restore();
  if (!sketch.wash && !sketch.onStep) return;
  const key = cellOf(x) + ',' + cellOf(y);
  if (!doodleCells.has(key)) doodleCells.set(key, []);
  doodleCells.get(key).push({ sketch, x, y, size, dir, color: -1, start: 0 });
}

function stepNearDoodles(g, t) {
  const radius = 97;
  for (let j = cellOf(g.y - radius); j <= cellOf(g.y + radius); j++) {
    for (let i = cellOf(g.x - radius); i <= cellOf(g.x + radius); i++) {
      const group = doodleCells.get(i + ',' + j);
      if (!group) continue;
      for (const d of group) {
        if (!near(g, d, radius)) continue;
        d.sketch.onStep?.(d, g, t);
        if (!d.sketch.wash || g.color < 0 || d.color === g.color) continue;
        d.color = g.color;
        d.start = t;
        paintedDoodles.add(d);
      }
    }
  }
}

function drawDoodlePaint(c, t) {
  for (const d of paintedDoodles) {
    if (!visible(d, 95 * d.size)) continue;
    c.save();
    c.translate(d.x, d.y);
    c.scale(d.size * d.dir, d.size);
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 0.86 * clamp((t - d.start) * 3.8);
    d.sketch.wash(c, palette[d.color]);
    c.restore();
  }
}

function resetDoodles() {
  for (const group of doodleCells.values())
    for (const d of group) {
      d.color = -1;
      d.start = 0;
      d.sketch.reset?.(d);
    }
  paintedDoodles.clear();
}
