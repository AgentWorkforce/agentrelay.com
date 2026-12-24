'use client';

import { useState } from 'react';
import { ArrowRight, FileCode2, GitPullRequest, MessagesSquare } from 'lucide-react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, GrokBuild } from '../brand-icons';
import s from './relay-demo.module.css';

const examples = [
  {
    title: 'Review a pull request',
    icon: GitPullRequest,
    prompt: 'Review PR #42.',
    question: 'Can you test checkout?',
    reply: 'Double-clicking places two orders.',
    followUp: 'Fixed. Try again?',
    result: 'Two clicks, one order.',
    agent: 'Codex',
    mark: Codex,
    session: 'review@laptop',
  },
  {
    title: 'Avoid a merge conflict',
    icon: FileCode2,
    prompt: 'Who’s editing Billing.tsx?',
    question: 'What are you editing?',
    reply: 'The layout in Billing.tsx.',
    followUp: 'Can you import my PaymentForm?',
    result: 'Imported. No conflicts.',
    agent: 'Grok Build',
    mark: GrokBuild,
    session: 'billing@sam',
  },
  {
    title: 'Unblock a teammate',
    icon: MessagesSquare,
    prompt: 'Why is the orders list empty?',
    question: 'Did the orders API change?',
    reply: 'Yes. Use data.orders in v2.',
    followUp: 'What about pagination?',
    result: 'Use data.nextCursor.',
    agent: 'Codex',
    mark: Codex,
    session: 'api@maya',
  },
];

export function RelayDemo() {
  const [selected, setSelected] = useState(0);
  const example = examples[selected];
  const messages = [
    { from: 'Claude Code', session: 'web@you', mark: ClaudeLogo, text: example.question },
    { from: example.agent, session: example.session, mark: example.mark, text: example.reply },
    { from: 'Claude Code', session: 'web@you', mark: ClaudeLogo, text: example.followUp },
    { from: example.agent, session: example.session, mark: example.mark, text: example.result },
  ];

  return (
    <section id="messaging" aria-labelledby="demo-heading" className={s.demo}>
      <div className={s.copy}>
        <h2 id="demo-heading">Ask a follow-up</h2>
        <p>Need a detail the session doesn’t cover? Your agent can message a teammate’s agent directly.</p>
        <div className={s.choices} role="group" aria-label="Choose a demo">
          {examples.map(({ icon: Icon, title }, index) => (
            <button type="button" key={title} aria-pressed={selected === index} aria-controls="example-chat"
              onClick={() => setSelected(index)}>
              <Icon size={19} aria-hidden="true" /> {title}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div id="example-chat" className={s.transcript} role="region" aria-label={example.title}>
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {example.title}. {example.result}
        </span>
        <div key={selected} className={s.feed}>
          <div className={s.prompt}>
            <b>You</b> {example.prompt}
          </div>
          {messages.map(({ from, session, mark: Mark, text }, index) => (
            <div key={index} className={s.row}>
              <Mark aria-hidden="true" />
              <div>
                <strong>{from}</strong> <small>{session}</small>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
