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
const music = document.querySelector('#music');
const soundtrack = new Audio();
soundtrack.preload = 'none';
soundtrack.src = 'audio/castle.mp3?mix=2';
soundtrack.loop = true;
const clatter = new Audio('audio/roll.mp3?mix=2');

function render({ value = '?', count = 0, recent = [] } = {}) {
  document.querySelector('#number').textContent = value;
  document.querySelector('#count').textContent = count + (count === 1 ? ' roll' : ' rolls');
  clearButton.disabled = !count;
  const latest = recent[0];
  const special = latest?.natural ? 'Natural ' + value + ' · ' + latest.outcome : '';
  die.dataset.face = value;
  result.textContent = latest
    ? special || equation(latest) + ' = ' + latest.total
    : 'Roll to begin';
  const list = document.querySelector('ol');
  list.replaceChildren();
  for (let i = 0; i < 5; i++) {
    const item = document.createElement('li');
    const entry = recent[i];
    if (entry) {
      const math = document.createElement('small');
      math.textContent = entry.outcome || equation(entry);
      item.append(String(entry.total), math);
      if (entry.natural) item.dataset.face = entry.value;
      item.setAttribute('aria-label', entry.natural
        ? 'Natural ' + entry.value + ', ' + entry.outcome
        : equation(entry) + ' equals ' + entry.total);
    }
    else item.setAttribute('aria-hidden', 'true');
    list.append(item);
  }
  statusText.textContent = count ? 'Roll ' + count + ', ' + result.textContent : 'Ready to roll';
}

// Remember the dice toggle. Storage may be blocked in private browsing.
const soundKey = 'd20.sound';
try {
  sound.setAttribute('aria-pressed', String(localStorage.getItem(soundKey) === 'true'));
} catch { /* Start muted. */ }

// Store the three percentages separately from the on/off switches.
const mixer = document.querySelector('#mixer');
const levels = [...mixer.querySelectorAll('input')];
const [masterLevel, diceLevel, musicLevel] = levels;
const diceSwitch = document.querySelector('#diceSwitch');
const musicSwitch = document.querySelector('#musicSwitch');
let context;
const gains = new Map();

function updateLevels() {
  for (const slider of levels) {
    const percent = slider.value + '%';
    slider.style.setProperty('--fill', percent);
    slider.setAttribute('aria-valuetext', percent);
    document.getElementById(slider.id.replace('Level', 'Percent')).textContent = percent;
  }
  for (const [clip, slider] of [[clatter, diceLevel], [soundtrack, musicLevel]]) {
    // Unity at the previous mix. Full scale adds about 1.36 dB.
    const amount = masterLevel.valueAsNumber * slider.valueAsNumber / (95 * 90);
    const gain = gains.get(clip);
    if (gain) {
      gain.gain.setTargetAtTime(amount, context.currentTime, 0.01);
    } else {
      clip.volume = Math.min(1, amount);
    }
    clip.muted = amount === 0;
  }
}

function saveLevels() {
  try {
    localStorage.setItem('d20.levels', JSON.stringify(levels.map(s => s.valueAsNumber)));
  } catch { /* Storage is optional. */ }
}

try {
  const saved = JSON.parse(localStorage.getItem('d20.levels'));
  if (Array.isArray(saved) && saved.length === 3 &&
      saved.every(n => Number.isInteger(n) && n >= 0 && n <= 100)) {
    levels.forEach((slider, i) => slider.value = saved[i]);
  }
} catch { /* Use defaults. */ }
updateLevels();

// Audio contexts start on a user gesture. Local file URLs need native playback
// because browsers may block Web Audio access to file-based media elements.
function connectMixer(clip) {
  if (!window.AudioContext || location.protocol === 'file:') return;
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    if (gains.has(clip)) return;
    const gain = context.createGain();
    const source = context.createMediaElementSource(clip);
    clip.volume = 1;
    source.connect(gain).connect(context.destination);
    gains.set(clip, gain);
    updateLevels();
  } catch { /* Keep native volume controls when Web Audio is unavailable. */ }
}

function syncSwitches() {
  for (const [button, quick] of [[diceSwitch, sound], [musicSwitch, music]]) {
    const state = quick.getAttribute('aria-pressed');
    button.setAttribute('aria-pressed', state);
    button.textContent = state === 'true' ? 'On' : 'Off';
  }
}
syncSwitches();
document.querySelector('#settings').onclick = () => mixer.showModal();
document.querySelector('#done').onclick = () => mixer.close();
document.querySelector('#defaults').onclick = () => {
  levels.forEach(slider => slider.value = slider.defaultValue);
  updateLevels();
  saveLevels();
};
for (const slider of levels) {
  slider.oninput = updateLevels;
  slider.onchange = saveLevels;
}
function playDice() {
  if (sound.getAttribute('aria-pressed') === 'true') {
    clatter.currentTime = 0;
    playClip(clatter, sound);
  }
}
diceSwitch.onclick = () => {
  sound.click();
  playDice();
};
musicSwitch.onclick = () => music.click();
diceLevel.addEventListener('change', playDice);

function toggleSound() {
  const enabled = sound.getAttribute('aria-pressed') !== 'true';
  sound.setAttribute('aria-pressed', String(enabled));
  try { localStorage.setItem(soundKey, String(enabled)); } catch { /* Session only. */ }
  if (!enabled) clatter.pause();
}

function playClip(clip, button) {
  connectMixer(clip);
  clip.play().catch(error => {
    // A quick second roll or a pause can interrupt pending playback.
    if (error.name === 'AbortError') return;
    button.setAttribute('aria-pressed', 'false');
    syncSwitches();
    statusText.textContent = button.getAttribute('aria-label') + ' unavailable';
  });
}

music.addEventListener('click', event => {
  const enabled = music.getAttribute('aria-pressed') !== 'true';
  music.setAttribute('aria-pressed', String(enabled));
  syncSwitches();
  if (enabled) playClip(soundtrack, music);
  else soundtrack.pause();
  if (event.detail > 0) rollButton.focus({preventScroll: true});
});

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
  playDice();
}

rollButton.addEventListener('click', roll);
die.addEventListener('click', roll);
sound.addEventListener('click', event => {
  toggleSound();
  syncSwitches();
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
  if (!mixer.open && event.code === 'Space' && event.target === document.body) {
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
