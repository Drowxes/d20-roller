// A separate game session makes the rules testable without a browser.
function createSession(random = () => Math.random()) {
  let count = 0;
  const recent = [];

  const draw = () => Math.floor(random() * 20) + 1;

  function roll(modifier = 0, mode = 'normal') {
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
    const natural = value === 20 || value === 1;
    const applied = natural ? 0 : modifier;
    const outcome = value === 20 ? 'Success' : value === 1 ? 'Failure' : null;
    const result = Object.freeze({
      mode, faces: Object.freeze(faces), kept,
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
