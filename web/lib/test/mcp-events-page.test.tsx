import { readFileSync } from 'node:fs';
import path from 'node:path';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ usePathname: () => '/mcp-events' }));
vi.mock('../../components/SiteNavActions', () => ({ SiteNavActions: () => null }));

import McpEventsPage from '../../app/mcp-events/page';
import sitemap from '../../app/sitemap';
import { catalogueEvents, CONNECT_PROMPT, IDENTITY_PROMPT, liveEvents } from '../../components/mcp-events/content';
import { absoluteUrl } from '../site';
import { getWebsiteAnalyticsPage } from '../site-analytics';

const html = renderToStaticMarkup(<McpEventsPage />);

describe('/mcp-events', () => {
  it('marks only verified events as live and keeps catalogue-only events apart', () => {
    const [live, listed] = html.split('Listed, not yet verified');
    expect(listed).toBeDefined();
    expect(html.match(/>Live</g)).toHaveLength(liveEvents.length);
    for (const event of liveEvents) expect(live).toContain(`<code>${event.name}</code>`);
    for (const event of catalogueEvents) {
      expect(live).not.toContain(`<code>${event.name}</code>`);
      expect(listed).toContain(`<code>${event.name}</code>`);
    }
    // App mentions are a filter on the Slack event, not an event of their own.
    expect(live).toContain('only messages that mention the app');
  });

  it('uses the same setup messages as the published Work chat guide', () => {
    const guide = readFileSync(
      path.resolve(__dirname, '../../content/blog/using-chatgpt-threads-like-grok-bots.mdx'),
      'utf8',
    );
    for (const prompt of [IDENTITY_PROMPT, CONNECT_PROMPT]) {
      expect(guide).toContain(prompt);
      expect(html).toContain(prompt);
    }
  });

  it('is in the sitemap and has its own analytics group, apart from the shim page', () => {
    expect(sitemap().map((entry) => entry.url)).toContain(absoluteUrl('/mcp-events'));
    expect(getWebsiteAnalyticsPage('/mcp-events')?.pageGroup).toBe('mcp-events');
    expect(getWebsiteAnalyticsPage('/mcp-events-shim')?.pageGroup).toBe('mcp-events-shim');
  });
});
