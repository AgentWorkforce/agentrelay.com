import { useEffect, useRef, useState, useSyncExternalStore } from 'react';

import { arrival, exchangeDuration, exchangeFrame } from './exchange-frame';
import { firstLeg, nextLeg, type Leg } from './globe-route';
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
  const map = useRef<SVGSVGElement>(null);
  const globe = useRef<ReturnType<typeof createGlobe>>(undefined);
  const elapsed = useRef(0);
  const [leg, setLeg] = useState(firstLeg);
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
    let frame = 0;
    let previous = 0;
    let visible = false;
    let inTransit: boolean | undefined;

    function paint() {
      const flight = exchangeFrame(elapsed.current, leg.previous === undefined);
      const { waiting } = flight;
      if (!waiting && inTransit === false) return;
      globe.current?.draw(leg, flight);
      if (waiting !== inTransit) {
        inTransit = waiting;
        setSending(waiting);
      }
    }

    function tick(now: number) {
      if (previous && now - previous < 1000 / 60 - 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (previous) elapsed.current += Math.min(now - previous, 100);
      previous = now;
      if (elapsed.current >= exchangeDuration) {
        elapsed.current = 0;
        setSending(true);
        setLeg(nextLeg);
        return;
      }
      paint();
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      previous = 0;
      if (!playing) {
        globe.current?.draw(leg, exchangeFrame(elapsed.current, leg.previous === undefined));
        return;
      }
      if (!visible || document.hidden) return;
      globe.current ??= createGlobe(node, network.current!, map.current!);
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
  }, [playing, leg]);

  function next() {
    elapsed.current = playing ? 0 : arrival;
    setSending(playing);
    setLeg(nextLeg);
  }

  function choose({ sender, recipient }: Leg) {
    setOverride(false);
    elapsed.current = arrival;
    setSending(false);
    // Selecting the other participant reverses the exchange.
    setLeg(sender === recipient ? { sender: leg.recipient, recipient: leg.sender } : { sender, recipient });
  }

  return { canvas, network, map, leg, choose, sending: playing && sending, next, playing, setPlaying: setOverride };
}
