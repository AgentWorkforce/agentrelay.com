// Run after next build. Inspect the HTML a crawler gets without executing JavaScript.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';

const web = fileURLToPath(new URL('..', import.meta.url));
const app = join(web, '.next/server/app');
const cards = new Map();
let pages = 0;
let failures = 0;

function pngSize(bytes) {
  const signature = Buffer.from('89504e470d0a1a0a', 'hex');
  if (!bytes.subarray(0, 8).equals(signature)) throw Error('invalid PNG signature');

  const data = [];
  let size;
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString('latin1', offset + 4, offset + 8);
    const end = offset + 12 + length; // length, type, payload and CRC
    if (end > bytes.length) throw Error('truncated PNG chunk');
    if (type === 'IHDR') {
      if (offset !== 8 || length !== 13) throw Error('invalid PNG header');
      size = { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
    } else if (!size) {
      throw Error('missing PNG header');
    } else if (type === 'IDAT') {
      data.push(bytes.subarray(offset + 8, end - 4));
    } else if (type === 'IEND') {
      if (length || end !== bytes.length || !size.width || !size.height) throw Error('invalid PNG');
      if (!data.length || !inflateSync(Buffer.concat(data), { maxOutputLength: 64 * 1024 * 1024 }).length) {
        throw Error('missing PNG image data');
      }
      return size;
    }
    offset = end;
  }
  throw Error('incomplete PNG');
}

function readCard(url) {
  const { origin, pathname } = new URL(url);
  if (origin !== 'https://agentrelay.com') throw Error('unexpected card origin');
  if (!cards.has(pathname)) {
    const asset = join(web, 'public', pathname);
    const file = existsSync(asset) ? asset : join(app, pathname + '.body');
    if (!existsSync(file)) throw Error('missing ' + pathname);
    const bytes = readFileSync(file);
    if (bytes.length < 24) throw Error('empty image');
    cards.set(pathname, pathname.endsWith('.png') ? pngSize(bytes) : {});
  }
  return cards.get(pathname);
}

for (const file of readdirSync(app, { recursive: true })) {
  if (!file.endsWith('.html')) continue;
  const head = readFileSync(join(app, file), 'utf8').split('</head>')[0];
  const canonical = head.match(/rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical || /name="robots" content="[^"]*noindex/.test(head)) continue;
  pages++;
  const tags = {};
  const errors = [];
  for (const [, key, value] of head.matchAll(/<meta (?:property|name)="((?:og|twitter):[^"]+)" content="([^"]*)"/g)) {
    if (key in tags) errors.push('duplicate ' + key);
    tags[key] = value;
  }
  if (tags['og:url'] !== canonical) errors.push('canonical mismatch');
  if (!tags['og:type'] || !tags['og:site_name']) errors.push('missing type or site name');
  if (tags['twitter:card'] !== 'summary_large_image') errors.push('wrong card type');
  for (const field of ['title', 'description', 'image', 'image:alt']) {
    const value = tags['og:' + field];
    if (!value?.trim() || value !== tags['twitter:' + field]) errors.push('missing or inconsistent ' + field);
  }
  try {
    const size = readCard(tags['og:image']);
    for (const [axis, value] of Object.entries(size)) {
      const declared = tags['og:image:' + axis];
      if (declared && Number(declared) !== value) errors.push('incorrect image ' + axis);
    }
  } catch (error) {
    errors.push(error.message);
  }
  if (errors.length) {
    failures++;
    console.error(file, errors.join(', '));
  }
}
console.log('Checked %d canonical pages and %d distinct images. %d failures.', pages, cards.size, failures);
if (!pages || failures) process.exitCode = 1;
