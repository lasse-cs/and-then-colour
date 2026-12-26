'use strict';
const ink = '#202f4f',
  paper = '#fbfaf5',
  tau = 2 * Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b));
const lerp = (a, b, t) => a + t * (b - a);
function random(seed) {
  let n = seed;
  return function () {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
function surface(width, height, scale = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const c = canvas.getContext('2d');
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.scale(scale, scale);
  return c;
}
// Reuse the fixed outlines for particles, footsteps and leaves. Moving
// details such as the scarf are intentionally excluded from this cache.
const stencils = new Map();
function outlineOf(d) {
  if (typeof d !== 'string') return d;
  if (stencils.has(d)) return stencils.get(d);
  const path = new Path2D(d);
  if (!d.includes('.') && stencils.size < 450) stencils.set(d, path);
  return path;
}
function stroke(c, d, w = 1.5, alpha = 1, color = ink) {
  let a = c.globalAlpha;
  c.globalAlpha = a * alpha;
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke(outlineOf(d));
  c.globalAlpha = a;
}
function fill(c, d, color = ink, alpha = 1) {
  let a = c.globalAlpha;
  c.globalAlpha = a * alpha;
  c.fillStyle = color;
  c.fill(outlineOf(d));
  c.globalAlpha = a;
}
function oval(c, x, y, w, h, color = ink, alpha = 1, angle = 0) {
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, tau);
  let a = c.globalAlpha;
  c.globalAlpha = a * alpha;
  c.fillStyle = color;
  c.fill();
  c.globalAlpha = a;
}
function haze(c, x, y, rx, ry, opacity = 0.1, color = ink) {
  c.save();
  c.translate(x, y);
  c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, color);
  g.addColorStop(0.55, color + '80');
  g.addColorStop(1, color + '00');
  c.globalAlpha *= opacity;
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  c.restore();
}
// A dry ballpoint edge, with uneven pressure and the occasional retraced line.
function nib(c, d, w = 1.8, strength = 0.94, color = ink) {
  stroke(c, d, w, strength, color);
  c.save();
  c.transform(1.002, 0.003, -0.002, 0.998, -0.6, 0.6);
  stroke(c, d, w * 0.44, strength * 0.47, color);
  c.restore();
}
function sprout(c, x, y, size, dir = 1, alpha = 0.88, color = ink) {
  c.save();
  c.translate(x, y);
  c.scale(size * dir, size);
  c.globalAlpha *= alpha;
  nib(
    c,
    'M-16 -3 Q-26 -17 -13 -39 Q-2 -59 23 -62 Q17 -55 8 -50 L-4 -37 L-14 -21 Q-19 -10 -16 -3',
    1.45,
    1,
    color,
  );
  stroke(
    c,
    'M-18 -10Q-13 -45 21 -61 M-16 -25L-21 -21M-16 -28L-11 -29 M-12 -35L-4 -38 M-8 -41L2 -44 M-1 -48L10 -51 M6 -54L17 -57',
    1.05,
    0.95,
    color,
  );
  nib(
    c,
    'M-9 -5Q-4 -37 20 -40 Q12 -30 5 -15 L-7 -10 M-9 -5 Q-4 -25 18 -39 M-5 -17L5 -19 M-1 -24L9 -25 M5 -30L13 -31',
    1.42,
    0.98,
    color,
  );
  nib(
    c,
    'M-2 -3 Q15 -30 44 -24 Q24 -21 15 -10 Q4 -9 -2 -3 Q15 -21 34 -24 M7 -11L17 -13 M13 -16 L23 -17',
    1.3,
    0.95,
    color,
  );
  stroke(
    c,
    'M-45 1Q-30 -3 -13 0T34 -1 M-39 3Q-23 -2 3 2T43 0 M-23 4Q-1 8 24 3 M15 -2Q33 -8 47 -5',
    1.1,
    0.91,
    color,
  );
  c.restore();
}
function makePaper(width, height) {
  let c = surface(width, height),
    g = c.createImageData(width, height),
    r = random(83455);
  for (let i = 0; i < g.data.length; i += 4) {
    let v = (r() + r() + r() - 1.5) * 8.6 - (r() < 0.002 ? r() * 40 : 0);
    g.data[i] = 250 + v;
    g.data[i + 1] = 249 + v;
    g.data[i + 2] = 243 + v;
    g.data[i + 3] = 255;
  }
  c.putImageData(g, 0, 0);
  for (let i = 0; i < (width * height) / 350; i++) {
    let x = r() * width,
      y = r() * height;
    oval(
      c,
      x,
      y,
      0.5 + r() * 2,
      0.25 + r() * 0.5,
      r() < 0.56 ? '#756347' : '#ffffff',
      r() * 0.12,
      r() * tau,
    );
  }
  for (let i = 0; i < (width * height) / 22000; i++)
    haze(c, width * r(), height * r(), 180, 170, 0.046, r() > 0.46 ? '#ffffff' : '#c1b496');
  return c.canvas;
}
const palette = [
  { name: 'Rose', mid: '#fa415f', dark: '#c92553', light: '#ff928b', wash: '#ff6279' },
  { name: 'Blue', mid: '#259fe8', dark: '#166ac4', light: '#72e5ff', wash: '#5bc4f9' },
  { name: 'Gold', mid: '#ffbf19', dark: '#e58808', light: '#ffed67', wash: '#ffd640' },
];
// A pigment pool is built up from translucent, displaced layers. Reuse the
// same silhouette and granulation across frames so the paint stays still.
function splodge(r, wx, hy, variance, points = 15) {
  const poly = [];
  for (let i = 0; i < points; i++) {
    const angle = (i * tau) / points,
      radius = 1 + (r() - 0.5) * variance;
    poly.push([wx * radius * Math.cos(angle), hy * radius * Math.sin(angle)]);
  }
  let p = new Path2D(),
    last = poly[points - 1];
  for (const [x, y] of poly) {
    const mx = (x + last[0]) / 2,
      my = (y + last[1]) / 2;
    if (last === poly[points - 1]) p.moveTo(mx, my);
    else p.quadraticCurveTo(...last, mx, my);
    last = [x, y];
  }
  p.quadraticCurveTo(...last, (poly[0][0] + last[0]) / 2, (poly[0][1] + last[1]) / 2);
  p.closePath();
  return p;
}
function paintPool(id) {
  const col = palette[id],
    r = random(1132 + id * 173),
    c = surface(264, 136, 2);
  c.translate(132, 68);
  c.rotate([-0.03, 0.04, -0.06][id]);
  const outline = splodge(r, 77, 30, 0.6, 18);
  for (let i = 0; i < 8; i++) {
    fill(c, splodge(r, 80, 32, 0.52), col.mid, 0.09);
  }
  fill(c, outline, col.mid, 0.84);
  c.save();
  c.clip(outline);
  for (let i = 0; i < 95; i++) {
    c.save();
    c.translate((r() - 0.5) * 179, (r() - 0.5) * 70);
    fill(
      c,
      splodge(r, 11 + r() * 31, 6 + r() * 14, 0.5),
      r() < 0.55 ? col.light : col.dark,
      0.045 + r() * 0.13,
    );
    c.restore();
  }
  haze(c, 1, -7, 77, 28, 0.54, col.light);
  for (let i = 0; i < 4000; i++)
    oval(
      c,
      (r() - 0.5) * 172,
      (r() - 0.5) * 69,
      0.3 + r() * 0.7,
      0.25 + r() * 0.45,
      r() > 0.65 ? col.dark : '#ffffff',
      r() * 0.19,
    );
  stroke(c, outline, 5, 0.24, col.dark);
  c.restore();
  stroke(c, outline, 1.45, 0.77, col.dark);
  c.save();
  c.translate(-1, 2);
  c.scale(1.04, 1.02);
  stroke(c, outline, 0.92, 0.77, col.dark);
  c.restore();
  for (let i = 0; i < 45; i++) {
    const a = tau * r(),
      dist = 1.02 + r() * 0.49,
      w = 0.4 + Math.pow(r(), 3.8) * 5.4;
    const x = Math.cos(a) * 79 * dist,
      y = Math.sin(a) * 34 * dist;
    oval(c, x, y, w * 1.32, w * 0.85, col.mid, 0.47 + r() * 0.5, r() - 0.5);
    if (w > 2) oval(c, x - 1, y - w * 0.42, w * 0.55, w * 0.17, '#ffffff', 0.82);
  }
  fill(
    c,
    'M-60 0Q-58 -11 -36 -12 Q-49 -8 -53 -2 Q-58 1 -60 0 M24 16Q55 13 63 2 Q59 16 24 16',
    '#fff',
    0.91,
  );
  stroke(
    c,
    'M-30 -14 Q-23 -16 -14 -15 M-50 9 Q-40 14 -28 14 M-1 20L9 19 M39 -13 L48 -11',
    2.1,
    0.92,
    '#ffffff',
  );
  oval(c, -48, 3, 3.8, 1.7, 'white', 0.94);
  oval(c, 31, 11, 3, 1.3, 'white', 0.92);
  return c.canvas;
}
function sparkle(c, x, y, s, color, opacity = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.globalAlpha *= opacity;
  fill(c, 'M0 -1Q.09 -.04 .76 0Q.07 .09 0 1Q-.13 .04 -.76 0Q-.07 -.1 0 -1Z', color);
  c.restore();
}
function drawPuddle(c, p, time) {
  c.save();
  c.translate(p.x, p.y);
  c.scale(p.size, p.size);
  let col = palette[p.id];
  c.drawImage(p.image, -132, -68, 264, 136);
  for (const [x, y, s, k] of [
    [-45, -44, 8, 1],
    [50, -30, 6, 3],
    [37, -50, 3.8, 4],
    [5, -17, 5, 6],
    [-60, 20, 3, 6.7],
  ]) {
    const phase = time * 2.4 + p.id * 2 + k;
    let size = s * (0.82 + Math.sin(phase) * 0.32);
    sparkle(c, x, y + Math.sin(phase * 0.72) * 3, size, y < -20 ? col.mid : '#fff');
  }
  c.restore();
}
