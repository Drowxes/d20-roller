const dieSizes = Object.freeze([4,6,8,10,12,20,100]);

// A separate game session makes the rules testable without a browser.
function createSession(random = () => Math.random()) {
  let count = 0;
  const recent = [];
  let sum = 0, low = null, high = null, successes = 0, failures = 0;

  function stats() {
    return { count, low, high, average: count ? sum / count : null, successes, failures };
  }


  function roll(modifier = 0, mode = 'normal', sides = 20) {
    const mix = mode === 'mix';
    if (mix && (!Array.isArray(sides) || sides.length < 2 || sides.length > 12)) {
      throw new RangeError('Combine 2 to 12 dice');
    }
    const sizes = mix ? Array.from(sides) : [sides];
    if (sizes.some(size => !dieSizes.includes(size))) throw new RangeError('Unknown die');
    const draw = size => Math.floor(random() * size) + 1;
    if (!Number.isInteger(modifier) || Math.abs(modifier) > 20) {
      throw new RangeError('Choose a whole-number modifier from -20 to 20');
    }
    if (!['normal', 'advantage', 'disadvantage', 'mix'].includes(mode)) {
      throw new RangeError('Unknown roll mode');
    }
    if (!mix && mode !== 'normal') sizes.push(sides);
    const faces = sizes.map(draw);
    const value = mix ? faces.reduce((sum, face) => sum + face, 0)
      : mode === 'disadvantage' ? Math.min(...faces) : Math.max(...faces);
    // Keep the first die on a tie, with no extra draw.
    const kept = mix ? null : faces.indexOf(value);
    // House rule: a natural result takes priority over bonuses and penalties.
    const natural = sides === 20 && (value === 20 || value === 1);
    const applied = natural ? 0 : modifier;
    const outcome = !natural ? null : value === 20 ? 'Success' : 'Failure';
    const result = Object.freeze({
      sides: mix ? Object.freeze(sizes) : sides, mode, faces: Object.freeze(faces), kept,
      value, modifier: applied, total: value + applied, natural, outcome
    });
    recent.unshift(result);
    if (recent.length > 5) recent.pop();
    count++;
    sum += result.total;
    low = Math.min(low ?? result.total, result.total);
    high = Math.max(high ?? result.total, result.total);
    if (outcome === 'Success') successes++;
    if (outcome === 'Failure') failures++;
    return { ...result, count, recent: recent.slice() };
  }

  function clear() {
    count = sum = successes = failures = 0;
    low = high = null;
    recent.length = 0;
  }

  return { roll, clear, stats };
}

// Node's built-in test runner uses this export.
if (typeof module !== 'undefined') module.exports = createSession;
