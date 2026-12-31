import { describe, expect, it } from 'vitest';

import { arrival, exchangeDuration, exchangeFrame } from '../../components/homepage/exchange-frame';
import { cities, citySequence, projectedFlight } from '../../components/homepage/globe-route';

describe('homepage globe', () => {
  it('loops through the seven cities with each receiver sending the next message', () => {
    expect(cities.map(city => city.name)).toEqual([
      'San Francisco', 'Austin', 'Boston', 'London', 'Oslo', 'Beijing', 'Seattle',
    ]);
    for (let step = 0; step < cities.length; step++) {
      expect(citySequence(step)[2]).toBe(citySequence(step + 1)[1]);
    }
  });

  it('turns during the flight and holds completely still once the reply appears', () => {
    for (const step of [0, 1]) {
      const start = exchangeFrame(0, step);
      const mid = exchangeFrame(arrival / 2, step);
      expect(mid.pan).toBeGreaterThan(start.pan);
      expect(mid.pan).toBeLessThan(1);
      expect(mid.distance).toBeGreaterThan(0);
      expect(mid.distance).toBeLessThan(1);
      expect(mid.waiting).toBe(true);
      const finish = exchangeFrame(arrival, step);
      expect(finish).toEqual({ pan: 1, distance: 1, waiting: false });
      expect(exchangeFrame(exchangeDuration - 1, step)).toEqual(finish);
    }
  });

  for (const frame of [
    { width: 320, height: 320, span: 160, baseline: 230 },
    { width: 933, height: 320, span: 532, baseline: 224 },
    { width: 1920, height: 416, span: 880, baseline: 291 },
  ]) {
    it(`flies from pin to pin on a reprojected route at ${frame.width}px`, () => {
      const { width, span, baseline } = frame;
      for (let step = 0; step < cities.length; step++) {
        const [, sender, receiver] = citySequence(step);
        const start = exchangeFrame(0, step);
        const launch = projectedFlight(step, start.pan, start.distance, frame);
        const mid = projectedFlight(step, .9, .5, frame);
        const landed = projectedFlight(step, 1, 1, frame);
        const apex = projectedFlight(step, 1, .5, frame);
        expect(apex.packet.y).toBeGreaterThan(apex.view.horizon + 15);
        expect(apex.packet.y).toBeLessThan(baseline - 20);

        expect(launch.packet.x).toBeCloseTo(launch.pins[1].x);
        expect(launch.packet.y).toBeCloseTo(launch.pins[1].y);
        expect(mid.packet.x).toBeGreaterThan(mid.pins[1].x);
        expect(mid.packet.x).toBeLessThan(mid.pins[2].x);
        expect(mid.packet.y).toBeLessThan(baseline);
        expect(mid.route).not.toBe(landed.route);
        expect(mid.route).toContain(mid.packet.x.toFixed(2) + ' ' + mid.packet.y.toFixed(2));
        expect(landed.packet.x).toBeCloseTo((width + span) / 2);
        expect(landed.packet.y).toBeCloseTo(baseline);
        expect(landed.view.project(sender.point).x).toBeCloseTo((width - span) / 2);
        expect(landed.view.project(receiver.point).x).toBeCloseTo(landed.packet.x);

        // The old route must stay in place across the step boundary,
        // then rotate away with the Earth when the next flight begins.
        const next = projectedFlight(step + 1, 0, 0, frame);
        expect(next.previous).toBe(landed.route);
        expect(next.packet.x).toBeCloseTo(landed.packet.x);
        expect(next.packet.y).toBeCloseTo(landed.packet.y);
        landed.view.axes.forEach((value, i) => expect(value).toBeCloseTo(next.view.axes[i], 8));
      }
    });
  }
});
