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

export { game, player, camera, keys };
