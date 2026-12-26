import { game } from '../state.js';
import { PUDDLE } from './paint.js';

function expireEffects() {
  game.rings = game.rings.filter((p) => game.time - p.start < PUDDLE.rippleSeconds);
  game.sparks = game.sparks.filter((p) => game.time - p.start < p.life);
}

export { expireEffects };
