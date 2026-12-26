import { el } from './viewport.js';
import { isComplete } from './world/objects.js';
import { game } from './state.js';

let quiet = false;
const CROSSFADE = { fadeOut: 0.42, fadeIn: 0.65, stopAfter: 3 };
// Decoding the audio once allows immediate, sample-timed effects and
// uninterrupted looping, including when the game runs offline.
let audioCtx, master, musicLevel, effectLevel, piano, foley;
let openingScore, bloomScore, bloomRequest;
let unlocked = false,
  muted = false,
  soundTimer;
const sliders = ['music', 'effects'].map((id) => /** @type {HTMLInputElement} */ (el(id)));
const prefsKey = 'inkbloom.audio.v1';
try {
  const saved = JSON.parse(localStorage.getItem(prefsKey));
  if (saved) {
    sliders.forEach((input) => {
      input.value = saved[input.id];
    });
    muted = !!saved.muted;
  }
} catch {
  /* Storage is optional for a local file or a private window. */
}

function saveLevels() {
  try {
    localStorage.setItem(
      prefsKey,
      JSON.stringify({ music: sliders[0].value, effects: sliders[1].value, muted }),
    );
  } catch {}
}
function applyLevels() {
  const b = el('sound');
  const silent = muted || sliders.every((s) => s.value === '0');
  b.setAttribute('aria-pressed', String(!silent));
  b.title = (silent ? 'Enable' : 'Mute') + ' sound (M)';
  b.setAttribute('aria-label', (silent ? 'Enable' : 'Mute') + ' sound');
  if (audioCtx) {
    musicLevel.gain.value = +sliders[0].value / 100;
    effectLevel.gain.value = +sliders[1].value / 100;
  }
  quiet = silent;
}
async function decodeSound(id) {
  const response = await fetch(el(id).getAttribute('src'));
  if (!response.ok) throw Error('Audio unavailable');
  return audioCtx.decodeAudioData(await response.arrayBuffer());
}
async function loadSounds() {
  const effects = decodeSound('contact').then((buffer) => (foley = buffer));
  const music = decodeSound('score').then((buffer) => {
    openingScore = buffer;
    updateMusic();
  });
  await Promise.all([music, effects]);
}

// Request the optional second loop only once, when the garden is complete.
// Recheck completion after decoding in case the player restarted meanwhile.
function updateMusic() {
  if (isComplete() && audioCtx && !bloomRequest) {
    bloomRequest = decodeSound('bloomScore')
      .then((buffer) => {
        bloomScore = buffer;
        updateMusic();
      })
      .catch(() => {
        // Keep the opening loop playing when the optional track is unavailable.
      });
  }
  const buffer = isComplete() && bloomScore ? bloomScore : openingScore;
  if (!buffer || piano?.source.buffer === buffer) return;
  const now = audioCtx.currentTime;
  const source = audioCtx.createBufferSource();
  const level = audioCtx.createGain();
  source.buffer = buffer;
  source.loop = true;
  source.connect(level).connect(musicLevel);
  if (piano) {
    piano.level.gain.setTargetAtTime(0, now, CROSSFADE.fadeOut);
    piano.source.stop(now + CROSSFADE.stopAfter);
    level.gain.setValueAtTime(0, now);
    level.gain.setTargetAtTime(1, now, CROSSFADE.fadeIn);
  }
  source.start(now);
  piano = { source, level };
}
function enableAudio() {
  if (quiet || game.paused || document.hidden) return;
  unlocked = true;
  clearTimeout(soundTimer);
  if (!audioCtx) {
    const Context =
      window.AudioContext ||
      /** @type {Window & {webkitAudioContext?:typeof AudioContext}} */ (window).webkitAudioContext;
    if (!Context) return;
    audioCtx = new Context();
    master = audioCtx.createGain();
    master.gain.value = 0;
    master.connect(audioCtx.destination);
    musicLevel = audioCtx.createGain();
    effectLevel = audioCtx.createGain();
    musicLevel.gain.value = +sliders[0].value / 100;
    effectLevel.gain.value = +sliders[1].value / 100;
    musicLevel.connect(master);
    effectLevel.connect(master);
    loadSounds().catch(() => {
      el('audioHelp').hidden = false;
    });
  }
  if (audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
  master.gain.setTargetAtTime(1, audioCtx.currentTime, 0.066);
}
function fadeAudio() {
  if (!audioCtx) return;
  clearTimeout(soundTimer);
  master.gain.setTargetAtTime(0, audioCtx.currentTime, 0.014);
  soundTimer = setTimeout(() => {
    if (quiet || game.paused || document.hidden) audioCtx.suspend().catch(() => {});
  }, 105);
}
function toggleSound() {
  muted = !quiet;
  if (!muted && sliders.every((s) => s.value === '0')) sliders.forEach((s) => (s.value = s.defaultValue));
  applyLevels();
  if (quiet) fadeAudio();
  else enableAudio();
  saveLevels();
}
sliders.forEach((input) =>
  input.addEventListener('input', () => {
    if (input.value !== '0') muted = false;
    applyLevels();
    saveLevels();
  }),
);
function sample(offset, duration, gain, speed, delay = 0) {
  if (!foley || quiet || game.paused || document.hidden) return;
  const ac = audioCtx;
  const source = ac.createBufferSource(),
    level = ac.createGain();
  source.buffer = foley;
  source.playbackRate.value = speed;
  level.gain.value = gain;
  source.connect(level).connect(effectLevel);
  source.start(ac.currentTime + delay, offset, duration);
}
// The first three seconds hold six shoe sounds. Keep each foot's own
// timbre, alternating and avoiding exact repetitions.
let lastShoe = -1,
  lastWater = -1;
function footstep(wet, side) {
  const which = Math.floor(Math.random() * 3) * 2 + (side === 1 ? 0 : 1);
  lastShoe = which === lastShoe ? (which + 2) % 6 : which;
  sample(lastShoe * 0.5, 0.31, wet ? 0.075 : 0.095, 0.88 + Math.random() * 0.13);
}
function dipSound() {
  lastWater = (lastWater + 1 + Math.floor(Math.random() * 2)) % 3;
  sample(3 + lastWater, 0.72, 0.22, 0.91 + Math.random() * 0.15);
}
function bloomSound() {
  sample(6, 3.2, 0.155, 0.89, 0.08);
}

export {
  openingScore,
  foley,
  piano,
  bloomRequest,
  toggleSound,
  enableAudio,
  fadeAudio,
  unlocked,
  applyLevels,
  updateMusic,
  bloomSound,
  dipSound,
  footstep,
};
