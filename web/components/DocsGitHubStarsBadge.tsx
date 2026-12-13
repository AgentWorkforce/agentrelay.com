'use client';

import { usePathname } from 'next/navigation';

import { getProductSectionForPath } from '../lib/product-docs-nav';
import { LiveGitHubStarsBadge } from './LiveGitHubStarsBadge';

export type DocsStarRepo = {
  id: string | null;
  repo: string;
  label: string;
};

export function DocsGitHubStarsBadge({ repos }: { repos: DocsStarRepo[] }) {
  const pathname = usePathname() ?? '/docs';
  const section = getProductSectionForPath(pathname);
  const entry =
    repos.find((r) => r.id === (section?.id ?? null)) ?? repos.find((r) => r.id === null) ?? repos[0];

  // Reset the displayed count when navigating between different repos.
  return entry ? <LiveGitHubStarsBadge key={entry.repo} repo={entry.repo} label={entry.label} /> : null;
}
