import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { docsNav, getAllDocSlugs, getHumanDocSlugs } from '../docs-nav';
import { getProductDocSlugs, guidesSection } from '../product-docs-nav';

const contentDir = path.resolve(__dirname, '../../content/docs');

describe('docs sidebar', () => {
  const integrations = docsNav.find((group) => group.title === 'Integrations');

  it('groups the integration docs under Integrations', () => {
    expect(integrations?.items.map((item) => item.href ?? `/docs/${item.slug}`)).toEqual([
      '/docs/integrations',
      '/docs/claude-connector',
      '/docs/aside',
      '/docs/guides/devin',
      '/docs/replicas',
    ]);
  });

  it('builds every sidebar page and keeps cross-section links out of the docs slugs', () => {
    for (const slug of getHumanDocSlugs()) {
      expect(existsSync(path.join(contentDir, `${slug}.mdx`)), slug).toBe(true);
    }
    expect(getHumanDocSlugs()).toContain('integrations');
    expect(getAllDocSlugs()).not.toContain('devin');
    expect(getProductDocSlugs(guidesSection)).toContain('devin');
  });
});
