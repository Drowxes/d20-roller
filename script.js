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

let mode = 'normal';
let sides = 20;
const dieType = document.querySelector('#sides');
const skin = document.querySelector('#skin');
try {
  const saved = localStorage.getItem('d20.skin');
  if (Object.hasOwn(Crystal.themes, saved)) skin.value = saved;
} catch { /* Default to Mage. */ }
dieType.value = 'D20';
let displayed;
let frame;
function refreshSkin() {
  const [,color,icon] = Crystal.themes[skin.value];
  document.querySelector('#emblem').setAttribute('d',icon);
  document.documentElement.style.setProperty('--trim',color);
  showDice(displayed);
}
skin.onchange = () => {
  try { localStorage.setItem('d20.skin',skin.value); } catch { /* Session only. */ }
  refreshSkin();
};
dieType.onchange = () => {
  sides = Number(dieType.value.slice(1));
  showDice();
  statusText.textContent = dieType.value + ', ' + hints[mode];
};
const crystals = [...die.querySelectorAll('.crystal')];
const modes = document.querySelectorAll('[data-mode]');
const hints = { normal: 'Roll to begin', advantage: 'Keep the higher die', disadvantage: 'Keep the lower die' };

function describe(entry) {
  if (!entry || entry.mode === 'normal') return '';
  return entry.mode + ', rolled ' + entry.faces.join(' and ') + ', kept ' + entry.value + '. ';
}

function paintDice(time = 1, variation = 0) {
  crystals.forEach((crystal, i) => {
    if (crystal.hidden) return;
    const progress = Math.min(1, time / (i ? 1 : .92));
    Crystal.paint(crystal.querySelector('canvas'), sides, skin.value,
      displayed?.faces[i] ?? '?', progress, i, variation);
  });
}

function showDice(entry, animate = false) {
  cancelAnimationFrame(frame);
  displayed = entry;
  const dual = mode !== 'normal';
  die.classList.toggle('dual', dual);
  rollButton.textContent = 'Roll ' + (dual ? '2' : '') + 'D' + sides;
  die.setAttribute('aria-label', rollButton.textContent + ' ' + mode);
  crystals.forEach((crystal, i) => {
    crystal.hidden = i === 1 && !dual;
    crystal.querySelector('.number').textContent = entry?.faces[i] ?? '?';
    crystal.classList.toggle('discarded', Boolean(entry && i !== entry.kept));
    crystal.classList.toggle('kept', Boolean(entry && dual && i === entry.kept));
    crystal.dataset.face = entry?.kept === i ? entry.value : '';
  });
  die.dataset.face = entry?.natural ? entry.value : '';
  die.classList.toggle('rolling', animate);
  if (animate) {
    const start = performance.now();
    const variation = (start % 1000) / 310;
    function tick(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 900));
      paintDice(t, variation);
      if (t < 1) frame = requestAnimationFrame(tick);
      else die.classList.remove('rolling');
    }
    tick(start);
  } else paintDice();
  result.textContent = !entry ? hints[mode] : entry.natural
    ? 'Natural ' + entry.value + ' · ' + entry.outcome
    : equation(entry) + ' = ' + entry.total;
}

for (const button of modes) {
  button.onclick = event => {
    if (mode !== button.dataset.mode) {
      mode = button.dataset.mode;
      for (const option of modes) option.setAttribute('aria-pressed', String(option === button));
      showDice();
      statusText.textContent = hints[mode];
    }
    if (event.detail) rollButton.focus({preventScroll: true});
  };
}

const music = document.querySelector('#music');
const soundtrack = new Audio();
soundtrack.preload = 'none';
soundtrack.src = 'audio/castle.mp3?mix=2';
soundtrack.loop = true;
const clatter = new Audio('audio/roll.mp3?mix=2');

function render({ count = 0, recent = [] } = {}) {
  showDice(recent[0], Boolean(count && !reducedMotion.matches));
  document.querySelector('#count').textContent = count + (count === 1 ? ' roll' : ' rolls');
  clearButton.disabled = !count;
  const latest = recent[0];
  const list = document.querySelector('ol');
  list.replaceChildren();
  for (let i = 0; i < 5; i++) {
    const item = document.createElement('li');
    const entry = recent[i];
    if (entry) {
      const type = document.createElement('span');
      type.className = 'history-type';
      type.textContent = 'D' + entry.sides;
      item.append(type);
      const math = document.createElement('small');
      math.textContent = entry.outcome || equation(entry);
      if (entry.faces.length === 2) {
        const pair = document.createElement('span');
        pair.className = 'pair';
        pair.append(entry.mode === 'advantage' ? '↑' : '↓');
        entry.faces.forEach((face, index) => {
          const digit = document.createElement(index === entry.kept ? 'b' : 's');
          digit.textContent = face;
          pair.append(digit);
        });
        item.append(pair);
      }
      item.append(String(entry.total), math);
      if (entry.natural) item.dataset.face = entry.value;
      item.setAttribute('aria-label', type.textContent + ', ' + describe(entry) + (entry.natural
        ? 'Natural ' + entry.value + ', ' + entry.outcome
        : equation(entry) + ' equals ' + entry.total));
    }
    else item.setAttribute('aria-hidden', 'true');
    list.append(item);
  }
  statusText.textContent = count ? 'Roll ' + count + ', D' + sides + ', ' + describe(latest) + result.textContent : 'Ready to roll';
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
  render(session.roll(modifier, mode, sides));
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
refreshSkin();
render();
