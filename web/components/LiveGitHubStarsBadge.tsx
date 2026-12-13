'use client';

import { useEffect, useState } from 'react';

import { DEFAULT_REPO, formatStarCount, type StarCount } from '../lib/github-stars';
import { watchStarCount } from '../lib/live-github-stars';
import s from './github-stars.module.css';

// Verified on 2026-12-13. Only used when neither the build nor the browser has a count.
const RELAY_SNAPSHOT = formatStarCount(1187);

function GithubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

type Props = {
  repo: string;
  label: string;
  showRepo?: boolean;
  initial?: StarCount | null;
};

export function LiveGitHubStarsBadge({ repo, label, showRepo, initial }: Props) {
  const [count, setCount] = useState(initial?.count ?? (repo === DEFAULT_REPO ? RELAY_SNAPSHOT : null));

  useEffect(() => watchStarCount(repo, initial ?? null, setCount), [repo, initial]);

  return (
    <a
      href={`https://github.com/${repo}`}
      target="_blank"
      rel="noopener noreferrer"
      className={s.badge}
      aria-label={count ? `View ${label} on GitHub (${count} stars)` : `View ${label} on GitHub`}
    >
      <GithubIcon />
      {showRepo ? <span className={s.repo}>{repo}</span> : null}
      {count ? (
        <span className={s.meta}>
          <span className={s.divider} />
          <span className={s.count}>{count}</span>
        </span>
      ) : null}
    </a>
  );
}
