import { cache } from 'react';

import { DEFAULT_REPO, fetchStarCount } from '../lib/github-stars';
import { LiveGitHubStarsBadge } from './LiveGitHubStarsBadge';

const getGitHubStars = cache(() =>
  fetchStarCount(DEFAULT_REPO, { headers: { 'User-Agent': 'agentrelay-web' }, next: { revalidate: 3600 } })
);

/** Seed the badge in the HTML and let the browser recover from a failed build-time lookup. */
export async function GitHubStarsBadge({ showRepo = false }: { showRepo?: boolean } = {}) {
  return (
    <LiveGitHubStarsBadge
      repo={DEFAULT_REPO}
      label="Agent Relay"
      initial={await getGitHubStars()}
      showRepo={showRepo}
    />
  );
}
