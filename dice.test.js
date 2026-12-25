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

for (const mode of ['advantage', 'disadvantage']) {
  test(mode + ' selects correctly for all 400 pairs before modifiers', () => {
    for (let a = 1; a <= 20; a++) {
      for (let b = 1; b <= 20; b++) {
        const samples = [a, b];
        const game = createSession(() => (samples.shift() - .5) / 20);
        const r = game.roll(-3, mode);
        const expected = mode === 'advantage' ? Math.max(a, b) : Math.min(a, b);
        assert.deepEqual(r.faces, [a, b]);
        assert.equal(r.kept, expected === a ? 0 : 1);
        assert.equal(r.value, expected);
        assert.equal(r.total, expected === 1 || expected === 20 ? expected : expected - 3);
        assert.equal(r.outcome, expected === 1 ? 'Failure' : expected === 20 ? 'Success' : null);
        assert.equal(r.count, 1);
      }
    }
  });
}

test('mixed history preserves each mode and invalid modes consume no dice', () => {
  const samples = [1, 17, 4, 20, 6];
  const game = createSession(() => (samples.shift() - .5) / 20);
  assert.throws(() => game.roll(1, 'unknown'), RangeError);
  game.roll(3, 'advantage');
  game.roll(-2, 'disadvantage');
  const last = game.roll();
  assert.deepEqual(last.recent.map(r => [r.mode, r.faces, r.total]), [
    ['normal', [6], 6], ['disadvantage', [4, 20], 2], ['advantage', [1, 17], 20]
  ]);
});

test('all die sizes produce every face, with automatic outcomes only on the D20', () => {
  for (const sides of [4,6,8,10,12,20,100]) {
    for (let face=1; face<=sides; face++) {
      const game = createSession(() => (face-.5)/sides);
      const roll = game.roll(2,'normal',sides);
      assert.equal(roll.value,face);
      assert.equal(roll.recent[0].sides,sides);
      const natural = sides===20 && [1,20].includes(face);
      assert.equal(roll.natural,natural);
      assert.equal(roll.total,face+(natural ? 0 : 2));
      if (!natural) assert.equal(roll.outcome,null);
    }
  }
});

test('every die supports high and low selection, with a mixed history', () => {
  const rng = [0,.999999];
  const session = createSession(() => { rng.reverse(); return rng[0]; });
  for (const sides of [4,6,8,10,12,20,100]) {
    assert.equal(session.roll(0,'advantage',sides).value,sides);
    assert.equal(session.roll(0,'disadvantage',sides).value,1);
  }
  const last = session.roll();
  assert.deepEqual(last.recent.map(r=>r.sides),[20,100,100,20,20]);
  for (const bad of [0,3,7,NaN,'20',101]) {
    assert.throws(()=>session.roll(0,'normal',bad),RangeError);
  }
  assert.equal(session.roll().count,16);
});

test('mixed dice sum all faces once and ignore D20 check rules', () => {
  const samples = [0,.99,.99];
  const game = createSession(() => samples.shift());
  const dice = [4,6,20];
  const result = game.roll(-2,'mix',dice);
  dice.pop();
  assert.deepEqual(result.sides,[4,6,20]);
  assert.deepEqual(result.faces,[1,6,20]);
  assert.equal(result.total,25);
  assert.equal(result.natural,false);
  assert.equal(result.count,1);
});

test('reject invalid pools before drawing and allow twelve dice', () => {
  let drawn = 0;
  const game = createSession(() => { drawn++; return .999; });
  for (const pool of [[],[6],[4,5],Array(13).fill(6),20]) {
    assert.throws(() => game.roll(0,'mix',pool), RangeError);
  }
  assert.equal(drawn,0);
  assert.equal(game.roll(20,'mix',Array(12).fill(100)).total,1220);
});

test('stats include rolls beyond history, with only kept naturals counted', () => {
  const samples = [0,.99,0,.99,0,0,0,0,0];
  const game = createSession(() => samples.shift());
  const empty = game.stats();
  game.roll(0,'advantage');
  game.roll(0,'disadvantage');
  game.roll(-10,'mix',[6,6]);
  for (let i=0;i<3;i++) game.roll(0,'normal',4);
  assert.deepEqual(game.stats(), {count:6, low:-8, high:20, average:16/6, successes:1, failures:1});
  game.clear();
  assert.deepEqual(game.stats(),empty);
});
