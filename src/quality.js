// Only lower the backing resolution after sustained slow frames. Keep CSS
// size, hit coordinates and physics unchanged, and restore detail at rest.
export function quality() {
  let limit = 1.75, count = 0, slow = 0;
  function reset() {
    limit = 1.75;
    count = slow = 0;
  }
  function sample(milliseconds, moving, light) {
    if (!moving || light) {
      count = slow = 0;
      return light ? 1 : 1.75;
    }
    if (milliseconds > 0 && milliseconds < 150 && limit > 1) {
      if (milliseconds > 23) slow++;
      if (++count === 12) {
        if (slow >= 7) limit = limit > 1.25 ? 1.25 : 1;
        count = slow = 0;
      }
    }
    return limit;
  }
  return {reset, sample};
}
