import { citySequence, globeView, type Framing } from './globe-route';

// NASA Earth Observatory / Joshua Stevens, Suomi NPP VIIRS, Black Marble 2016.
// The global 3 km JPEG is served locally as a 6144px WebP.
// https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/
const nightMap = '/img/earth-at-night-2016.webp';

const vertex = /* glsl */ `#version 300 es
void main() {
  // One full-screen triangle. No mesh or per-frame geometry uploads.
  vec2 corner = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
  gl_Position = vec4(corner * 2. - 1., 0., 1.);
}
`;

const fragment = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D night;
uniform vec2 size;
uniform mat3 axes;
uniform float radius;
uniform float horizon;
out vec4 color;

void main() {
  vec2 offset = gl_FragCoord.xy - vec2(size.x * .5, size.y - horizon - radius);
  float height = (radius - length(offset)) / size.y;
  if (height < -.14) discard;

  // Reverse the same projection used by the city markers.
  vec2 xy = offset / radius;
  float z = sqrt(max(0., 1. - dot(xy, xy)));
  vec3 p = axes * vec3(xy, z);
  vec2 uv = vec2(.5 + atan(p.x, p.z) / 6.2831853, .5 - asin(clamp(p.y, -1., 1.)) / 3.141593);
  float light = texture(night, uv, -.65).r;

  // Retain warm city lights against the cooler unlit terrain.
  float land = smoothstep(.021, .095, light);
  float lights = max(0., light - .085);
  vec3 surface = mix(vec3(.012, .057, .12), vec3(.045, .105, .175), land);
  surface += vec3(1.49, 1.08, .66) * pow(lights, .78);
  surface += vec3(.06, .2, .38) * exp(-max(0.,height) * 12.);
  float rim = exp(-abs(height) * 45.);
  vec3 sky = vec3(.065,.30,.73) + rim * vec3(.32,.43,.32);
  vec3 earth = mix(sky, surface, smoothstep(-.002,.006,height));
  earth += vec3(.45,.72,.96) * exp(-abs(height) * 175.);
  color = vec4(earth, exp(min(0.,height) * 40.));
}
`;

/** The poster stays visible until the first successful draw, including on
 * devices that block WebGL or lose the graphics context. */
export function createGlobe(canvas: HTMLCanvasElement, network: HTMLDivElement, pins: SVGSVGElement) {
  const gl = canvas.getContext('webgl2', { antialias: false, depth: false, premultipliedAlpha: false });
  if (!gl) return;

  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) continue;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }

  gl.useProgram(program);
  const size = gl.getUniformLocation(program, 'size');
  const axes = gl.getUniformLocation(program, 'axes');
  const radius = gl.getUniformLocation(program, 'radius');
  const horizon = gl.getUniformLocation(program, 'horizon');
  const texture = gl.createTexture();
  const image = new Image();
  let framing: Framing;
  let step = 0;
  let travel = 0;
  let ready = false;

  const paint = () => {
    if (!ready || !framing?.span || !canvas.width || !canvas.height) return;
    const view = globeView(step, travel, framing);
    const scale = canvas.height / framing.height;
    gl.uniformMatrix3fv(axes, false, view.axes);
    gl.uniform1f(radius, view.radius * scale);
    gl.uniform1f(horizon, view.horizon * scale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!canvas.dataset.ready) {
      if (gl.getError() !== gl.NO_ERROR) return fallback();
      canvas.dataset.ready = 'true';
    }

    // Fade the outer labels before they reach the credit or the viewport edge.
    const fades = [Math.max(0, 1 - travel * 8), 1, Math.max(0, 1 - (1 - travel) * 8)];
    citySequence(step).forEach(({ point }, index) => {
      const pin = pins.children[index] as SVGGElement;
      const { x, y, depth } = view.project(point);
      pin.style.opacity = depth > 0 ? String(fades[index]) : '0';
      pin.setAttribute('transform', `translate(${x} ${y})`);
    });
    // Disconnect the callouts while the ground is moving beneath them.
    network.style.setProperty('--attached', String(Math.max(0, 1 - Math.min(travel, 1 - travel) * 48)));
  };

  const resize = new ResizeObserver(() => {
    const { width, height, top } = canvas.getBoundingClientRect();
    const { width: span, bottom } = network.getBoundingClientRect();
    framing = { width, height, span, baseline: bottom - top };
    const ratio = Math.min(devicePixelRatio, 1.5, 2560 / width);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
    paint();
  });
  const fallback = () => {
    ready = false;
    delete canvas.dataset.ready;
    network.style.removeProperty('--attached');
  };
  canvas.addEventListener('webglcontextlost', fallback);
  resize.observe(canvas);
  resize.observe(network);
  image.onload = () => {
    if (!texture || gl.isContextLost() || image.width > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    // Only luminance is needed. A single channel keeps the texture under 25 MiB with mipmaps.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    // Keep distant coastlines sharp when viewed almost edge-on.
    const filter = gl.getExtension('EXT_texture_filter_anisotropic');
    if (filter) {
      const limit = gl.getParameter(filter.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D, filter.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, limit));
    }
    ready = true;
    paint();
  };
  image.src = nightMap;

  return {
    draw(nextStep: number, nextTravel: number) {
      if (nextStep === step && nextTravel === travel) return;
      step = nextStep;
      travel = nextTravel;
      paint();
    },
    dispose() {
      image.onload = null;
      resize.disconnect();
      canvas.removeEventListener('webglcontextlost', fallback);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
      fallback();
    },
  };
}
