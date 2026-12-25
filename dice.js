// A separate game session makes the rules testable without a browser.
function createSession(random = () => Math.random()) {
  let count = 0;
  const recent = [];

  function roll(modifier = 0) {
    if (!Number.isInteger(modifier) || Math.abs(modifier) > 20) {
      throw new RangeError('Choose a whole-number modifier from -20 to 20');
    }
    // Random starts at 0 and stays below 1. Shift 0–19 to 1–20.
    const value = Math.floor(random() * 20) + 1;
    // A bonus can change the total, but never the natural face.
    const natural = value === 20 || value === 1;
    const result = Object.freeze({ value, modifier, total: value + modifier, natural });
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
