/** @import { Point } from './state.js' */
import { game, player, camera, keys, forgetMovement } from './state.js';
import { clamp } from './math.js';
import { view, el, canvas } from './viewport.js';
import { limits } from './world/garden.js';
import { okapi, greetOkapi } from './gameplay/okapi.js';
import { dandelions } from './world/scenery.js';
import { canReleaseSeeds, releaseSeeds } from './art/doodles.js';
import { woods } from './world/objects.js';
import { swingGround, swingOffset } from './rendering/trees.js';
import { toggleSound, enableAudio, fadeAudio, unlocked } from './sound.js';
import { resume, pause } from './ui.js';

// World units from the player's feet, including the friendly okapi's usual 122-unit gap.
const INTERACTION_RADIUS = 150;
const HOLD_SECONDS = 0.22;
/** @param {Pick<PointerEvent, "clientX" | "clientY">} e */
function aimAt(e, snap = true) {
  game.aim = {
    x: clamp((e.clientX - view.width / 2) / view.zoom + camera.x, -limits.x, limits.x),
    y: clamp((e.clientY - view.height / 2) / view.zoom + camera.y, -limits.y, limits.y),
  };
  if (snap) {
    const x = (game.aim.x - okapi.x) * okapi.dir,
      y = game.aim.y - okapi.y;
    if ((Math.abs(x) < 47 && y > -78 && y < 0) || (x > 16 && x < 74 && y > -137 && y <= -72)) {
      greetOkapi();
      game.aim = null;
      return;
    }
    for (const d of dandelions) {
      const dx = game.aim.x - d.x - 6 * d.size * d.dir;
      const dy = game.aim.y - d.y + 63 * d.size;
      if (Math.hypot(dx, dy) < Math.max(23 * d.size, 18 / view.zoom)) {
        releaseSeeds(d, game.time);
        game.aim = null;
        return;
      }
    }
    // Test the hanging ropes and seat before the trunk, with room for a fingertip.
    for (const tree of woods) {
      if (tree.type !== 0) continue;
      const ground = swingGround(tree);
      const y = (game.aim.y - tree.y) / tree.size;
      const x = ((game.aim.x - ground.x) * tree.dir) / tree.size;
      const centre = swingOffset(game.time) * clamp((y + 171) / 114);
      if (y >= -173 && y <= -29 && Math.abs(x - centre) <= 36) {
        game.aim = { ...ground, swing: tree };
        if (game.held) game.held.swing = true;
        return;
      }
    }
    // Tapping the trunk is a request to visit the base. Leave the broad,
    // open gaps among the boughs available as ordinary walk targets.
    const aim = game.aim;
    const tree = woods.find(
      (o) => Math.abs(aim.x - o.x) < 42 * o.size && aim.y > o.y - 200 * o.size && aim.y <= o.y + 10,
    );
    if (tree) game.aim = { x: tree.x, y: tree.y + 32 };
  }
}
function interactNearby() {
  let closestSquared = INTERACTION_RADIUS ** 2;
  /** @type {(() => void) | undefined} */
  let action;
  /** @param {Point} point @param {() => void} interact */
  function consider(point, interact) {
    const distanceSquared = (player.x - point.x) ** 2 + (player.y - point.y) ** 2;
    if (distanceSquared <= closestSquared) {
      closestSquared = distanceSquared;
      action = interact;
    }
  }

  for (const tree of woods) {
    if (tree.type !== 0 || tree === player.swing) continue;
    const ground = swingGround(tree);
    consider(ground, () => {
      game.aim = { ...ground, swing: tree };
    });
  }
  for (const d of dandelions) {
    if (canReleaseSeeds(d, game.time)) consider(d, () => releaseSeeds(d, game.time));
  }
  consider(okapi, greetOkapi);
  if (action) {
    forgetMovement();
    action();
  }
}

function bindInput() {
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey) return;
    const k = e.key.toLowerCase();
    if (k === 'm' && !e.repeat) {
      toggleSound();
      return;
    }
    if (game.paused) {
      if (k === 'p' && !e.repeat && el('confirm').hidden) resume();
      return;
    }
    if (k === ' ' && (e.target === canvas || e.target === document.body)) {
      e.preventDefault();
      if (!e.repeat) {
        enableAudio();
        interactNearby();
      }
      return;
    }
    if ((k === 'escape' || k === 'p') && !e.repeat) {
      e.preventDefault();
      pause();
      return;
    }
    if (['arrowleft', 'arrowup', 'arrowright', 'arrowdown', 'a', 'w', 's', 'd'].includes(k)) {
      e.preventDefault();
      if (!e.repeat) enableAudio();
      keys.add(k);
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener('pointerdown', (e) => {
    if (game.paused || e.button !== 0 || !e.isPrimary) return;
    canvas.focus();
    enableAudio();
    game.held = { id: e.pointerId, start: game.time, clientX: e.clientX, clientY: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    aimAt(e);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (game.held?.id === e.pointerId) {
      if (game.held.swing && Math.hypot(e.clientX - game.held.clientX, e.clientY - game.held.clientY) < 9)
        return;
      game.held.swing = false;
      game.held.clientX = e.clientX;
      game.held.clientY = e.clientY;
      aimAt(e, false);
    }
  });
  canvas.addEventListener('pointerup', (e) => {
    if (game.held?.id === e.pointerId) {
      if (!game.held.swing && game.time - game.held.start > HOLD_SECONDS) game.aim = null;
      game.held = null;
    }
  });
  canvas.addEventListener('pointercancel', forgetMovement);
  window.addEventListener('blur', forgetMovement);
  document.addEventListener('visibilitychange', () => {
    forgetMovement();
    if (document.hidden) fadeAudio();
    else if (unlocked) enableAudio();
  });
}

export { bindInput, INTERACTION_RADIUS, HOLD_SECONDS, aimAt };
