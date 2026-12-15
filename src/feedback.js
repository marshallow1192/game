// Opt in for this session only. All feedback starts from an explicit press.
export function bindFeedback(win, sound, haptic) {
  const Audio = win.AudioContext || win.webkitAudioContext;
  sound.disabled = !Audio;
  haptic.disabled = typeof win.navigator.vibrate !== 'function';
  sound.checked = haptic.checked = false;
  let context;

  function chime() {
    context ??= new Audio();
    if (context.state === 'suspended') context.resume().catch(() => {});
    const oscillator = context.createOscillator();
    const level = context.createGain();
    const start = context.currentTime;
    oscillator.frequency.setValueAtTime(530, start);
    oscillator.frequency.exponentialRampToValueAtTime(750, start + .075);
    level.gain.setValueAtTime(0, start);
    level.gain.linearRampToValueAtTime(.06, start + .009);
    level.gain.exponentialRampToValueAtTime(.0001, start + .19);
    oscillator.connect(level);
    level.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + .2);
  }

  return () => {
    if (sound.checked && !sound.disabled) {
      try { chime(); } catch { sound.checked = false; }
    }
    if (haptic.checked && !haptic.disabled) {
      try { win.navigator.vibrate(10); } catch { haptic.checked = false; }
    }
  };
}
