import type { Metadata } from 'next';
import { pageMetadata } from '../../../lib/og-meta';

import { SiteFooter } from '../../../components/SiteFooter';
import { SiteNav } from '../../../components/SiteNav';
import { SiteNavActions } from '../../../components/SiteNavActions';
import { absoluteUrl } from '../../../lib/site';
import { PluginsGallery } from './PluginsGallery';

const title = 'Flow plugins — Catalog and release status';
const description =
  'A curated catalog of schema-2 flow extensions with pinned artifacts, runtime provenance, trust tiers, and fail-closed activation gates.';

export const metadata: Metadata = pageMetadata({
  title,
  description,
  url: absoluteUrl('/flows/plugins'),
});

export default function FlowPluginsPage() {
  return (
    <>
      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />
      <PluginsGallery />
      <SiteFooter />
    </>
  );
}
