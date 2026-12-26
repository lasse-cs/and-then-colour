const tau = 2 * Math.PI;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b));
const lerp = (a, b, t) => a + t * (b - a);
function random(seed) {
  let n = seed;
  return function () {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    return n / 4294967296;
  };
}
const near = (a, b, d = 125) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.55) < d;

export { random, tau, clamp, lerp, near };
