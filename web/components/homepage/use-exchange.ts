import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { createGlobe } from './globe-renderer';

function prefersMotion() {
  return matchMedia('(prefers-reduced-motion: no-preference)').matches;
}
function subscribeMotion(update: () => void) {
  const media = matchMedia('(prefers-reduced-motion: no-preference)');
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

// A full trip east. Spend the reading time over cities and cross the
// oceans during handoffs. The last stop is the first one, one turn later.
const stops = [
  [6, 49], [28, 41], [76, 28], [118, 32], [136, 36],
  [239, 36], [278, 41], [355, 52], [366, 49],
];
const duration = 6200;
const arrival = 1800;

function ease(t: number) {
  const x = Math.max(0, Math.min(t, 1));
  return x * x * (3 - 2 * x);
}

export function useExchange() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pulse = useRef<SVGPathElement>(null);
  const packet = useRef<HTMLSpanElement>(null);
  const globe = useRef<ReturnType<typeof createGlobe>>(undefined);
  const elapsed = useRef(0);
  const [step, setStep] = useState(0);
  const [sending, setSending] = useState(false);
  const auto = useSyncExternalStore(subscribeMotion, prefersMotion, () => false);
  const [override, setOverride] = useState<boolean>();
  const playing = override ?? auto;

  useEffect(() => () => {
    globe.current?.dispose();
    globe.current = undefined;
  }, []);

  useEffect(() => {
    const node = canvas.current!;
    const trail = pulse.current!;
    const message = packet.current!;
    const length = trail.getTotalLength();
    const stop = step % (stops.length - 1);
    const [lon, lat] = stops[stop];
    const [toLon, toLat] = stops[stop + 1];
    let frame = 0;
    let previous = 0;
    let visible = false;
    let inTransit = false;

    function paint() {
      const t = elapsed.current;
      // Slow drift while reading, then turn as the next agent takes over.
      const move = .12 * (t / duration) + .88 * ease((t - 3500) / (duration - 3500));
      globe.current?.draw(lon + (toLon - lon) * move, lat + (toLat - lat) * move);

      // Keep the envelope on the same curve even when the SVG is stretched on phones.
      const distance = t < 3200 ? t / arrival : 1 - (t - 3200) / 2100;
      const position = Math.max(0, Math.min(distance, 1));
      const point = trail.getPointAtLength(length * position);
      message.style.left = (point.x / 720 * 100) + '%';
      message.style.top = (point.y / 180 * 100) + '%';
      const opacity = String(Math.min(1, position * 6, (1 - position) * 6));
      message.style.opacity = opacity;
      trail.style.strokeDashoffset = String((t < 3200 ? .09 : 0) - position);
      trail.style.opacity = opacity;
      const waiting = t < arrival;
      if (waiting !== inTransit) {
        inTransit = waiting;
        setSending(waiting);
      }
    }

    function tick(now: number) {
      if (previous && now - previous < 1000 / 30 - 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (previous) elapsed.current += Math.min(now - previous, 100);
      previous = now;
      if (elapsed.current >= duration) {
        elapsed.current = 0;
        setSending(true);
        setStep(value => value + 1);
        return;
      }
      paint();
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!playing) {
        trail.style.opacity = message.style.opacity = '0';
        return;
      }
      if (!visible || document.hidden) return;
      globe.current ??= createGlobe(node);
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      cancelAnimationFrame(frame);
    };
  }, [playing, step]);

  function next() {
    elapsed.current = 0;
    setSending(playing);
    setStep(value => value + 1);
  }

  return { canvas, pulse, packet, step, sending: playing && sending, next, playing, setPlaying: setOverride };
}
