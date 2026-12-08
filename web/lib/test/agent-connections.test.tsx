import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import {
  connectionAgents, connectionFaqs, connectionMarkdown, connectionPath,
  connectionTitle, connectionWorkflow, getAgentConnections, resolveAgentConnection,
} from '../agent-connections';
import { getLlmsFullText, getLlmsText } from '../docs-markdown';
import sitemap from '../../app/sitemap';
import { absoluteUrl } from '../site';

vi.mock('../../components/SiteNav', () => ({ SiteNav: () => null }));
vi.mock('../../components/SiteFooter', () => ({ SiteFooter: () => null }));
vi.mock('next/navigation', () => ({
  notFound: () => { throw new Error('NOT_FOUND'); },
  permanentRedirect: (url: string) => { throw new Error(`REDIRECT:${url}`); },
}));

import Page, { generateMetadata } from '../../app/connect-agents/[pair]/page';
import { GET } from '../../app/connect-agents/markdown/[pair]/route';

const pairs = getAgentConnections();

describe('agent connection coverage', () => {
  it('covers every distinct pair once and resolves every direction and alias', () => {
    expect(pairs).toHaveLength(connectionAgents.length * (connectionAgents.length - 1) / 2);
    expect(new Set(pairs.map((p) => p.slug)).size).toBe(pairs.length);
    const aliases = connectionAgents.flatMap((a) => [a.slug, ...a.aliases]);
    expect(new Set(aliases).size).toBe(aliases.length);
    for (const a of connectionAgents) {
      for (const b of connectionAgents) {
        if (a === b) continue;
        for (const left of [a.slug, ...a.aliases]) {
          for (const right of [b.slug, ...b.aliases]) {
            const pair = resolveAgentConnection(`${left}-to-${right}`);
            expect(pair).toBeDefined();
            expect([pair?.from.slug, pair?.to.slug].sort()).toEqual([a.slug, b.slug].sort());
          }
        }
      }
    }
  });

  it('does not treat unsupported or ambiguous products as aliases', () => {
    for (const slug of ['muse-to-muse', 'muse-to-grok', 'microsoft-copilot-to-grok-bot', 'copilot-studio-to-muse', 'claude-code-to-unknown', '../muse-to-claude']) {
      expect(resolveAgentConnection(slug)).toBeUndefined();
    }
  });

  it('requires an individual setup source and a distinct example for every pair', () => {
    const workflows = pairs.map(connectionWorkflow);
    expect(new Set(workflows.map((w) => w.join(' '))).size).toBe(pairs.length);
    for (const agent of connectionAgents) {
      const source = agent.guide.replace(/^\/(blog|docs)\//, '$1/');
      expect(fs.existsSync(path.resolve('content', `${source}.mdx`))).toBe(true);
      expect(agent.steps.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('lists only canonical guides in the sitemap and includes them in both LLM surfaces', () => {
    const urls = sitemap().map((entry) => entry.url);
    const index = getLlmsText();
    const full = getLlmsFullText();
    for (const pair of pairs) {
      const url = absoluteUrl(connectionPath(pair));
      expect(urls.filter((item) => item === url)).toHaveLength(1);
      expect(index).toContain(url);
      expect(full).toContain(connectionMarkdown(pair));
      expect(urls).not.toContain(absoluteUrl(`/connect-agents/${pair.to.slug}-to-${pair.from.slug}`));
    }
  });
});

describe('rendered connection guides', () => {
  it('renders all guides with a canonical, both setup sources, and matching visible/schema FAQs', async () => {
    for (const pair of pairs) {
      const props = { params: Promise.resolve({ pair: pair.slug }) };
      const metadata = await generateMetadata(props);
      const html = renderToStaticMarkup(await Page(props));
      expect(metadata.alternates?.canonical).toBe(absoluteUrl(connectionPath(pair)));
      expect(html).toContain(`<h1>${connectionTitle(pair)}</h1>`);
      expect(html).toContain(`href="${pair.from.guide}"`);
      expect(html).toContain(`href="${pair.to.guide}"`);
      expect(html).toContain('pair-check-7');
      const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1];
      expect(json).toBeDefined();
      const schema = JSON.parse(json!);
      const faq = schema['@graph'].find((node: { '@type': string }) => node['@type'] === 'FAQPage');
      expect(faq.mainEntity.map((q: { name: string }) => q.name)).toEqual(connectionFaqs(pair).map((q) => q.question));
      for (const question of connectionFaqs(pair)) {
        expect(html).toContain(question.question);
      }
    }
  });

  it('redirects reverse/alias pages and rejects unknown pairs', async () => {
    await expect(Page({ params: Promise.resolve({ pair: 'grokbot-to-meta-muse' }) })).rejects.toThrow('REDIRECT:/connect-agents/muse-to-grok-bot');
    await expect(Page({ params: Promise.resolve({ pair: 'microsoft-copilot-to-muse' }) })).rejects.toThrow('NOT_FOUND');
    await expect(generateMetadata({ params: Promise.resolve({ pair: 'muse-to-unknown' }) })).rejects.toThrow('NOT_FOUND');
  });

  it('serves a readable canonical Markdown mirror, redirects aliases, and returns 404 for unknown pairs', async () => {
    const request = new Request('https://agentrelay.com/connect-agents/markdown/muse-to-grok-bot');
    const response = await GET(request, { params: Promise.resolve({ pair: 'muse-to-grok-bot' }) });
    expect(response.headers.get('Content-Type')).toContain('text/markdown');
    expect(response.headers.get('Link')).toContain('/connect-agents/muse-to-grok-bot');
    expect(await response.text()).toContain('# Connect Muse to Grok Bot');
    const redirect = await GET(request, { params: Promise.resolve({ pair: 'grok-bot-to-muse' }) });
    expect(redirect.status).toBe(308);
    expect(redirect.headers.get('Location')).toBe(absoluteUrl('/connect-agents/markdown/muse-to-grok-bot'));
    const missing = await GET(request, { params: Promise.resolve({ pair: 'muse-to-unknown' }) });
    expect(missing.status).toBe(404);
  });
});
