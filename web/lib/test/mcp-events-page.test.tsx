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
  it('lists as Live only events shown waking a Work chat, and keeps catalogue events under Listed, not yet verified', () => {
    // Live = a wake of a Work chat has been shown. Listed = in the event catalogue, not yet verified.
    expect(liveEvents.map((event) => event.name)).toEqual(['relay.message']);
    const [live, listed] = html.split('Listed, not yet verified');
    expect(listed).toBeDefined();
    expect(html.match(/>Live</g)).toHaveLength(liveEvents.length);
    for (const event of liveEvents) expect(live).toContain(`<code>${event.name}</code>`);
    expect(catalogueEvents.map((event) => event.name)).toEqual([
      'github.pull_request',
      'slack.message.created',
      'github.issue',
      'github.branch',
      'notion.page.updated',
    ]);
    for (const event of catalogueEvents) {
      expect(live).not.toContain(`<code>${event.name}</code>`);
      expect(listed).toContain(`<code>${event.name}</code>`);
    }
    // App mentions are an optional filter on the Slack event; the channel is required. The filters move with the event.
    const slack = catalogueEvents.find((event) => event.name === 'slack.message.created')!;
    expect('filters' in slack && slack.filters).toBe('Channel (required), app mentions only (optional)');
    expect(listed).toContain('Channel (required), app mentions only (optional)');
    expect(listed).toContain('Repository (required), pull request number, kind of activity, action');
  });

  it('keeps demonstrated-wake wording for Relay messages only', () => {
    for (const event of liveEvents) expect(event.verified).toMatch(/^Shown waking/);
    const [live] = html.split('Listed, not yet verified');
    for (const event of liveEvents) expect(live).toContain(event.verified);
    expect(html.match(/Shown waking/g)).toHaveLength(liveEvents.length);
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
