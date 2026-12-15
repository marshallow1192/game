export function bindSettings(changePet, reset, wake) {
  const settings = {soft: .7, bounce: .6, radius: .55, mesh: false};
  const el = id => document.getElementById(id);
  el('pet').onchange = e => changePet(e.target.value);
  el('reset').onclick = reset;
  el('mesh').onclick = e => {
    settings.mesh = !settings.mesh;
    e.target.setAttribute('aria-pressed', String(settings.mesh));
    e.target.textContent = settings.mesh ? 'メッシュを隠す' : 'メッシュ表示';
    wake();
  };
  for (const key of ['soft', 'bounce', 'radius']) {
    el(key).oninput = e => {
      settings[key] = Number(e.target.value) / 100;
      el(key + 'Out').value = e.target.value;
      wake();
    };
  }
  return settings;
}
