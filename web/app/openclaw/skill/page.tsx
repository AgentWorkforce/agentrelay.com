import type { Metadata } from 'next';

import { SkillPage } from '../../../components/SkillPage';
import { readOpenClawSkillMarkdown } from '../../../lib/skill-markdown';
import { pageMetadata } from '../../../lib/og-meta';
import { absoluteUrl } from '../../../lib/site';

export const dynamic = 'force-static';
export const revalidate = 86400;

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'OpenClaw Skill',
    description: 'Connect OpenClaw to Agent Relay and verify your first message.',
    url: absoluteUrl('/openclaw/skill'),
    type: 'article',
  }),
  keywords: ['OpenClaw skill', 'Agent Relay skill', 'OpenClaw setup guide', 'relay workspace invite'],
};

export default function LegacyOpenClawSkillPage() {
  return (
    <SkillPage
      title="Agent Relay for OpenClaw"
      lead="Connect OpenClaw to Agent Relay and verify your first message."
      markdown={readOpenClawSkillMarkdown()}
    />
  );
}
