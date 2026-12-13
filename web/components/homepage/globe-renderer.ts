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
uniform vec2 center;
out vec4 color;

void main() {
  float radius = max(size.x * 1.32, size.y * 1.9);
  vec2 offset = gl_FragCoord.xy - vec2(size.x * .5, size.y * .72 - radius);
  float height = (radius - length(offset)) / size.y;
  if (height < -.14) discard;

  // Intersect the view ray with the front hemisphere, then incline Earth's
  // axis and rotate about it to recover the map longitude and latitude.
  vec2 xy = offset / radius;
  float z = sqrt(max(0., 1. - dot(xy, xy)));
  // Frame the destination just below the limb at any viewport ratio.
  float tilt = asin(1. - .27 * size.y / radius) - center.y;
  vec3 p = vec3(xy.x, xy.y*cos(tilt) - z*sin(tilt), xy.y*sin(tilt) + z*cos(tilt));
  vec2 uv = vec2(.5 + (atan(p.x, p.z) + center.x) / 6.2831853, .5 - asin(p.y) / 3.141593);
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
export function createGlobe(canvas: HTMLCanvasElement) {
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
  const center = gl.getUniformLocation(program, 'center');
  const texture = gl.createTexture();
  const image = new Image();
  let longitude = 0;
  let latitude = 0;
  let ready = false;

  const draw = (lon: number, lat: number) => {
    longitude = lon;
    latitude = lat;
    if (!ready || !canvas.width || !canvas.height) return;
    gl.uniform2f(center, lon * Math.PI / 180, lat * Math.PI / 180);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = new ResizeObserver(([entry]) => {
    const ratio = Math.min(devicePixelRatio, 1.5, 2560 / entry.contentRect.width);
    canvas.width = Math.round(entry.contentRect.width * ratio);
    canvas.height = Math.round(entry.contentRect.height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
    draw(longitude, latitude);
  });
  const fallback = () => {
    ready = false;
    delete canvas.dataset.ready;
  };
  canvas.addEventListener('webglcontextlost', fallback);
  resize.observe(canvas);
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
    draw(longitude, latitude);
    if (gl.getError() === gl.NO_ERROR) canvas.dataset.ready = 'true';
    else fallback();
  };
  image.src = nightMap;

  return {
    draw,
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
