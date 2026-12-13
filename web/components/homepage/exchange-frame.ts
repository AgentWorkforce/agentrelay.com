const arrival = 1800;
const handoff = 4400;
export const exchangeDuration = 6700;

export function exchangeFrame(elapsed: number) {
  const waiting = elapsed < arrival;
  const returning = elapsed >= handoff;
  const fraction = returning
    ? (elapsed - handoff) / (exchangeDuration - handoff)
    : elapsed / arrival;
  const t = Math.max(0, Math.min(1, fraction));
  const progress = t * t * (3 - 2 * t);

  // The flight path is M0 100 Q50 -100 100 100. The reply carries the
  // receiving city directly below it into place for the next exchange.
  const x = returning ? 1 - progress : progress;
  return { x, y: (1 - 2 * x) ** 2, travel: returning ? progress : 0, waiting };
}
