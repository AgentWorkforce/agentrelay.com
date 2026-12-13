'use client';

import { useState } from 'react';
import { ChevronDown, Mail, Pause, Play, SkipForward } from 'lucide-react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, Cursor, OpenCode } from '../brand-icons';
import { LogoIcon } from '../SiteNav';
import { useExchange } from './use-exchange';
import s from './home-hero.module.css';

const agents = [
  { name: 'Claude Code', icon: ClaudeLogo },
  { name: 'Codex', icon: Codex },
  { name: 'Cursor', icon: Cursor },
  { name: 'OpenCode', icon: OpenCode },
];

const handoffs = [
  { team: 'Review', question: 'Can you review checkout?', reply: 'Approved. All 12 tests pass.' },
  { team: 'Backend', question: 'Is the new payments API live?', reply: <>Yes. Use <code>POST /v2/payments</code></> },
  { team: 'Frontend', question: 'Can you hook up the form?', reply: 'Done. Ready for testing.' },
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
        <Icon key={name} aria-hidden="true" /> <span key={index}>{name}</span>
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
  const { canvas, pulse, packet, step, sending, next, playing, setPlaying } = useExchange();
  const [custom, setCustom] = useState<{ sender: number; recipient: number }>();
  const sender = custom?.sender ?? step % agents.length;
  const recipient = custom?.recipient ?? (step + 1) % agents.length;
  const PlaybackIcon = playing ? Pause : Play;

  function choose(pair: { sender: number; recipient: number }) {
    setPlaying(false);
    setCustom(pair);
  }

  function advance() {
    setCustom(undefined);
    next();
  }

  const example = handoffs[recipient];
  const route = 'M0 180 C72 -43 648 -43 720 180';

  return (
    <div className={s.scene} role="group" aria-label="Example exchange between two agents">
      <canvas className={s.globe} ref={canvas} aria-hidden="true" />
      <img src="/img/relay-earth.webp" fetchPriority="high" alt="" width="2172" height="724" />
      <div className={s.network} onFocus={() => setPlaying(false)}>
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
          <path ref={pulse} className={s.pulse} d={route} pathLength="1" />
        </svg>
        <span ref={packet} className={s.packet} aria-hidden="true"><Mail size={13} strokeWidth={2.25} /></span>
        <span className={s.hub} aria-hidden="true"><LogoIcon /></span>
        <div className={s.question}>
          <div className={s.message}>
            <ToolPicker index={sender} onChange={value => choose({ sender: value, recipient })} team={handoffs[sender].team} label="Sending agent" />
            <p key={recipient}>{example.question}</p>
          </div>
        </div>
        <div className={s.answer}>
          <div className={s.message}>
            <ToolPicker index={recipient} onChange={value => choose({ sender, recipient: value })} team={example.team} label="Replying agent" />
            <div aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
              {sending ? <span className={s.typing} role="img" aria-label="Waiting for reply"><i /><i /><i /></span>
                : <p key={recipient}>{example.reply}</p>}
            </div>
          </div>
        </div>
      </div>
      <div className={s.playback}>
        <button type="button" aria-label={playing ? 'Pause exchanges' : 'Play exchanges'} onClick={() => {
          if (custom) advance();
          setPlaying(!playing);
        }}>
          <PlaybackIcon size={14} fill="currentColor" aria-hidden="true" />
        </button>
        <span aria-hidden="true" className={s.steps}>
          {agents.map(({ name }, index) => <i key={name} data-current={index === sender || undefined} />)}
        </span>
        <button type="button" aria-label="Next exchange" onClick={advance}>
          <SkipForward size={15} fill="currentColor" aria-hidden="true" />
        </button>
      </div>
      <a className={s.credit} href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/" target="_blank" rel="noopener noreferrer">
        Earth imagery by NASA
      </a>
    </div>
  );
}
