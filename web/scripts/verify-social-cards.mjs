// Run after next build. Inspect the HTML a crawler gets without executing JavaScript.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = fileURLToPath(new URL('..', import.meta.url));
const app = join(web, '.next/server/app');
const cards = new Map();
let pages = 0;
let failures = 0;

function readCard(url) {
  const { origin, pathname } = new URL(url);
  if (origin !== 'https://agentrelay.com') throw Error('unexpected card origin');
  if (!cards.has(pathname)) {
    const asset = join(web, 'public', pathname);
    const file = existsSync(asset) ? asset : join(app, pathname + '.body');
    if (!existsSync(file)) throw Error('missing ' + pathname);
    const bytes = readFileSync(file);
    if (bytes.length < 24) throw Error('empty image');
    const size = {};
    if (pathname.endsWith('.png')) {
      if (bytes.readUInt32BE(0) !== 0x89504e47) throw Error('invalid PNG');
      size.width = bytes.readUInt32BE(16);
      size.height = bytes.readUInt32BE(20);
    }
    cards.set(pathname, size);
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
