'use client';

import { useState, type ReactNode } from 'react';
import { Rss, Search } from 'lucide-react';

import styles from './blog.module.css';

type ArchiveEntry = { searchText: string; node: ReactNode };

export function PostArchive({ entries }: { entries: ArchiveEntry[] }) {
  const [query, setQuery] = useState('');
  const terms = query.trim().toLowerCase().split(/\s+/);
  const visible = entries
    .filter(({ searchText }) => terms.every(term => searchText.includes(term)))
    .map(({ node }) => node);

  return (
    <section className={`${styles.blogSection} ${styles.archiveSection}`} aria-labelledby="all-posts-heading">
      <div className={styles.sectionHeader}>
        <div className={styles.sectionTitleRow}>
          <h2 id="all-posts-heading" className={styles.sectionTitle}>All posts</h2>
          <a href="/feed.xml" className={styles.rssIconLink} aria-label="RSS feed">
            <Rss aria-hidden="true" />
          </a>
        </div>
        <label className={styles.search}>
          <Search size={17} aria-hidden="true" />
          <input type="search" aria-label="Search posts" placeholder="Search posts" value={query}
            onChange={event => setQuery(event.target.value)} />
        </label>
      </div>
      <span className="sr-only" aria-live="polite">{visible.length} posts</span>
      {visible.length > 0 ? (
        <div className={styles.postList} role="list">{visible}</div>
      ) : (
        <p className={styles.empty}>
          No posts match your search. <button type="button" onClick={() => setQuery('')}>Show all posts</button>
        </p>
      )}
    </section>
  );
}
