import { el, canvas } from './viewport.js';
import { game, player, forgetMovement } from './state.js';
import { fadeAudio, enableAudio } from './sound.js';
import { palette } from './art/palette.js';
import { woods, isComplete } from './world/objects.js';

const menu = /** @type {HTMLDialogElement} */ (el('menu'));

const keys = /** @type {HTMLElement} */ (el('keys').cloneNode(true));
keys.removeAttribute('id');
keys.removeAttribute('aria-hidden');
keys.setAttribute('role', 'img');
keys.setAttribute('aria-label', 'WASD or arrow keys to move');
el('desktop').prepend(keys);

/** @param {string} message */
function announce(message, duration = 3.2) {
  el('message').textContent = message;
  el('message').classList.add('show');
  game.hintAt = game.time + duration;
}
function hideInstructions() {
  if (game.firstStep) return;
  game.firstStep = true;
  el('guidance').classList.add('hide');
  el('page').classList.add('walking');
}
/** @param {boolean} ask */
function confirmRestart(ask) {
  el('actions').hidden = ask;
  el('confirm').hidden = !ask;
  if (menu.open) el(ask ? 'keep' : 'restart').focus();
}
function pause() {
  if (game.paused) return;
  forgetMovement();
  game.paused = true;
  fadeAudio();
  const paint = palette[player.color];
  el('splotch').toggleAttribute('hidden', !paint);
  if (paint) el('splotch').style.color = paint.mid;
  el('paintName').textContent = paint ? paint.name + ' paint' : 'No paint yet';
  el('blooms').textContent = `${game.bloomCount} of ${woods.length} trees in bloom`;
  el('note').textContent = isComplete()
    ? 'Every tree is in bloom. Jump in a puddle to splash and change colour!'
    : 'Step into a puddle, then walk near a tree to bring its leaves back.';
  confirmRestart(false);
  menu.showModal();
}
function resume() {
  menu.close();
  game.paused = false;
  enableAudio();
  canvas.focus({ preventScroll: true });
}

export { pause, resume, confirmRestart, announce, hideInstructions };
