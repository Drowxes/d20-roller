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
  const last = game.roll();
  assert.equal(last.count, 6);
  assert.deepEqual(last.recent.map(r => r.value), [20, 7, 5, 5, 3]);
  assert.deepEqual(first.recent.map(r => r.value), [1]);
});

test('clearing resets both history and count', () => {
  const game = createSession(() => 0);
  game.roll();
  game.clear();
  const next = game.roll();
  assert.equal(next.count, 1);
  assert.deepEqual(next.recent.map(r => r.total), [1]);
});

test('a modified total of 20 or 1 is not a natural', () => {
  const game = createSession(() => .45);
  const high = game.roll(10);
  const low = game.roll(-9);
  assert.equal(high.total, 20);
  assert.equal(low.total, 1);
  assert.equal(high.natural || low.natural, false);
  assert.deepEqual(low.recent.map(r => r.modifier), [-9, 10]);
});

test('natural 1 and 20 ignore every modifier, including extreme ones', () => {
  for (let modifier = -20; modifier <= 20; modifier++) {
    for (const value of [1, 20]) {
      const result = createSession(() => (value - .5) / 20).roll(modifier);
      assert.equal(result.natural, true);
      assert.equal(result.total, value);
      assert.equal(result.modifier, 0);
      assert.equal(result.outcome, value === 20 ? 'Success' : 'Failure');
      assert.equal(result.recent[0].total, value);
    }
  }
});

test('invalid modifiers do not consume rolls', () => {
  const game = createSession();
  for (const n of [21, -21, 1.5, NaN, '2']) {
    assert.throws(() => game.roll(n), RangeError);
  }
  assert.equal(game.roll().count, 1);
});

test('ordinary rolls still use the modifier after a natural', () => {
  const samples = [0, .45, .99, .45];
  const game = createSession(() => samples.shift());
  game.roll(20);
  game.roll(20);
  game.roll(-20);
  const last = game.roll(-20);
  assert.deepEqual(last.recent.map(r => r.total), [-10, 20, 30, 1]);
  assert.deepEqual(last.recent.map(r => r.outcome), [null, 'Success', null, 'Failure']);
});
