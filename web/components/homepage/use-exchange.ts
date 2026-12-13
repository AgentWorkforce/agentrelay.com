import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { exchangeFrame, exchangeDuration } from './exchange-frame';
import { createGlobe } from './globe-renderer';

function prefersMotion() {
  return matchMedia('(prefers-reduced-motion: no-preference)').matches;
}
function subscribeMotion(update: () => void) {
  const media = matchMedia('(prefers-reduced-motion: no-preference)');
  media.addEventListener('change', update);
  return () => media.removeEventListener('change', update);
}

export function useExchange() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const network = useRef<HTMLDivElement>(null);
  const pins = useRef<SVGSVGElement>(null);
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
    const message = packet.current!;
    let frame = 0;
    let previous = 0;
    let visible = false;
    let inTransit: boolean | undefined;
    let lastX: number | undefined;

    function paint() {
      const { x, y, travel, waiting } = exchangeFrame(elapsed.current);
      if (x === lastX && waiting === inTransit) return;
      lastX = x;
      globe.current?.draw(step, travel);
      message.style.left = x * 100 + '%';
      message.style.top = y * 100 + '%';
      message.style.opacity = String(Math.min(1, x * 12, (1 - x) * 12));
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
      if (elapsed.current >= exchangeDuration) {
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
        if (!elapsed.current) globe.current?.draw(step, 0);
        message.style.opacity = '0';
        return;
      }
      if (!visible || document.hidden) return;
      globe.current ??= createGlobe(node, network.current!, pins.current!);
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

  return { canvas, network, pins, packet, step, sending: playing && sending, next, playing, setPlaying: setOverride };
}
