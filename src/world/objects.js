import { palette } from '../art/palette.js';
import { paintPool } from '../rendering/puddles.js';
import { treePlacements, poolPlacements } from './garden.js';
import { leavesFor } from '../rendering/trees.js';
import { game } from '../state.js';

const paintImages = palette.map((_, i) => paintPool(i));
const woods = treePlacements.map(({ key, x, y, type, size, dir, bird, seed }) => {
  const tree = { key, x, y, type, size, dir, bird, seed, color: -1, previous: -1, start: 0 };
  return { ...tree, leaves: leavesFor(tree) };
});
const swing = woods.find((tree) => tree.key === 'opening-swing');
if (!swing) throw new Error('Missing opening swing');
const openingSwing = swing;
const puddles = poolPlacements.map(({ key, x, y, id, size }) => ({
  key,
  x,
  y,
  id,
  size,
  image: paintImages[id],
}));
const isComplete = () => game.bloomCount === woods.length;

export { woods, puddles, isComplete, openingSwing };
