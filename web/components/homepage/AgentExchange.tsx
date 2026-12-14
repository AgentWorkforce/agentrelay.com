'use client';

import { useState } from 'react';
import { ChevronDown, Mail, Pause, Play, SkipForward } from 'lucide-react';

import { ClaudeLogo, CopilotLogo } from '../AgentToolLogos';
import { Codex } from '../brand-icons';
import { citySequence } from './globe-route';
import { useExchange } from './use-exchange';
import s from './home-hero.module.css';

const agents = [
  {
    owner: 'Will', tool: 'Claude Code', mark: <ClaudeLogo className={s.claude} />,
    question: 'Can you review checkout?', reply: 'Approved. All 12 tests pass.',
  },
  {
    owner: 'Ingrid', tool: 'Codex', mark: <Codex aria-hidden="true" />,
    question: 'Is the new payments API live?', reply: <>Yes. Use <code>POST /v2/payments</code></>,
  },
  {
    owner: 'Khaliq', tool: 'Antigravity', mark: <img src="/logos/antigravity.svg" alt="" />,
    question: 'Can you hook up the form?', reply: 'Done. Ready for testing.',
  },
  {
    owner: 'Mary', tool: 'Copilot', mark: <CopilotLogo />,
    question: 'Did checkout pass on mobile?', reply: 'Yes, on iOS and Android.',
  },
];

function AgentPicker({ index, onChange, label }: {
  index: number;
  onChange: (value: number) => void;
  label: string;
}) {
  const { owner, tool, mark } = agents[index];
  return (
    <div className={s.agent}>
      <label>
        <span key={owner} className={s.identity}>
          <span className={s.portrait} aria-hidden="true">
            <img src={`/authors/${owner.toLowerCase()}-128.webp`} width="36" height="36" alt="" />
            <span className={s.mark}>{mark}</span>
          </span>
          <span><span className={s.owner}>{owner}’s</span> {tool}</span>
        </span>
        <ChevronDown size={14} aria-hidden="true" />
        <select aria-label={label} value={index} onChange={event => onChange(Number(event.target.value))}>
          {agents.map((agent, i) => (
            <option key={agent.owner} value={i}>{agent.owner}’s {agent.tool}</option>
          ))}
        </select>
      </label>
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
    // Choosing the other participant reverses the exchange.
    setCustom(pair.sender === pair.recipient ? { sender: recipient, recipient: sender } : pair);
  }

  function advance() {
    setCustom(undefined);
    next();
  }

  const example = agents[recipient];

  return (
    <div className={s.scene} role="group" aria-label="Example exchange between two agents">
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
          <Mail x="-7" y="-7" size={14} strokeWidth={2.25} />
        </g>
      </svg>
      <div className={s.network} ref={network} onFocus={() => setPlaying(false)}>
        <div className={s.question}>
          <div className={s.message}>
            <AgentPicker index={sender} onChange={value => choose({ sender: value, recipient })} label="Sending agent" />
            <p key={recipient}>{example.question}</p>
          </div>
        </div>
        <div className={s.answer}>
          <div className={s.message}>
            <AgentPicker index={recipient} onChange={value => choose({ sender, recipient: value })} label="Replying agent" />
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
          {agents.map(({ owner }, index) => <i key={owner} data-current={index === sender || undefined} />)}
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
