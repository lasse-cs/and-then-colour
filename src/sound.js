import { el } from './viewport.js';
import { isComplete } from './world/objects.js';
import { game } from './state.js';

let quiet = false;
const CROSSFADE = { fadeOut: 0.42, fadeIn: 0.65, stopAfter: 3 };
// Only the short effects need sample-accurate offsets. Stream the long loops.
/** @typedef {ReturnType<typeof musicTrack>} Track */
/** @type {AudioContext} */
let audioCtx;
/** @type {GainNode} */
let master;
/** @type {GainNode} */
let musicLevel;
/** @type {GainNode} */
let effectLevel;
/** @type {AudioBuffer | undefined} */
let foley;
/** @type {Track | undefined} */
let piano;
/** @type {Track | undefined} */
let openingScore;
/** @type {Track | undefined} */
let bloomScore;
/** @type {Track | undefined} */
let requestedTrack;
let unlocked = false,
  muted = false;
let soundTimer = 0;
const sliders = ['music', 'effects'].map((id) => /** @type {HTMLInputElement} */ (el(id)));
const prefsKey = 'inkbloom.audio.v1';
try {
  const saved = JSON.parse(localStorage.getItem(prefsKey) ?? 'null');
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
  if (audioCtx) {
    musicLevel.gain.value = +sliders[0].value / 100;
    effectLevel.gain.value = +sliders[1].value / 100;
  }
  quiet = silent;
}
/** @param {string} id */
async function decodeSound(id) {
  const src = el(id).getAttribute('src');
  if (!src) throw Error('Missing audio source');
  const response = await fetch(src);
  if (!response.ok) throw Error('Audio unavailable');
  return audioCtx.decodeAudioData(await response.arrayBuffer());
}
/** @param {string} id */
function musicTrack(id) {
  const audio = /** @type {HTMLAudioElement} */ (el(id));
  audio.loop = true;
  const level = audioCtx.createGain();
  level.gain.value = 0;
  audioCtx.createMediaElementSource(audio).connect(level).connect(musicLevel);
  return { audio, level, stopTimer: 0 };
}

function pauseMusic() {
  openingScore?.audio.pause();
  bloomScore?.audio.pause();
}

// Leave the current track playing until its replacement actually starts.
// A missing optional track or a browser playback restriction must not silence it.
function updateMusic() {
  if (!openingScore || quiet || game.paused || document.hidden) return;
  if (isComplete()) bloomScore ??= musicTrack('bloomScore');
  const next = isComplete() && bloomScore && !bloomScore.audio.error ? bloomScore : openingScore;
  playTrack(next);
}

/** @param {Track} next */
async function playTrack(next) {
  if (requestedTrack === next && !next.audio.paused) return;
  requestedTrack = next;
  clearTimeout(next.stopTimer);
  try {
    await next.audio.play();
  } catch (error) {
    if (requestedTrack !== next || (error instanceof Error && error.name === 'AbortError')) return;
    if (next === openingScore) el('audioHelp').hidden = false;
    else if (openingScore && !quiet && !game.paused && !document.hidden) playTrack(openingScore);
    return;
  }
  if (quiet || game.paused || document.hidden || requestedTrack !== next) {
    next.audio.pause();
    return;
  }
  if (next === piano) return;
  const now = audioCtx.currentTime;
  const previous = piano;
  if (previous) {
    previous.level.gain.setTargetAtTime(0, now, CROSSFADE.fadeOut);
    previous.stopTimer = window.setTimeout(() => {
      previous.audio.pause();
      previous.audio.currentTime = 0;
    }, CROSSFADE.stopAfter * 1000);
    next.level.gain.setTargetAtTime(1, now, CROSSFADE.fadeIn);
  } else next.level.gain.value = 1;
  piano = next;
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
    decodeSound('contact')
      .then((buffer) => (foley = buffer))
      .catch(() => {
        el('audioHelp').hidden = false;
      });
    openingScore = musicTrack('score');
  }
  if (audioCtx.state !== 'running') audioCtx.resume().catch(() => {});
  updateMusic();
  master.gain.setTargetAtTime(1, audioCtx.currentTime, 0.066);
}
function fadeAudio() {
  if (!audioCtx) return;
  clearTimeout(soundTimer);
  master.gain.setTargetAtTime(0, audioCtx.currentTime, 0.014);
  soundTimer = setTimeout(() => {
    if (quiet || game.paused || document.hidden) {
      pauseMusic();
      audioCtx.suspend().catch(() => {});
    }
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
/**
 * @param {number} offset
 * @param {number} duration
 * @param {number} gain
 * @param {number} speed
 */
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
/** @param {boolean} wet @param {number} side */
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
  bloomScore,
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
