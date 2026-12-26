function createGameState() {
  return {
    time: 0,
    paused: false,
    aim: null,
    held: null,
    hintAt: 0,
    firstStep: false,
    bloomCount: 0,
    prints: [],
    flowers: [],
    sparks: [],
    rings: [],
  };
}
const game = createGameState();
const camera = { x: 0, y: 0 },
  keys = new Set();
const player = { size: 1 };
function forgetMovement() {
  keys.clear();
  game.held = null;
  game.aim = null;
}

export { game, player, camera, keys, forgetMovement, createGameState };
