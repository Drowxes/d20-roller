// A separate game session makes the rules testable without a browser.
function createSession(random = () => Math.random()) {
  let count = 0;
  const recent = [];


  function roll(modifier = 0, mode = 'normal', sides = 20) {
    if (![4,6,8,10,12,20,100].includes(sides)) throw new RangeError('Unknown die');
    const draw = () => Math.floor(random() * sides) + 1;
    if (!Number.isInteger(modifier) || Math.abs(modifier) > 20) {
      throw new RangeError('Choose a whole-number modifier from -20 to 20');
    }
    if (!['normal', 'advantage', 'disadvantage'].includes(mode)) {
      throw new RangeError('Unknown roll mode');
    }
    const faces = mode === 'normal' ? [draw()] : [draw(), draw()];
    const value = mode === 'disadvantage' ? Math.min(...faces) : Math.max(...faces);
    // Keep the first die on a tie, with no extra draw.
    const kept = faces.indexOf(value);
    // House rule: a natural result takes priority over bonuses and penalties.
    const natural = sides === 20 && (value === 20 || value === 1);
    const applied = natural ? 0 : modifier;
    const outcome = !natural ? null : value === 20 ? 'Success' : 'Failure';
    const result = Object.freeze({
      sides, mode, faces: Object.freeze(faces), kept,
      value, modifier: applied, total: value + applied, natural, outcome
    });
    recent.unshift(result);
    if (recent.length > 5) recent.pop();
    count++;
    return { ...result, count, recent: recent.slice() };
  }

  function clear() {
    count = 0;
    recent.length = 0;
  }

  return { roll, clear };
}

// Node's built-in test runner uses this export.
if (typeof module !== 'undefined') module.exports = createSession;
