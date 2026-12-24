import type { ChatAgentSlug } from '../lib/chat-agents';
import { ClaudeLogo, OpenAILogo } from './AgentToolLogos';
import { Grok, MuseColor } from './brand-icons';

/** Duet has no published mark here: two overlapping rings in Claude's orange. */
function DuetMark() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false">
      <circle cx="9" cy="12" r="5.5" fill="none" stroke="#D97757" strokeWidth="2.2" />
      <circle cx="15" cy="12" r="5.5" fill="none" stroke="#D97757" strokeWidth="2.2" opacity="0.6" />
    </svg>
  );
}

export function CodingAgentsMark() {
  return <ClaudeLogo />;
}

export function ChatAgentMark({ agent }: { agent: ChatAgentSlug }) {
  if (agent === 'muse') return <MuseColor aria-hidden="true" />;
  if (agent === 'grok-bot') return <Grok aria-hidden="true" />;
  if (agent === 'dots') return <OpenAILogo size="1em" />;
  return <DuetMark />;
}
