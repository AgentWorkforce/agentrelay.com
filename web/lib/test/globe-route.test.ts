import { describe, expect, it } from 'vitest';

import { arrival, exchangeDuration, exchangeFrame } from '../../components/homepage/exchange-frame';
import { citySequence, firstLeg, landmarks, nextLeg, projectedFlight, stops } from '../../components/homepage/globe-route';

describe('homepage globe', () => {
  it('keeps each agent in their home city through repeated handoffs', () => {
    expect(stops.map(({ owner, name }) => [owner, name])).toEqual([
      ['Will', 'Boston'], ['Ingrid', 'Oslo'], ['Khaliq', 'London'], ['Mary', 'Austin'],
    ]);
    expect(landmarks.map(city => city.name)).toEqual(['San Francisco', 'Beijing', 'Seattle']);
    let leg = firstLeg;
    for (let i = 0; i < stops.length * 3; i++) {
      const [from, to] = citySequence(leg);
      expect(from).toBe(stops[i % stops.length]);
      leg = nextLeg(leg);
      expect(citySequence(leg)[0]).toBe(to);
    }
  });

  it('turns during the flight and holds completely still once the reply appears', () => {
    for (const first of [true, false]) {
      const start = exchangeFrame(0, first);
      const mid = exchangeFrame(arrival / 2, first);
      expect(mid.pan).toBeGreaterThan(start.pan);
      expect(mid.pan).toBeLessThan(1);
      expect(mid.distance).toBeGreaterThan(0);
      expect(mid.distance).toBeLessThan(1);
      expect(mid.waiting).toBe(true);
      const finish = exchangeFrame(arrival, first);
      expect(finish).toEqual({ pan: 1, distance: 1, waiting: false });
      expect(exchangeFrame(exchangeDuration - 1, first)).toEqual(finish);
    }
  });

  for (const frame of [
    { width: 320, height: 320, span: 160, baseline: 230 },
    { width: 933, height: 320, span: 532, baseline: 224 },
    { width: 1920, height: 416, span: 880, baseline: 291 },
  ]) {
    it(`keeps a valid camera when a manual route doubles back at ${frame.width}px`, () => {
      const reversed = { sender: 1, recipient: 0 };
      const back = nextLeg(reversed);
      const landing = projectedFlight(reversed, 1, 1, frame);
      expect(projectedFlight(back, 0, 0, frame).previous).toBe(landing.route);
      for (const pan of [.1, .5, .9]) {
        const { view, packet } = projectedFlight(back, pan, pan, frame);
        expect(Math.hypot(...view.axes.slice(0, 3))).toBeCloseTo(1);
        expect(Math.hypot(...view.axes.slice(3, 6))).toBeCloseTo(1);
        expect(Number.isFinite(packet.x + packet.y)).toBe(true);
      }
    });

    it(`flies from pin to pin on a reprojected route at ${frame.width}px`, () => {
      const { width, span, baseline } = frame;
      let leg = firstLeg;
      for (let step = 0; step <= stops.length; step++) {
        const [sender, receiver] = citySequence(leg);
        const start = exchangeFrame(0, leg.previous === undefined);
        const launch = projectedFlight(leg, start.pan, start.distance, frame);
        const mid = projectedFlight(leg, .9, .5, frame);
        const landed = projectedFlight(leg, 1, 1, frame);
        const apex = projectedFlight(leg, 1, .5, frame);
        expect(apex.packet.y).toBeGreaterThan(apex.view.horizon + 15);
        expect(apex.packet.y).toBeLessThan(baseline - 20);

        if (step === 0) {
          for (const pin of launch.pins) {
            expect(pin.y + 28).toBeLessThan(frame.height * .87);
          }
        }
        expect(launch.packet.x).toBeCloseTo(launch.pins[0].x);
        expect(launch.packet.y).toBeCloseTo(launch.pins[0].y);
        expect(mid.packet.x).toBeGreaterThan(mid.pins[0].x);
        expect(mid.packet.x).toBeLessThan(mid.pins[1].x);
        expect(mid.packet.y).toBeLessThan(baseline);
        expect(mid.route).not.toBe(landed.route);
        expect(mid.route).toContain(mid.packet.x.toFixed(2) + ' ' + mid.packet.y.toFixed(2));
        expect(landed.packet.x).toBeCloseTo((width + span) / 2);
        expect(landed.packet.y).toBeCloseTo(baseline);
        expect(landed.view.project(sender.point).x).toBeCloseTo((width - span) / 2);
        expect(landed.view.project(receiver.point).x).toBeCloseTo(landed.packet.x);

        // The old route must stay in place across the step boundary,
        // then rotate away with the Earth when the next flight begins.
        leg = nextLeg(leg);
        const next = projectedFlight(leg, 0, 0, frame);
        expect(next.previous).toBe(landed.route);
        expect(next.packet.x).toBeCloseTo(landed.packet.x);
        expect(next.packet.y).toBeCloseTo(landed.packet.y);
        landed.view.axes.forEach((value, i) => expect(value).toBeCloseTo(next.view.axes[i], 8));
      }
    });
  }
});
