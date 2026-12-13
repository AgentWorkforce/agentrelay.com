import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { GitHubStarsBadge } from '../../components/GitHubStars';
import { LiveGitHubStarsBadge } from '../../components/LiveGitHubStarsBadge';
import { DEFAULT_REPO } from '../github-stars';
import { watchStarCount } from '../live-github-stars';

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

describe('browser badge refresh', () => {
  const key = 'agentrelay:github-stars:agentworkforce/relay';
  const seed = { count: '3.5k', expiresAt: Date.now() + 3600000 };

  beforeEach(() => {
    const data = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => data.set(key, value),
    });
    vi.stubGlobal('window', Object.assign(new EventTarget(), { setTimeout, clearTimeout }));
  });

  it('retains the server count through navigation before a rate-limited request settles', async () => {
    let respond!: (response: Response) => void;
    const request = new Promise<Response>(resolve => { respond = resolve; });
    vi.stubGlobal('fetch', vi.fn(() => request));
    const homepage = vi.fn();
    const docs = vi.fn();

    const leaveHomepage = watchStarCount(DEFAULT_REPO, seed, homepage);
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual(seed);
    leaveHomepage();
    const leaveDocs = watchStarCount(DEFAULT_REPO, null, docs);
    try {
      expect(docs).toHaveBeenCalledWith('3.5k');
      respond(new Response(null, { status: 429 }));
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(docs).toHaveBeenLastCalledWith('3.5k');
      expect(JSON.parse(localStorage.getItem(key)!)).toEqual(seed);
    } finally {
      leaveDocs();
    }
  });

  it('delivers one shared request to two badges even after the first saves its seed', async () => {
    const request = vi.fn(async () => Response.json({ stargazers_count: 4234 }));
    vi.stubGlobal('fetch', request);
    const first = vi.fn();
    const second = vi.fn();
    const stopFirst = watchStarCount(DEFAULT_REPO, seed, first);
    const stopSecond = watchStarCount(DEFAULT_REPO, seed, second);
    try {
      await vi.waitFor(() => expect(first).toHaveBeenLastCalledWith('4.2k'));
      expect(second).toHaveBeenLastCalledWith('4.2k');
      expect(request).toHaveBeenCalledTimes(1);
    } finally {
      stopFirst();
      stopSecond();
    }
  });
});
