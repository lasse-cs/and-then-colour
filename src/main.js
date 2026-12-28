import { game, forgetMovement, createGameState, camera } from './state.js';
import { walk } from './gameplay/player.js';
import { moveOkapi } from './gameplay/okapi.js';
import { expireEffects } from './gameplay/effects.js';
import { paintScene } from './rendering/scene.js';
import { applyLevels, updateMusic, toggleSound } from './sound.js';
import { bindInput } from './input.js';
import { resize } from './world/layout.js';
import { woods } from './world/objects.js';
import { resetDoodles } from './world/scenery.js';
import { el } from './viewport.js';
import { resume, pause, confirmRestart } from './ui.js';

/** @type {number | undefined} */
let lastTimestamp;
/** @param {number} now */
function frame(now) {
  const dt = Math.min((now - (lastTimestamp ?? now)) / 1000, 0.06);
  lastTimestamp = now;
  if (!game.paused && !document.hidden) {
    game.time += dt;
    walk(dt);
    moveOkapi(dt);
    expireEffects();
    paintScene();
  }
  requestAnimationFrame(frame);
}
applyLevels();
bindInput();
window.addEventListener('resize', () => {
  resize();
  paintScene();
});
resize();
paintScene();
requestAnimationFrame(frame);
function restart() {
  forgetMovement();
  Object.assign(game, createGameState());
  camera.x = camera.y = 0;
  for (const tree of woods) Object.assign(tree, { color: -1, previous: -1, start: 0 });
  resetDoodles();
  updateMusic();
  resize(true);
  el('guidance').classList.remove('hide');
  el('page').classList.remove('walking');
  el('message').textContent = '';
  el('message').classList.remove('show');
  resume();
}
el('pause').onclick = pause;
el('sound').onclick = toggleSound;
el('resume').onclick = resume;
el('restart').onclick = () => confirmRestart(true);
el('keep').onclick = () => confirmRestart(false);
el('clear').onclick = restart;
el('menu').addEventListener('cancel', (e) => {
  e.preventDefault();
  if (el('confirm').hidden) resume();
  else confirmRestart(false);
});
const full = el('expand');
full.hidden = !document.fullscreenEnabled;
full.onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    full.hidden = true;
  }
};
document.addEventListener('fullscreenchange', () => {
  full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
});

export { restart };
