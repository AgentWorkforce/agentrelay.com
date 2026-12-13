import type { Metadata } from 'next';
import Link from 'next/link';
import { PostArchive } from '../../components/blog/PostArchive';

import styles from '../../components/blog/blog.module.css';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteNav } from '../../components/SiteNav';
import { SiteNavActions } from '../../components/SiteNavActions';
import { getAllPosts } from '../../lib/blog';
import { getAuthorInitials, getBlogAuthor } from '../../lib/blog-authors';
import { defaultOgImage } from '../../lib/og-meta';
import { absoluteUrl, SITE_NAME, SITE_URL } from '../../lib/site';

export const metadata: Metadata = {
  title: { absolute: 'Agent Relay Blog — Multi-Agent Systems & AI Coordination' },
  description:
    'News, tutorials, and insights from the Agent Relay team — essays, playbooks, and product thinking on multi-agent systems, orchestration, and AI coordination.',
  alternates: {
    canonical: absoluteUrl('/blog'),
  },
  openGraph: {
    siteName: SITE_NAME,
    title: `${SITE_NAME} Blog`,
    description: 'Essays, playbooks, and product thinking on multi-agent systems and AI coordination.',
    url: absoluteUrl('/blog'),
    type: 'website',
    images: [defaultOgImage()],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} Blog`,
    description: 'Essays, playbooks, and product thinking on multi-agent systems and AI coordination.',
    images: [defaultOgImage().url],
  },
};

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
    description: 'Essays, playbooks, and product thinking on multi-agent systems and AI coordination.',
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
          <PostArchive searchText={posts.map(({ frontmatter: post }) =>
            [post.title, post.description, post.category, getBlogAuthor(post.author).name].join(' ')
          )}>
            {posts.map((post) => {
              const postAuthor = getBlogAuthor(post.frontmatter.author);

              return (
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
              );
            })}
          </PostArchive>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
