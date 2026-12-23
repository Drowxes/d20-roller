// A separate game session makes the rules testable without a browser.
function createSession(random = () => Math.random()) {
  let count = 0;
  const recent = [];

  function roll() {
    // Random starts at 0 and stays below 1. Shift 0–19 to 1–20.
    const value = Math.floor(random() * 20) + 1;
    recent.unshift(value);
    if (recent.length > 5) recent.pop();
    count++;
    return { value, count, recent: recent.slice() };
  }

  function clear() {
    count = 0;
    recent.length = 0;
  }

  return { roll, clear };
}

// Node's built-in test runner uses this export.
if (typeof module !== 'undefined') module.exports = createSession;
