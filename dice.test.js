const test = require('node:test');
const assert = require('node:assert/strict');
const createSession = require('./dice.js');

test('each of the twenty intervals produces its expected face', () => {
  for (let i = 0; i < 20; i++) {
    for (const position of [0, 0.5, 0.999999]) {
      const game = createSession(() => (i + position) / 20);
      assert.equal(game.roll().value, i + 1);
    }
  }
});

test('keep the latest five, including repeats, and count every roll', () => {
  const samples = [0, .1, .2, .2, .3, .999999];
  const game = createSession(() => samples.shift());
  const first = game.roll();
  for (let i = 0; i < 4; i++) game.roll();
  assert.deepEqual(game.roll(), {value: 20, recent: [20, 7, 5, 5, 3], count: 6});
  assert.deepEqual(first.recent, [1]);
});

test('clearing resets both history and count', () => {
  const game = createSession(() => 0);
  game.roll();
  game.clear();
  assert.deepEqual(game.roll(), {value: 1, count: 1, recent: [1]});
});
