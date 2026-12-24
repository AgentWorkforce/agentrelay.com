import type { Metadata } from 'next';
import { pageMetadata } from '../../../lib/og-meta';

import { SiteFooter } from '../../../components/SiteFooter';
import { SiteNav } from '../../../components/SiteNav';
import { SiteNavActions } from '../../../components/SiteNavActions';
import { absoluteUrl } from '../../../lib/site';
import { UseCasesContent } from './UseCasesContent';

const title = 'Agent Use Cases — What proactive agents do for you';
const description =
  'Concrete proactive use cases: auto-review and merge PRs, prevent codebase entropy, turn requests into PRs, monitor releases, and ship daily digests — mapped to the agents that deliver them.';

export const metadata: Metadata = pageMetadata({
  title,
  description,
  url: absoluteUrl('/agents/use-cases'),
});

export default function UseCasesPage() {
  return (
    <>
      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />
      <UseCasesContent />
      <SiteFooter />
    </>
  );
}
