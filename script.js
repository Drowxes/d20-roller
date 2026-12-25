const session = createSession();
const rollButton = document.querySelector('#roll');
const die = document.querySelector('#die');
const sound = document.querySelector('#sound');
const clearButton = document.querySelector('#clear');
const statusText = document.querySelector('output');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let modifier = 0;
const result = document.querySelector('#result');
const minus = document.querySelector('#minus');
const plus = document.querySelector('#plus');
const reset = document.querySelector('#reset');

function adjust(next, event) {
  modifier = next;
  document.querySelector('#bonus').textContent = next > 0 ? '+' + next : next;
  minus.disabled = next === -20;
  plus.disabled = next === 20;
  reset.disabled = next === 0;
  if (event.detail > 0 || event.currentTarget.disabled) {
    rollButton.focus({preventScroll: true});
  }
}
minus.onclick = event => adjust(modifier - 1, event);
plus.onclick = event => adjust(modifier + 1, event);
reset.onclick = event => adjust(0, event);
reset.disabled = true;

function equation({value, modifier}) {
  return value + (modifier < 0 ? ' − ' : ' + ') + Math.abs(modifier);
}

let tumble;
let audio;

function render({ value = '?', count = 0, recent = [] } = {}) {
  document.querySelector('#number').textContent = value;
  document.querySelector('#count').textContent = count + (count === 1 ? ' roll' : ' rolls');
  clearButton.disabled = !count;
  const latest = recent[0];
  const special = latest?.natural ? 'Natural ' + value : '';
  die.dataset.face = value;
  result.textContent = latest
    ? (special ? special + '  ·  ' : '') + equation(latest) + ' = ' + latest.total
    : 'Roll to begin';
  const list = document.querySelector('ol');
  list.replaceChildren();
  for (let i = 0; i < 5; i++) {
    const item = document.createElement('li');
    const entry = recent[i];
    if (entry) {
      const math = document.createElement('small');
      math.textContent = equation(entry);
      item.append(String(entry.total), math);
      if (entry.natural) item.dataset.face = entry.value;
      item.setAttribute('aria-label', (entry.natural ? 'Natural ' : '') +
        equation(entry) + ' equals ' + entry.total);
    }
    else item.setAttribute('aria-hidden', 'true');
    list.append(item);
  }
  statusText.textContent = count ? 'Roll ' + count + ', ' + result.textContent : 'Ready to roll';
}

// Only remember the sound setting. Storage may be blocked in private browsing.
const soundKey = 'd20.sound';
try {
  sound.setAttribute('aria-pressed', String(localStorage.getItem(soundKey) === 'true'));
} catch { /* Start muted. */ }

function toggleSound() {
  const enabled = sound.getAttribute('aria-pressed') !== 'true';
  sound.setAttribute('aria-pressed', String(enabled));
  try { localStorage.setItem(soundKey, String(enabled)); } catch { /* Session only. */ }
  if (!enabled && audio) {
    audio.close().catch(() => {});
    audio = undefined;
  }
}

// Short, falling notes mimic impacts. A softer bell marks the result.
function playRoll() {
  if (sound.getAttribute('aria-pressed') !== 'true' || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
  const now = audio.currentTime;
  for (const [offset, pitch] of [[0, 460], [.12, 370], [.21, 320], [.27, 290], [.33, 880]]) {
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    const start = now + offset;
    const bell = pitch === 880;
    const end = start + (bell ? .3 : .055);
    tone.type = bell ? 'sine' : 'triangle';
    tone.frequency.setValueAtTime(pitch, start);
    if (!bell) tone.frequency.exponentialRampToValueAtTime(90, end);
    gain.gain.setValueAtTime(bell ? .035 : .13, start);
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    tone.connect(gain).connect(audio.destination);
    tone.start(start);
    tone.stop(end);
  }
}

function roll() {
  // Calculate once per action. Effects never change the result.
  render(session.roll(modifier));
  tumble?.cancel();
  if (!reducedMotion.matches && die.animate) {
    tumble = die.animate([
      {transform: 'rotate(-45deg) scale(.84)'},
      {transform: 'translateY(-6%) rotate(15deg) scale(1.03)', offset: .36},
      {transform: 'translateY(2%) rotate(-7deg) scale(.97)', offset: .65},
      {transform: 'translateY(-1%) rotate(3deg)', offset: .83},
      {transform: 'none'}
    ], {duration: 440, easing: 'ease-out'});
  }
  try { playRoll(); } catch { sound.setAttribute('aria-pressed', 'false'); }
}

rollButton.addEventListener('click', roll);
die.addEventListener('click', roll);
sound.addEventListener('click', event => {
  toggleSound();
  // After a pointer click, Space rolls. Keyboard users keep native button focus.
  if (event.detail > 0) rollButton.focus({preventScroll: true});
});
clearButton.addEventListener('click', () => {
  session.clear();
  tumble?.cancel();
  render();
  statusText.textContent = 'History and count cleared';
  rollButton.focus({preventScroll: true});
});
document.addEventListener('keydown', event => {
  if (event.code === 'Space' && event.target === document.body) {
    event.preventDefault();
    if (!event.repeat) roll();
  }
});

// Decorative lights are separate from the dice generator.
const sky = document.querySelector('.sky');
for (let i = 0; i < 42; i++) {
  const light = document.createElement('i');
  light.style.left = (i * 37 % 99) + '%';
  light.style.top = (i * 17 % 90) + '%';
  light.style.animationDelay = (-i * .77) + 's';
  sky.append(light);
}
render();
