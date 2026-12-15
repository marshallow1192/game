import {PETS, catArt} from './pets.js';

const key = 'mochineko-v1';
const defaults = {soft: .7, bounce: .6, radius: .55, pet: 'ginger', light: false, mesh: false};
const sliders = ['soft', 'bounce', 'radius'];

export function readSettings() {
  const settings = {...defaults};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Object.hasOwn(PETS, saved.pet)) settings.pet = saved.pet;
    for (const name of sliders) {
      const value = saved?.[name];
      if (Number.isFinite(value) && value >= 0 && value <= 1) settings[name] = value;
    }
    settings.light = saved?.light === true;
  } catch { /* Storage may be blocked or contain invalid JSON. */ }
  return settings;
}

export function bindSettings(changePet, reset, wake, resize) {
  const settings = readSettings();
  const el = id => document.getElementById(id);
  const save = () => {
    try { localStorage.setItem(key, JSON.stringify(settings)); } catch { /* session only */ }
  };
  for (const [id, pet] of Object.entries(PETS)) {
    const button = document.createElement('button');
    const img = new Image();
    img.alt = '';
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(catArt(pet, 'idle', true));
    button.append(img, pet.name);
    button.setAttribute('aria-pressed', String(id === settings.pet));
    button.onclick = () => {
      for (const other of el('pets').children) other.setAttribute('aria-pressed', String(other === button));
      settings.pet = id;
      changePet(id);
      save();
    };
    el('pets').append(button);
  }
  el('options').onclick = () => el('details').showModal();
  el('reset').onclick = reset;
  for (const name of ['mesh', 'light']) {
    const input = el(name);
    input.checked = settings[name];
    input.onchange = () => {
      settings[name] = input.checked;
      if (name === 'light') resize();
      wake();
      save();
    };
  }
  for (const name of sliders) {
    const input = el(name);
    input.value = Math.round(settings[name] * 100);
    function sync() {
      settings[name] = input.valueAsNumber / 100;
      input.style.setProperty('--fill', input.value + '%');
      el(name + 'Out').value = input.value;
    }
    sync();
    input.oninput = () => { sync(); wake(); };
    input.onchange = save;
  }
  return settings;
}
