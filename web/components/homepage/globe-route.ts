type Vec = [number, number, number];

function city(name: string, lat: number, lon: number) {
  const phi = lat * Math.PI / 180;
  const theta = lon * Math.PI / 180;
  const point: Vec = [Math.cos(phi) * Math.sin(theta), Math.sin(phi), Math.cos(phi) * Math.cos(theta)];
  return { name, point };
}

// Each card and its pin come from the same stop, including manual selections.
export const stops = [
  { owner: 'Will', ...city('Boston', 42.36, -71.059) },
  { owner: 'Ingrid', ...city('Oslo', 59.914, 10.752) },
  { owner: 'Khaliq', ...city('London', 51.507, -0.128) },
  { owner: 'Mary', ...city('Austin', 30.267, -97.743) },
] as const;

export const landmarks = [
  city('San Francisco', 37.775, -122.419),
  city('Beijing', 39.904, 116.407),
  city('Seattle', 47.606, -122.332),
];

export type Leg = { previous?: number; sender: number; recipient: number };
export const firstLeg: Leg = { sender: 0, recipient: 1 };

export function nextLeg({ sender, recipient }: Leg): Leg {
  return { previous: sender, sender: recipient, recipient: (recipient + 1) % stops.length };
}

export function citySequence({ sender, recipient, previous }: Leg) {
  const pair = [stops[sender], stops[recipient]];
  if (previous !== undefined) pair.push(stops[previous]);
  return pair;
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

// Fit the old route and the new one to the measured card spacing. The same
// axes project the pins and sample the texture, so cities can't slide over it.
function globeView([source, target, previous]: Vec[], pan: number, { width, height, span, baseline }: Framing) {
  const to = span / Math.hypot(...combine(target, 1, source, -1));
  const from = previous ? span / Math.hypot(...combine(source, 1, previous, -1)) : to;
  // A short hop (Oslo to London) and an ocean crossing need very
  // different scales. Interpolate zoom proportionally in both directions.
  const radius = from * (to / from) ** pan;
  // Keep the arc clear of the rim on desktop and curved on small screens.
  const depth = Math.sqrt(radius ** 2 - (span / 2) ** 2);
  const minHorizon = baseline - radius + .48 * depth;
  const maxHorizon = baseline - radius + depth - .12 * height;
  const horizon = Math.max(minHorizon, Math.min(height * .28, maxHorizon));
  const outgoing = unit(cross(source, target));
  const incoming = previous ? unit(cross(previous, source)) : outgoing;
  // Turn around the shared city. This also handles a 180° return trip
  // after the visitor reverses a pair in the dropdown.
  const sideways = cross(source, incoming);
  const turn = Math.atan2(dot(sideways, outgoing), dot(incoming, outgoing)) * pan;
  const north = combine(incoming, Math.cos(turn), sideways, Math.sin(turn));
  const east = cross(north, source);

  // First carry the sender from right to left, then tilt the globe to place it
  // below the horizon. Neither angle depends on the animation clock.
  const sin = (.5 - pan) * span / radius;
  const cos = Math.sqrt(1 - sin * sin);
  const right = combine(east, cos, source, sin);
  const middle = combine(source, cos, east, -sin);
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

// The envelope follows the shorter great-circle arc between the two pins.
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

export function projectedFlight(leg: Leg, pan: number, distance: number, frame: Framing) {
  const points = citySequence(leg).map(city => city.point);
  const view = globeView(points, pan, frame);
  const [source, target, previous] = points;
  const flight = flightArc(source, target, frame);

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
    previous: previous && pan < 1 ? path(flightArc(previous, source, frame)) : '',
    route: path(flight),
    trail: path(flight, Math.max(0, distance - .14), distance, 12),
    packet: flight(distance, view),
  };
}
