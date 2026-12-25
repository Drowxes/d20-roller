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
  if (mode === 'mix') mode = 'normal';
  sides = Number(dieType.value.slice(1));
  showDice();
  statusText.textContent = dieType.value + ', ' + hints[mode];
};
const crystals = [...die.querySelectorAll('.crystal')];
const modes = document.querySelectorAll('[data-mode]');
const hints = { normal: 'Roll to begin', advantage: 'Keep the higher die', disadvantage: 'Keep the lower die' };

let pool = [6,6], draft = [];
const get = id => document.getElementById(id);
const builder = get('builder');
const report = get('report');
let historyEntries = [];

function notation(dice) {
  return dieSizes.map(size => {
    const n = dice.filter(d => d === size).length;
    return n ? (n === 1 ? '' : n) + 'D' + size : '';
  }).filter(Boolean).join(' + ');
}

function updateBuilder() {
  for (const size of dieSizes) {
    const count = draft.filter(d => d === size).length;
    get('qty'+size).textContent = count;
    get('less'+size).disabled = !count;
    get('more'+size).disabled = draft.length >= 12;
  }
  get('apply').disabled = draft.length < 2;
  get('formula').textContent = (notation(draft) || 'Choose dice') + ' · ' + draft.length + '/12';
}

for (const size of dieSizes) {
  const row = document.createElement('div');
  row.innerHTML = '<b>D'+size+'</b><button id="less'+size+'" aria-label="Remove D'+size+'">−</button>' +
    '<span id="qty'+size+'"></span><button id="more'+size+'" aria-label="Add D'+size+'">+</button>';
  get('sizes').append(row);
  get('more'+size).onclick = () => { draft.push(size); updateBuilder(); };
  get('less'+size).onclick = () => { draft.splice(draft.indexOf(size),1); updateBuilder(); };
}
get('mix').onclick = () => {
  draft = pool.slice();
  updateBuilder();
  builder.showModal();
};
get('empty').onclick = () => { draft = []; updateBuilder(); };
get('cancel').onclick = () => builder.close();
get('quick').querySelectorAll('button').forEach((button,i) => {
  button.onclick = () => { draft = [[6,6],[8,8,8],[4,6,6]][i]; updateBuilder(); };
});
get('apply').onclick = () => {
  pool = draft.slice().sort((a,b) => a-b);
  mode = 'mix';
  builder.close();
  showDice();
  statusText.textContent = notation(pool);
  rollButton.focus({preventScroll:true});
};

get('stats').onclick = () => {
  const {count,low,high,average,successes,failures} = session.stats();
  get('metrics').replaceChildren();
  for (const [label,value] of Object.entries({
    Rolls:count, Average:average?.toFixed(2), Highest:high, Lowest:low,
    'Natural 20':successes, 'Natural 1':failures
  })) {
    const metric = document.createElement('div');
    metric.textContent = label;
    const digit = document.createElement('b');
    digit.textContent = value ?? '—';
    metric.append(digit);
    get('metrics').append(metric);
  }
  get('log').textContent = historyEntries.length ? '' : 'Roll to begin';
  for (const entry of historyEntries) {
    const row = document.createElement('div');
    const mix = entry.mode === 'mix';
    const title = document.createElement('b');
    title.textContent = (mix ? notation(entry.sides) : 'D'+entry.sides+' · '+entry.mode) + ' → ' + entry.total;
    row.append(title, document.createElement('br'));
    if (mix) row.append(entry.faces.join(' + ') + ' = ' + entry.value + ' · ');
    else if (entry.faces.length > 1) row.append(entry.faces.join(' / ') + ' · ');
    row.append(entry.outcome || equation(entry) + ' = ' + entry.total);
    get('log').append(row);
  }
  report.showModal();
};
get('closeStats').onclick = () => report.close();

function describe(entry) {
  if (entry?.mode === 'mix') return entry.faces.join(' plus ') + '. ';
  if (!entry || entry.mode === 'normal') return '';
  return entry.mode + ', rolled ' + entry.faces.join(' and ') + ', kept ' + entry.value + '. ';
}

function paintDice(time = 1, variation = 0) {
  crystals.forEach((crystal, i) => {
    if (crystal.hidden) return;
    const progress = Math.min(1, time / (i ? 1 : .92));
    Crystal.paint(crystal.querySelector('canvas'), mode === 'mix' ? pool[i] : sides, skin.value,
      displayed?.faces[i] ?? '?', progress, i, variation);
  });
}

function showDice(entry, animate = false) {
  cancelAnimationFrame(frame);
  displayed = entry;
  const mixed = mode === 'mix';
  dieType.value = mixed ? 'Mix' : 'D' + sides;
  const dual = !mixed && mode !== 'normal';
  const amount = mixed ? pool.length : dual ? 2 : 1;
  while (crystals.length < amount) {
    const extra = crystals[1].cloneNode(true);
    crystals.push(extra);
    die.append(extra);
  }
  get('mix').setAttribute('aria-pressed', String(mixed));
  for (const option of modes) option.setAttribute('aria-pressed', String(option.dataset.mode === mode));
  die.classList.toggle('pool',mixed);
  const columns = amount <= 3 ? amount : amount <= 4 ? 2 : amount <= 9 ? 3 : 4;
  die.style.setProperty('--cols',columns);
  die.style.setProperty('--rows',Math.ceil(amount/columns));
  die.classList.toggle('dual', dual);
  rollButton.textContent = mixed ? 'Roll '+amount+' dice' : 'Roll ' + (dual ? '2' : '') + 'D' + sides;
  die.setAttribute('aria-label', rollButton.textContent + ' ' + mode);
  crystals.forEach((crystal, i) => {
    crystal.hidden = i >= amount;
    crystal.querySelector('.number').textContent = entry?.faces[i] ?? '?';
    crystal.classList.toggle('discarded', Boolean(entry && dual && i !== entry.kept));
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
  if (mixed) {
    result.textContent = entry ? equation(entry) + ' = ' + entry.total : notation(pool);
    return;
  }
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
const clatter = new Audio('audio/roll.mp3?v=050b');
clatter.preload = 'auto';
let soundAttempt = 0;
let noteTimer;

function audioNotice(message) {
  const note = get('audioNote');
  (mixer.open ? mixer : document.body).append(note);
  note.textContent = message;
  note.hidden = false;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => { note.hidden = true; }, 4500);
}

function render({ count = 0, recent = [] } = {}) {
  historyEntries = recent;
  showDice(recent[0], Boolean(count && !reducedMotion.matches));
  document.querySelector('#count').textContent = count + (count === 1 ? ' roll' : ' rolls');
  get('mean').textContent = 'Average ' + (session.stats().average?.toFixed(2) ?? '—');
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
      type.textContent = entry.mode === 'mix'
        ? new Set(entry.sides).size === 1 ? notation(entry.sides) : entry.faces.length + ' dice'
        : 'D' + entry.sides;
      item.append(type);
      const math = document.createElement('small');
      math.textContent = entry.outcome || equation(entry);
      if (entry.mode !== 'mix' && entry.faces.length === 2) {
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
  statusText.textContent = count ? 'Roll ' + count + ', ' + (mode === 'mix' ? notation(pool) : 'D' + sides) + ', ' + describe(latest) + result.textContent : 'Ready to roll';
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
mixer.addEventListener('close', () => document.body.append(get('audioNote')));
document.querySelector('#defaults').onclick = () => {
  levels.forEach(slider => slider.value = slider.defaultValue);
  updateLevels();
  saveLevels();
};
for (const slider of levels) {
  slider.oninput = updateLevels;
  slider.onchange = saveLevels;
}
async function playDice() {
  if (sound.getAttribute('aria-pressed') !== 'true') return;
  const attempt = ++soundAttempt;
  connectMixer(clatter);
  if (clatter.muted) {
    audioNotice('Raise Master Volume and Dice Sounds in Audio Settings.');
    return;
  }
  // A failed media request must never change the player's mute preference.
  for (let retry = 0; retry < 2; retry++) {
    try {
      if (retry || clatter.error) clatter.src = 'audio/roll.mp3?retry=' + Date.now();
      clatter.currentTime = 0;
      await clatter.play();
      if (attempt === soundAttempt) get('audioNote').hidden = true;
      return;
    } catch (error) {
      if (attempt !== soundAttempt) return;
      if (error.name === 'NotAllowedError') break;
    }
  }
  audioNotice('Dice audio unavailable. Tap the die to retry.');
}
diceSwitch.onclick = () => sound.click();
musicSwitch.onclick = () => music.click();
diceLevel.addEventListener('change', playDice);

function toggleSound() {
  const enabled = sound.getAttribute('aria-pressed') !== 'true';
  sound.setAttribute('aria-pressed', String(enabled));
  try { localStorage.setItem(soundKey, String(enabled)); } catch { /* Session only. */ }
  if (enabled) playDice();
  else {
    soundAttempt++;
    clatter.pause();
    get('audioNote').hidden = true;
  }
}

function playMusic() {
  const clip = soundtrack, button = music;
  connectMixer(clip);
  clip.play().catch(error => {
    // A pause can interrupt pending playback.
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
  if (enabled) playMusic();
  else soundtrack.pause();
  if (event.detail > 0) rollButton.focus({preventScroll: true});
});

function roll() {
  // Calculate once per action. Effects never change the result.
  render(session.roll(modifier, mode, mode === 'mix' ? pool : sides));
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
  if (!document.querySelector('dialog[open]') && event.code === 'Space' && event.target === document.body) {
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
