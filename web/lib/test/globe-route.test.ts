import { describe, expect, it } from 'vitest';

import { exchangeDuration, exchangeFrame } from '../../components/homepage/exchange-frame';
import { cities, citySequence, globeView } from '../../components/homepage/globe-route';

describe('homepage globe', () => {
  it('holds still through the question and reading time, then moves only with the reply', () => {
    for (const ms of [0, 900, 1800, 3000, 4400]) {
      expect(exchangeFrame(ms).travel).toBe(0);
    }
    expect(exchangeFrame(1800)).toEqual(exchangeFrame(4400));
    for (let ms = 4500; ms < exchangeDuration; ms += 100) {
      const { x, travel } = exchangeFrame(ms);
      expect(travel).toBeGreaterThan(0);
      expect(x + travel).toBeCloseTo(1);
    }
    expect(exchangeFrame(exchangeDuration).travel).toBe(1);
  });

  for (const frame of [
    { width: 320, height: 302, span: 160, baseline: 217 },
    { width: 933, height: 292, span: 532, baseline: 204 },
    { width: 1920, height: 400, span: 880, baseline: 280 },
  ]) {
    it(`keeps the city under the message and lands without a jump at ${frame.width}px`, () => {
      const { width, span, baseline } = frame;
      for (let step = 0; step < cities.length; step++) {
        const [sender, receiver] = citySequence(step);
        const start = globeView(step, 0, frame).project(sender.point);
        expect(start.x).toBeCloseTo((width - span) / 2);
        expect(start.y).toBeCloseTo(baseline);
        expect(start.depth).toBeGreaterThan(0);

        for (const travel of [0, .25, .5, .75, 1]) {
          const pin = globeView(step, travel, frame).project(receiver.point);
          expect(pin.x).toBeCloseTo(width / 2 + (.5 - travel) * span);
          expect(pin.y).toBeCloseTo(baseline);
          expect(pin.depth).toBeGreaterThan(0);
        }
        const landed = globeView(step, 1, frame);
        const next = globeView(step + 1, 0, frame);
        expect(landed.radius).toBeCloseTo(next.radius);
        landed.axes.forEach((value, i) => expect(value).toBeCloseTo(next.axes[i], 8));
      }
    });
  }
});
