type Vec = [number, number, number];

function city(name: string, lat: number, lon: number) {
  const phi = lat * Math.PI / 180;
  const theta = lon * Math.PI / 180;
  const point: Vec = [Math.cos(phi) * Math.sin(theta), Math.sin(phi), Math.cos(phi) * Math.cos(theta)];
  return { name, point };
}

// Each recipient becomes the sender on the next leg, including at the date line.
export const cities = [
  city('San Francisco', 37.775, -122.419),
  city('Austin', 30.267, -97.743),
  city('Boston', 42.36, -71.059),
  city('London', 51.507, -0.128),
  city('Oslo', 59.914, 10.752),
  city('Beijing', 39.904, 116.407),
  city('Seattle', 47.606, -122.332),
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
  // A short hop (London to Oslo) and an ocean crossing need very
  // different scales. Interpolate zoom proportionally in both directions.
  const radius = from * (to / from) ** pan;
  // Keep the Pacific arc clear of the bright rim on wide screens, and
  // keep enough tilt for it to read as an arc on a narrow phone.
  const depth = Math.sqrt(radius ** 2 - (span / 2) ** 2);
  const minHorizon = baseline - radius + .48 * depth;
  const maxHorizon = baseline - radius + depth - .12 * height;
  const horizon = Math.max(minHorizon, Math.min(height * .28, maxHorizon));
  const incoming = unit(cross(a, b));
  const outgoing = unit(cross(b, c));
  const north = interpolateArc(incoming, outgoing)(pan);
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

// Spherical interpolation takes the short route across the date line
// and keeps the camera turn even at changes of heading, e.g. Beijing.
function interpolateArc(from: Vec, to: Vec) {
  const angle = Math.acos(Math.max(-1, Math.min(1, dot(from, to))));
  if (angle < 1e-6) return () => from;
  const scale = 1 / Math.sin(angle);
  return (t: number) => combine(
    from, Math.sin((1 - t) * angle) * scale,
    to, Math.sin(t * angle) * scale,
  );
}

function flightArc(from: Vec, to: Vec, { height, span }: Framing) {
  const interpolate = interpolateArc(from, to);
  // An ocean crossing already has substantial curvature. Allow less
  // extra altitude there to keep the envelope clear of the cards.
  const halfAngle = Math.acos(dot(from, to)) / 2;
  const rise = span / 2 * Math.tan(halfAngle / 2);
  const lift = Math.max(height * .035, Math.min(height * .14, height * .29 - rise));
  return (t: number, view: ReturnType<typeof globeView>) =>
    view.project(interpolate(t), lift * Math.sin(t * Math.PI));
}

export function projectedFlight(step: number, pan: number, distance: number, frame: Framing) {
  const view = globeView(step, pan, frame);
  const points = citySequence(step).map(city => city.point);
  const [a, b, c] = points;
  const flight = flightArc(b, c, frame);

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
    previous: step > 0 && pan < 1 ? path(flightArc(a, b, frame)) : '',
    route: path(flight),
    trail: path(flight, Math.max(0, distance - .14), distance, 12),
    packet: flight(distance, view),
  };
}
