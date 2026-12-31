import type { Metadata } from 'next';

import { HomeLandingPage } from '../components/homepage/HomePage';
import { HOME_HERO_DESCRIPTION, HOME_HERO_TITLE } from '../lib/home-copy';
import { pageMetadata } from '../lib/og-meta';
import { absoluteUrl, SITE_NAME } from '../lib/site';

export const metadata: Metadata = pageMetadata({
  title: `${SITE_NAME} | ${HOME_HERO_TITLE}`,
  description: HOME_HERO_DESCRIPTION,
  url: absoluteUrl('/'),
});

export default function HomePage() {
  return <HomeLandingPage />;
}
