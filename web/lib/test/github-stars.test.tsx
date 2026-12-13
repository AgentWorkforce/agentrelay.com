import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { GitHubStarsBadge } from '../../components/GitHubStars';
import { LiveGitHubStarsBadge } from '../../components/LiveGitHubStarsBadge';

afterEach(() => vi.unstubAllGlobals());

describe('GitHub star badge HTML', () => {
  it.each([[0, '0'], [987, '987'], [2345, '2.3k']] as const)('renders %i stars from GitHub', async (stars, count) => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ stargazers_count: stars })));
    const html = renderToStaticMarkup(await GitHubStarsBadge({ showRepo: true }));
    expect(html).toContain('>agentworkforce/relay</span>');
    expect(html).toContain(`>${count}</span>`);
    expect(html).toContain(`aria-label="View Agent Relay on GitHub (${count} stars)"`);
  });

  it.each([
    ['rate limit', async () => new Response(null, { status: 429 })],
    ['timeout', async () => { throw new Error('timed out'); }],
    ['invalid count', async () => Response.json({ stargazers_count: -1 })],
    ['missing count', async () => Response.json({})],
  ] as const)('renders the verified snapshot on a build-time %s', async (_, request) => {
    vi.stubGlobal('fetch', request);
    const html = renderToStaticMarkup(await GitHubStarsBadge());
    expect(html).toContain('href="https://github.com/agentworkforce/relay"');
    expect(html).toContain('>1.2k</span>');
    expect(html).toContain('aria-label="View Agent Relay on GitHub (1.2k stars)"');
  });

  it('never attributes the Relay snapshot to another repository', () => {
    const html = renderToStaticMarkup(<LiveGitHubStarsBadge repo="AgentWorkforce/flows" label="Flows" />);
    expect(html).toContain('aria-label="View Flows on GitHub"');
    expect(html).not.toContain('1.2k');
  });
});
