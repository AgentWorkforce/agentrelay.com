type Vec = [number, number, number];

function city(name: string, lat: number, lon: number) {
  const phi = lat * Math.PI / 180;
  const theta = lon * Math.PI / 180;
  const point: Vec = [Math.cos(phi) * Math.sin(theta), Math.sin(phi), Math.cos(phi) * Math.cos(theta)];
  return { name, point };
}

// Each recipient becomes the sender on the next leg, including at the date line.
export const cities = [
  city('London', 51.507, -0.128),
  city('Istanbul', 41.008, 28.978),
  city('Dubai', 25.204, 55.271),
  city('Mumbai', 19.076, 72.878),
  city('Bangkok', 13.756, 100.502),
  city('Taipei', 25.033, 121.565),
  city('Tokyo', 35.676, 139.65),
  city('Anchorage', 61.218, -149.9),
  city('Seattle', 47.606, -122.332),
  city('Dallas', 32.777, -96.797),
  city('New York', 40.713, -74.006),
  city('Reykjavík', 64.147, -21.943),
];

export function citySequence(step: number) {
  return [-1, 0, 1].map(offset => cities[(step + offset + cities.length) % cities.length]);
}

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const combine = (a: Vec, u: number, b: Vec, v: number): Vec => [
  u * a[0] + v * b[0], u * a[1] + v * b[1], u * a[2] + v * b[2],
];
function unit([x, y, z]: Vec): Vec {
  const length = Math.hypot(x, y, z);
  return [x / length, y / length, z / length];
}

export type Framing = { width: number; height: number; span: number; baseline: number };

// Fit A→B, then B→C, to the measured card spacing. B stays on the baseline
// throughout the turn. The same orthonormal axes project the pins and sample
// the NASA texture, so a pin cannot slide over the underlying geography.
export function globeView(step: number, pan: number, { width, height, span, baseline }: Framing) {
  const [a, b, c] = citySequence(step).map(city => city.point);
  const from = span / Math.hypot(...combine(b, 1, a, -1));
  const to = span / Math.hypot(...combine(c, 1, b, -1));
  const radius = from + (to - from) * pan;
  const horizon = height * .28;
  const incoming = unit(cross(a, b));
  const outgoing = unit(cross(b, c));
  const north = unit(combine(incoming, 1 - pan, outgoing, pan));
  const east = cross(north, b);

  // First carry B from right to left, then tilt the globe to place it
  // below the horizon. Neither angle depends on the animation clock.
  const sin = (.5 - pan) * span / radius;
  const cos = Math.sqrt(1 - sin * sin);
  const right = combine(east, cos, b, sin);
  const middle = combine(b, cos, east, -sin);
  const tilt = Math.max(-1, Math.min(1, (1 - (baseline - horizon) / radius) / cos));
  const up = combine(middle, tilt, north, Math.sqrt(1 - tilt * tilt));
  const front = cross(right, up);

  return {
    radius, horizon, axes: [...right, ...up, ...front],
    project(point: Vec, altitude = 0) {
      return {
        x: width / 2 + (radius + altitude) * dot(point, right),
        y: horizon + radius - (radius + altitude) * dot(point, up),
        depth: dot(point, front),
      };
    },
  };
}

// Spherical interpolation follows the short great-circle route, even
// from Tokyo across the date line. The flight rises above the surface
// along the local vertical and touches down at the exact city coordinates.
function flightArc(from: Vec, to: Vec, height: number) {
  const angle = Math.acos(dot(from, to));
  const scale = 1 / Math.sin(angle);
  return (t: number, view: ReturnType<typeof globeView>) => {
    const point = combine(
      from, Math.sin((1 - t) * angle) * scale,
      to, Math.sin(t * angle) * scale,
    );
    return view.project(point, height * Math.sin(t * Math.PI));
  };
}

export function projectedFlight(step: number, pan: number, distance: number, frame: Framing) {
  const view = globeView(step, pan, frame);
  const points = citySequence(step).map(city => city.point);
  const [a, b, c] = points;
  const lift = frame.height * .14;
  const flight = flightArc(b, c, lift);

  // Only draw the visible side of the globe. Each stroke and the envelope
  // sample the same lifted route with the current camera, in CSS pixels.
  function path(arc: ReturnType<typeof flightArc>, start = 0, end = 1, samples = 64) {
    let d = '';
    let pen = 'M';
    for (let i = 0; i <= samples; i++) {
      const { x, y, depth } = arc(start + (end - start) * i / samples, view);
      if (depth <= 0) {
        pen = 'M';
        continue;
      }
      d += pen + x.toFixed(2) + ' ' + y.toFixed(2);
      pen = 'L';
    }
    return d;
  }

  return {
    view,
    pins: points.map(point => view.project(point)),
    previous: step > 0 && pan < 1 ? path(flightArc(a, b, lift)) : '',
    route: path(flight),
    trail: path(flight, Math.max(0, distance - .14), distance, 12),
    packet: flight(distance, view),
  };
}
