export const moods = ['idle', 'happy', 'surprised', 'recovering'];

export function reactions() {
  let mood = 'idle', since = -Infinity;
  function reset() {
    mood = 'idle';
    since = -Infinity;
  }
  function set(next, now) {
    if (next !== mood) {
      since = now;
      mood = next;
    }
    return mood;
  }
  function touch(now) {
    if (mood === 'idle' || mood === 'recovering') set('happy', now);
  }
  function update(now, pointers) {
    const elapsed = now - since;
    if (mood !== 'idle' && elapsed < 135) return mood;
    if (pointers.size) {
      let distance = 0;
      for (const f of pointers.values()) {
        distance = Math.max(distance, Math.hypot(f.x - f.ax, f.y - f.ay));
      }
      const threshold = mood === 'surprised' ? 60 : 86;
      return set(distance > threshold ? 'surprised' : 'happy', now);
    }
    if (mood === 'idle' || (mood === 'recovering' && elapsed > 410)) return set('idle', now);
    return set('recovering', now);
  }
  return {reset, touch, update};
}
