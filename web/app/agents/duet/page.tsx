import type { Metadata } from 'next';

import { ChatAgentLanding } from '../../../components/agents/ChatAgentLanding';
import { chatAgentMetadata, getChatAgent } from '../../../lib/chat-agents';

const agent = getChatAgent('duet');

export const metadata: Metadata = chatAgentMetadata(agent);

export default function Page() {
  return <ChatAgentLanding agent={agent} />;
}
