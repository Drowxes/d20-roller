const rollButton = document.querySelector('#roll');
const sound = document.querySelector('#sound');
const historyList = document.querySelector('ol');
const recent = [];
let count = 0;
let audio;

// Math.random() starts at zero and never reaches one.
function rollD20() {
  return Math.floor(Math.random() * 20) + 1;
}

function showHistory() {
  historyList.replaceChildren();
  for (let i = 0; i < 5; i++) {
    const item = document.createElement('li');
    if (recent[i]) item.textContent = recent[i];
    else item.setAttribute('aria-hidden', 'true');
    historyList.append(item);
  }
}

function chime() {
  const tone = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  tone.frequency.value = 660;
  volume.gain.setValueAtTime(0.09, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(now + 0.36);
}

sound.addEventListener('click', () => {
  const enabled = sound.getAttribute('aria-pressed') !== 'true';
  if (enabled) {
    audio ??= new AudioContext();
    audio.resume();
  }
  sound.setAttribute('aria-pressed', String(enabled));
});

function roll() {
  const value = rollD20();
  document.querySelector('#number').textContent = value;
  document.querySelector('output').textContent = 'Roll ' + (++count) + ' landed on ' + value;
  recent.unshift(value);
  recent.length = Math.min(5, recent.length);
  showHistory();

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const die = document.querySelector('#die');
    die.getAnimations().forEach(animation => animation.cancel());
    die.animate([
      { transform: 'scale(.82) rotate(-24deg)' },
      { transform: 'scale(1.05) rotate(5deg)' },
      { transform: 'none' }
    ], { duration: 320, easing: 'ease-out' });
  }
  if (sound.getAttribute('aria-pressed') === 'true') chime();
}

rollButton.addEventListener('click', roll);
document.addEventListener('keydown', event => {
  // Focused buttons already handle Space natively.
  if (event.code === 'Space' && event.target === document.body) {
    event.preventDefault();
    if (!event.repeat) roll();
  }
});
showHistory();
