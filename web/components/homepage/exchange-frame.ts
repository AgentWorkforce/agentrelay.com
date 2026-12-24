export const arrival = 3400;
export const exchangeDuration = 6800;

function ease(t: number) {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
}

export function exchangeFrame(elapsed: number, step: number) {
  const t = elapsed / arrival;
  // Lead the envelope into the next region, then let it fly across the
  // terrain and land. Both stop completely for the reading interval.
  const pan = .76 * ease(t / .52) + .24 * ease(t);
  const first = step === 0;
  return {
    pan: first ? .82 + .18 * ease(t) : pan,
    distance: first ? ease(t) : ease(t * (.45 + .55 * t)),
    waiting: t < 1,
  };
}
