'use client';

import { useState } from 'react';
import { ChevronDown, FileText, Pause, Play, SkipForward } from 'lucide-react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, GrokBuild, OpenCode } from '../brand-icons';
import { citySequence } from './globe-route';
import { useExchange } from './use-exchange';
import s from './home-hero.module.css';

const agents = [
  { name: 'Claude Code', icon: ClaudeLogo },
  { name: 'Codex', icon: Codex },
  { name: 'Grok Build', icon: GrokBuild },
  { name: 'OpenCode', icon: OpenCode },
];

const handoffs = [
  { team: 'Mia', history: 'Shared test results', progress: 'Reviewed all 12 tests.' },
  { team: 'Jon', history: 'Shared checkout bug', progress: <>Traced to <code>POST /v2/payments</code></> },
  { team: 'Sam', history: 'Shared API fix', progress: 'Updated form. Ready for QA.' },
  { team: 'Ava', history: 'Shared mobile test plan', progress: 'Passed on iOS and Android.' },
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
  const { canvas, network, map, step, sending, next, playing, setPlaying } = useExchange();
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
    <div className={s.scene} role="group" aria-label="Example session handoff">
      <canvas className={s.globe} ref={canvas} aria-hidden="true" />
      <img src="/img/relay-earth.webp" fetchPriority="high" alt="" width="2172" height="724" />
      <svg className={s.map} ref={map} aria-hidden="true">
        <path className={s.leaders} data-leaders="" />
        <path data-previous="" className={s.route} />
        <path data-route="" className={s.route} />
        <path data-trail="" className={s.trail} />
        {citySequence(step).map(({ name }) => (
          <g className={s.pin} key={name} data-city={name}>
            <circle r="5" />
            <text y="28" textAnchor="middle">{name}</text>
          </g>
        ))}
        <g data-packet="" className={s.packet}>
          <circle r="12" />
          <FileText x="-7" y="-7" size={14} strokeWidth={2.25} />
        </g>
      </svg>
      <div className={s.network} ref={network} onFocus={() => setPlaying(false)}>
        <div className={s.question}>
          <div className={s.message}>
            <ToolPicker index={sender} onChange={value => choose({ sender: value, recipient })} team={handoffs[sender].team} label="Original session tool" />
            <p key={recipient}>{example.history}</p>
          </div>
        </div>
        <div className={s.answer}>
          <div className={s.message}>
            <ToolPicker index={recipient} onChange={value => choose({ sender, recipient: value })} team={example.team} label="Next session tool" />
            <div aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
              {sending ? <span className={s.typing} role="img" aria-label="Sharing session"><i /><i /><i /></span>
                : <p key={recipient}>{example.progress}</p>}
            </div>
          </div>
        </div>
      </div>
      <div className={s.playback}>
        <button type="button" aria-label={playing ? 'Pause handoffs' : 'Play handoffs'} onClick={() => {
          if (custom) advance();
          setPlaying(!playing);
        }}>
          <PlaybackIcon size={14} fill="currentColor" aria-hidden="true" />
        </button>
        <span aria-hidden="true" className={s.steps}>
          {agents.map(({ name }, index) => <i key={name} data-current={index === sender || undefined} />)}
        </span>
        <button type="button" aria-label="Next handoff" onClick={advance}>
          <SkipForward size={15} fill="currentColor" aria-hidden="true" />
        </button>
      </div>
      <a className={s.credit} href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/" target="_blank" rel="noopener noreferrer">
        Earth imagery by NASA
      </a>
    </div>
  );
}
