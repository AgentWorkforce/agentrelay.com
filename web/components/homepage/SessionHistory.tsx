'use client';

import { useState } from 'react';
import { ArrowRight, FileSearch, FlaskConical, GitBranch } from 'lucide-react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, GrokBuild } from '../brand-icons';
import s from './relay-demo.module.css';

const stages = [
  {
    title: 'What went wrong?', icon: FileSearch, owner: 'Mia', tool: 'Claude Code', mark: ClaudeLogo,
    entries: [
      ['09:12', 'Reproduced the duplicate charge by double-clicking Pay on a slow connection.'],
      ['09:18', 'Disabling the button stops the second click. A network retry still creates a second order.'],
      ['09:23', 'Next step is to check how the payments API handles retries.'],
    ],
  },
  {
    title: 'What changed?', icon: GitBranch, owner: 'Jon', tool: 'Codex', mark: Codex,
    entries: [
      ['10:05', 'Mia’s retry case fails because the client creates a fresh payment ID on each attempt.'],
      ['10:21', 'Changed the client to reuse the same ID for every retry of an order.'],
      ['10:33', 'The retry test passes. We still need to test a dropped connection on mobile.'],
    ],
  },
  {
    title: 'What did QA verify?', icon: FlaskConical, owner: 'Sam', tool: 'Grok Build', mark: GrokBuild,
    entries: [
      ['11:04', 'Started with Jon’s retry test and disconnected the phone just after tapping Pay.'],
      ['11:13', 'Reconnected and retried. Both requests used the same ID. Only one charge appeared.'],
      ['11:26', 'Verified on iOS and Android. The fix is ready for review.'],
    ],
  },
];

export function SessionHistory() {
  const [selected, setSelected] = useState(0);
  const { owner, tool, mark: Mark, entries } = stages[selected];

  return (
    <section id="demo" aria-labelledby="history-title" className={s.demo}>
      <div className={s.copy}>
        <h2 id="history-title">Trace a fix across shared sessions</h2>
        <p>
          Shared sessions form your team’s internal agent trace lake. Search that history to see why a customer
          got charged twice and how three teammates fixed it.
        </p>
        <div className={s.choices} role="group" aria-label="Explore shared checkout sessions">
          {stages.map(({ title, icon: Icon }, index) => (
            <button type="button" key={title} aria-pressed={selected === index}
              aria-controls="session-history" onClick={() => setSelected(index)}>
              <Icon size={19} aria-hidden="true" /> {title}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>
      <div id="session-history" className={s.transcript} role="region" aria-label="Example session excerpts" aria-live="polite" aria-atomic="true">
        <div key={selected} className={s.feed}>
          <div className={s.prompt}><b>Checkout</b> Duplicate charges</div>
          {entries.map(([time, text]) => (
            <div key={time} className={s.row}>
              <Mark aria-hidden="true" />
              <div>
                <strong>{owner} · {tool}</strong> <small>{time}</small>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
