import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { slugify } from '../../components/docs/mdx-components';
import { docsNav, getAllDocSlugs, getHumanDocSlugs } from '../docs-nav';
import { getProductDocSlugs, guidesSection } from '../product-docs-nav';

const contentDir = path.resolve(__dirname, '../../content');

/** Content file behind an internal href, or null when the route has no file of its own. */
function contentFileFor(pathname: string): string | null {
  const routes: [RegExp, (slug: string) => string][] = [
    [/^\/blog\/([^/]+)$/, (slug) => `blog/${slug}.mdx`],
    [/^\/docs\/guides\/([^/]+)$/, (slug) => `docs/guides/${slug}.mdx`],
    [/^\/docs\/self-hosting\/([^/]+)$/, (slug) => `self-hosting/${slug}.md`],
    [/^\/docs\/([^/]+)$/, (slug) => `docs/${slug}.mdx`],
  ];
  for (const [pattern, file] of routes) {
    const match = pathname.match(pattern);
    if (match) return path.join(contentDir, file(match[1]));
  }
  return null;
}

function headingIds(file: string): string[] {
  return [...readFileSync(file, 'utf8').matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => slugify(m[1]));
}

describe('docs sidebar', () => {
  const integrations = docsNav.find((group) => group.title === 'Integrations');
  const items = integrations?.items ?? [];

  it('lists every integration from the overview page under Integrations', () => {
    expect(items[0]).toEqual({ title: 'All integrations', slug: 'integrations' });
    const overview = readFileSync(path.join(contentDir, 'docs/integrations.mdx'), 'utf8');
    const rows = overview.split('\n').filter((line) => line.startsWith('| ') && !/^\| (Integration|---)/.test(line));
    expect(items.length - 1).toBe(rows.length);
    expect(new Set(items.map((item) => item.slug)).size).toBe(items.length);
  });

  it('links every Integrations entry to existing content and headings', () => {
    for (const item of items) {
      const [pathname, hash] = (item.href ?? `/docs/${item.slug}`).split('#');
      const file = contentFileFor(pathname);
      expect(file && existsSync(file), `${item.title}: ${pathname}`).toBe(true);
      if (hash) expect(headingIds(file as string), `${item.title}: #${hash}`).toContain(hash);
    }
  });

  it('builds every sidebar page and keeps cross-section links out of the docs slugs', () => {
    for (const slug of getHumanDocSlugs()) {
      expect(existsSync(path.join(contentDir, `docs/${slug}.mdx`)), slug).toBe(true);
    }
    expect(getHumanDocSlugs()).toContain('integrations');
    expect(getAllDocSlugs()).not.toContain('devin');
    expect(getAllDocSlugs()).not.toContain('codex');
    expect(getProductDocSlugs(guidesSection)).toContain('devin');
  });
});
