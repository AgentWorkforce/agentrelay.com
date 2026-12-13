import { DEFAULT_REPO } from '../lib/github-stars';
import { productSections } from '../lib/product-docs-nav';
import { DocsGitHubStarsBadge, type DocsStarRepo } from './DocsGitHubStarsBadge';

// Only the active repo is looked up in the browser, keeping docs pages static.
export function DocsGitHubStarsBadgeServer() {
  const repos: DocsStarRepo[] = [
    { id: null, repo: DEFAULT_REPO, label: 'Agent Relay' },
    ...productSections.map(({ id, repo, label }) => ({ id, repo, label })),
  ];

  return <DocsGitHubStarsBadge repos={repos} />;
}
