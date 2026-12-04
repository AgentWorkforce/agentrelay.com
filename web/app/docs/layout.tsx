import type { ReactNode } from 'react';

import { DocsLanguageProvider } from '../../components/docs/DocsLanguageContext';
import { DocsNav } from '../../components/docs/DocsNav';
import { DocsSearch } from '../../components/docs/DocsSearch';
import { DocsGitHubStarsBadgeServer } from '../../components/DocsGitHubStarsBadgeServer';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteNav } from '../../components/SiteNav';
import { NavDownloadButton } from '../../components/SiteNavActions';
import styles from '../../components/docs/docs.module.css';
import { getSearchIndex } from '../../lib/docs';
import { guidesSection, productBasePath, productSections, getProductSearchIndex } from '../../lib/product-docs';

// Docs are deployed as pre-rendered assets. The Cloudflare incremental cache
// configured for this site is intentionally read-only, so allowing Next's
// default hourly revalidation would eventually send a stale docs request down
// a regeneration path that cannot be persisted.
export const revalidate = false;

const productScopes = productSections.map((section) => ({
  id: section.id,
  label: section.label,
  basePath: productBasePath(section),
  index: getProductSearchIndex(section),
}));
const guideIndex = productScopes.find((scope) => scope.id === guidesSection.id)?.index ?? [];
const searchIndex = [
  ...getSearchIndex(),
  ...guideIndex.map((entry) => ({ ...entry, slug: `${guidesSection.id}/${entry.slug}` })),
];

export default function DocsLayout({ children }: { children: ReactNode }) {
  return (
    <DocsLanguageProvider>
      <div className={styles.docsPage}>
        <SiteNav
          center={<DocsSearch index={searchIndex} productScopes={productScopes} />}
          actions={
            <>
              <DocsGitHubStarsBadgeServer />
              <NavDownloadButton />
            </>
          }
          mobileMenuContent={
            <>
              <DocsNav variant="mobileMenu" />
              <NavDownloadButton />
            </>
          }
          hideMobileDocsLink
        />
        <div className={styles.docsBody}>
          <div className={styles.sidebarCol}>
            <DocsNav />
          </div>
          <main className={styles.content}>{children}</main>
        </div>
        <SiteFooter />
      </div>
    </DocsLanguageProvider>
  );
}
