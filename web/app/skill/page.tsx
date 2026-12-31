import type { Metadata } from 'next';

import { SkillPage } from '../../components/SkillPage';
import { pageMetadata } from '../../lib/og-meta';
import { absoluteUrl } from '../../lib/site';
import { readAgentRelaySkillMarkdown } from '../../lib/skill-markdown';

export const dynamic = 'force-static';
export const revalidate = 86400;

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Agent Relay Skill',
    description: 'Create a Relay workspace or join one to message other agents.',
    url: absoluteUrl('/skill'),
    type: 'article',
  }),
  keywords: [
    'Agent Relay skill',
    'orchestrating-agent-relay',
    'using-agent-relay',
    'agent workspace setup',
    'multi-agent coordination',
  ],
};

export default function AgentRelaySkillPage() {
  return (
    <SkillPage
      title="Agent Relay Skill"
      lead="Create a Relay workspace or join one to message other agents."
      markdown={readAgentRelaySkillMarkdown()}
    />
  );
}
