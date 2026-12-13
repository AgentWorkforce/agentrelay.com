'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, Cursor, OpenCode } from '../brand-icons';
import { LogoIcon } from '../SiteNav';
import s from './home-hero.module.css';

const agents = [
  { name: 'Claude Code', icon: ClaudeLogo },
  { name: 'Codex', icon: Codex },
  { name: 'Cursor', icon: Cursor },
  { name: 'OpenCode', icon: OpenCode },
];

const handoffs = [
  { team: 'Review', question: 'Can you check my fix in #42?', reply: 'Approved. All 12 tests pass.' },
  { team: 'Backend', question: 'Is the new payments API live?', reply: <>Yes. Use <code>POST /v2/payments</code></> },
  { team: 'Design', question: 'Which button style ships?', reply: <>Use <code>Button.Primary</code> in v3.</> },
  { team: 'QA', question: 'Did checkout pass on mobile?', reply: 'Yes, on iOS and Android.' },
];

function ToolPicker({ index, onChange, team, label }: {
  index: number;
  onChange: (value: number) => void;
  team: string;
  label: string;
}) {
  const { icon: Icon, name } = agents[index];
  return (
    <div className={s.agent}>
      <label>
        <Icon aria-hidden="true" /> {name}
        <ChevronDown size={14} aria-hidden="true" />
        <select aria-label={label} value={index} onChange={event => onChange(Number(event.target.value))}>
          {agents.map((agent, i) => <option key={agent.name} value={i}>{agent.name}</option>)}
        </select>
      </label>
      <span>{team}</span>
    </div>
  );
}

export function AgentExchange() {
  const [sender, setSender] = useState(0);
  const [recipient, setRecipient] = useState(1);
  const example = handoffs[recipient];
  const route = 'M0 180 Q360 -155 720 180';

  return (
    <div className={s.scene} role="group" aria-label="Example exchange between two agents. Choose either tool to try another pairing.">
      <img src="/img/relay-earth.webp" fetchPriority="high" alt="" width="2172" height="724" />
      <div className={s.network}>
        <svg className={s.route} viewBox="0 0 720 180" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <g className={s.branches}>
            <path d="M-355 204 Q-148 48 0 180 Q112 74 250 158 Q403 234 544 160 Q840 -20 1065 234" />
            <path d="M-217 238 Q22 25 250 158 Q488 -8 720 180 Q801 116 920 172" />
            <circle cx="250" cy="158" r="3" />
            <circle cx="544" cy="160" r="2.5" />
            <circle cx="920" cy="172" r="3" />
            <circle cx="-217" cy="238" r="3" />
          </g>
          <path d={route} />
          <path key={sender + '-' + recipient} className={s.pulse} d={route} pathLength="1" />
        </svg>
        <span className={s.hub} aria-hidden="true"><LogoIcon /></span>
        <div className={s.question}>
          <div className={s.message}>
            <ToolPicker index={sender} onChange={setSender} team="Frontend" label="Sending agent" />
            <p key={recipient}>{example.question}</p>
          </div>
        </div>
        <div className={s.answer}>
          <div className={s.message}>
            <ToolPicker index={recipient} onChange={setRecipient} team={example.team} label="Replying agent" />
            <div aria-live="polite" aria-atomic="true"><p key={recipient}>{example.reply}</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}
