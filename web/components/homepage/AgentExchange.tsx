'use client';

import { useState } from 'react';
import { ChevronDown, Mail, Pause, Play, SkipForward } from 'lucide-react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, Cursor, OpenCode } from '../brand-icons';
import { LogoIcon } from '../SiteNav';
import { citySequence } from './globe-route';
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
  const { canvas, network, pins, packet, step, sending, next, playing, setPlaying } = useExchange();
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

  return (
    <div className={s.scene} role="group" aria-label="Example exchange between two agents">
      <canvas className={s.globe} ref={canvas} aria-hidden="true" />
      <img src="/img/relay-earth.webp" fetchPriority="high" alt="" width="2172" height="724" />
      <svg className={s.pins} ref={pins} aria-hidden="true">
        {citySequence(step).map(({ name }) => (
          <g key={name}>
            <circle r="5" />
            <text y="28" textAnchor="middle">{name}</text>
          </g>
        ))}
      </svg>
      <div className={s.network} ref={network} onFocus={() => setPlaying(false)}>
        <div className={s.flight} aria-hidden="true">
          <svg className={s.route} viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
            <path d="M0 100 Q50 -100 100 100" />
          </svg>
          <span ref={packet} className={s.packet}><Mail size={13} strokeWidth={2.25} /></span>
        </div>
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
