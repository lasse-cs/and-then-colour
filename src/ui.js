import { el, canvas } from './viewport.js';
import { game, player, forgetMovement } from './state.js';
import { fadeAudio, enableAudio } from './sound.js';
import { palette } from './art/palette.js';
import { woods, isComplete } from './world/objects.js';

const menu = /** @type {HTMLDialogElement} */ (el('menu'));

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
  const paint = player.color < 0 ? 'No paint yet' : palette[player.color].name + ' paint';
  el('progress').textContent = `${paint}. ${game.bloomCount} of ${woods.length} trees in bloom`;
  el('note').textContent = isComplete()
    ? 'Every tree is in bloom. Jump in a puddle to splash and change colour!'
    : 'Step into a puddle, then walk near a tree to bring its leaves back.';
  el('controls').textContent = matchMedia('(pointer:coarse)').matches
    ? 'Tap to walk, or hold and drag to steer. Tap a swing to sit down.'
    : 'Use WASD, arrows or click to walk. Press Space near a swing, dandelion or the okapi to interact.';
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
