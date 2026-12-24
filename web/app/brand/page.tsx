import type { Metadata } from 'next';

import { SiteFooter } from '../../components/SiteFooter';
import { SiteNav } from '../../components/SiteNav';
import { SiteNavActions } from '../../components/SiteNavActions';
import { pageMetadata, shareImage } from '../../lib/og-meta';
import { absoluteUrl } from '../../lib/site';
import { BrandShowcase } from './BrandShowcase';

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Agent Relay Brand Kit',
    description: 'Download Agent Relay logos, wordmarks and brand colors.',
    url: absoluteUrl('/brand'),
    image: shareImage('brand'),
  }),
  keywords: [
    'Agent Relay brand',
    'Agent Relay logo',
    'Agent Relay brand kit',
    'Agent Relay press kit',
    'Agent Relay color palette',
    'Agent Relay design system',
  ],
};

export default function BrandPage() {
  return (
    <>
      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />
      <BrandShowcase />
      <SiteFooter />
    </>
  );
}
