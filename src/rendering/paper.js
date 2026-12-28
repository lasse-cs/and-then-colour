import { surface, oval, haze } from './pen.js';
import { random, tau } from '../math.js';

// One small tile in device pixels survives rotation and browser toolbar changes.
const PAPER_SIZE = 512;
/** @param {CanvasRenderingContext2D} ctx */
function makePaper(ctx) {
  const width = PAPER_SIZE,
    height = PAPER_SIZE;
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
    oval(c, x, y, 0.5 + r() * 2, 0.25 + r() * 0.5, r() < 0.56 ? '#756347' : '#ffffff', r() * 0.12, r() * tau);
  }
  for (let i = 0; i < (width * height) / 22000; i++)
    haze(c, width * r(), height * r(), 180, 170, 0.046, r() > 0.46 ? '#ffffff' : '#c1b496');
  return ctx.createPattern(c.canvas, 'repeat');
}

export { makePaper };
