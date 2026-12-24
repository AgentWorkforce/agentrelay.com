import type { Metadata } from 'next';
import { pageMetadata, shareImage } from '../../lib/og-meta';
import Link from 'next/link';
import { PostArchive } from '../../components/blog/PostArchive';

import styles from '../../components/blog/blog.module.css';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteNav } from '../../components/SiteNav';
import { SiteNavActions } from '../../components/SiteNavActions';
import { getAllPosts } from '../../lib/blog';
import { getAuthorInitials, getBlogAuthor } from '../../lib/blog-authors';
import { absoluteUrl, SITE_NAME, SITE_URL } from '../../lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Agent Relay Blog',
  description: 'Engineering notes, product updates, and guides to connecting your agents.',
  url: absoluteUrl('/blog'),
  image: shareImage('blog'),
});

function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);

  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${SITE_NAME} Blog`,
    url: absoluteUrl('/blog'),
    description: 'Engineering notes, product updates, and guides to connecting your agents.',
    isPartOf: SITE_URL,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: posts.map((post, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: post.frontmatter.title,
        url: absoluteUrl(`/blog/${post.slug}`),
      })),
    },
  };

  return (
    <div className={styles.blogPage}>
      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />

      <main className={styles.blogMain}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <section className={styles.blogHero}>
          <div className={styles.blogHeroInner}>
            <h1 className={styles.blogTitle}>Agent Relay blog</h1>
            <p className={styles.blogSubtitle}>Engineering notes, product updates, and guides to getting agents working together.</p>
          </div>
        </section>

        {posts.length > 0 && (
          <PostArchive entries={posts.map(post => {
            const { title, description, category, author } = post.frontmatter;
            const postAuthor = getBlogAuthor(author);

            return {
              searchText: [title, description, category, postAuthor.name].join(' ').toLowerCase(),
              node: (
                <article key={post.slug} className={styles.postListRow} role="listitem">
                  <Link href={`/blog/${encodeURIComponent(post.slug)}`} className={styles.postListRowLink}>
                    <div className={styles.postListTopline}>
                      <h3 className={styles.postListTitle}>{post.frontmatter.title}</h3>
                      <span className={styles.postListMeta}>
                        <span
                          className={`${styles.postListAvatar} ${postAuthor.image ? styles.authorAvatarPhoto : ''}`}
                          aria-hidden="true"
                        >
                          {postAuthor.image ? (
                            <img src={postAuthor.image} alt="" loading="lazy" />
                          ) : (
                            getAuthorInitials(postAuthor.name)
                          )}
                        </span>
                        <span className={styles.postListMetaText}>
                          <span className={styles.postListAuthor}>{postAuthor.name}</span>
                          <span className={styles.postListTime}>
                            <time className={styles.postListDate} dateTime={post.frontmatter.date}>
                              {formatDate(post.frontmatter.date)}
                            </time>
                            <span className={styles.postListDot} aria-hidden="true">
                              &middot;
                            </span>
                            <span className={styles.postListRead}>{post.readTime}</span>
                          </span>
                        </span>
                      </span>
                    </div>
                    <p className={styles.postListDescription}>{post.frontmatter.description}</p>
                  </Link>
                </article>
              ),
            };
          })} />
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
