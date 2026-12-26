import test from 'node:test';
import assert from 'node:assert/strict';
import { treePlacements, poolPlacements, positionFor, framingFor } from '../src/world/garden.js';
import { createGameState } from '../src/state.js';
import { stepLength } from '../src/gameplay/motion.js';

test('placements have unique keys and a single opening swing', () => {
  for (const group of [treePlacements, poolPlacements]) {
    assert.equal(new Set(group.map((o) => o.key)).size, group.length);
  }
  assert.equal(treePlacements.find((o) => o.key === 'opening-swing').type, 0);
});

test('layout overrides resolve from the unchanged wide position', () => {
  const pool = poolPlacements.find((o) => o.key === 'northeast');
  assert.equal(framingFor(390, 844), 'portrait');
  assert.equal(framingFor(102, 100), 'square');
  assert.equal(framingFor(146, 100), 'wide');
  const wide = positionFor(pool, 'wide');
  assert.notDeepEqual(positionFor(pool, 'square'), wide);
  assert.deepEqual(positionFor(pool, 'portrait'), wide);
  assert.deepEqual(positionFor(pool, 'wide'), wide);
});

test('sessions own independent trails and effects', () => {
  const old = createGameState();
  const fresh = createGameState();
  for (const key of ['prints', 'flowers', 'sparks', 'rings']) {
    old[key].push({});
    assert.equal(fresh[key].length, 0);
  }
});

test('stride is direction symmetric and shorter in depth', () => {
  assert.ok(stepLength(1, 0) > stepLength(0, 1));
  assert.equal(stepLength(0.6, -0.8), stepLength(-0.6, 0.8));
});
