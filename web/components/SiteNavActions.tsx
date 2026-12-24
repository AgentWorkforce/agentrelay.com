import Link from 'next/link';
import { Download } from 'lucide-react';

import s from './site-nav.module.css';
import landing from '../app/landing.module.css';
import { GitHubStarsBadge } from './GitHubStars';
import { DesktopDownloadCta } from './homepage/DesktopDownloadCta';

/** The nav's download button: "Download for macOS / Windows / Linux", or "Get started" on phones. */
export function NavDownloadButton() {
  return (
    <DesktopDownloadCta
      className={`${landing.ctaPrimary} ${landing.homeNavAction}`}
      placement="nav"
      iconSize={15}
      fallback="Get started"
    />
  );
}

export function SiteNavActions({ download = true }: { download?: boolean | 'platform' } = {}) {
  return (
    <>
      <GitHubStarsBadge />
      <a className={s.login} href="/login">Log in</a>
      {download === 'platform' ? (
        <DesktopDownloadCta
          className={s.download}
          placement="nav"
          iconSize={16}
          fallback="Download"
          fallbackHref="/download"
        />
      ) : download ? (
        <Link href="/download" className={s.download}>
          <Download size={16} aria-hidden="true" /> Download
        </Link>
      ) : (
        <Link href="/docs/quickstart" className={s.download}>Setup guide</Link>
      )}
    </>
  );
}
