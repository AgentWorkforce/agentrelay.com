'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCheck, FileCode2, GitPullRequest, MessagesSquare, RotateCcw } from 'lucide-react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, Cursor } from '../brand-icons';
import { LogoIcon } from '../SiteNav';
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
    outcome: 'Review complete',
    agent: 'Codex',
    mark: Codex,
    session: 'review@laptop',
  },
  {
    title: 'Avoid a merge conflict',
    icon: FileCode2,
    prompt: 'Who’s editing Billing.tsx?',
    question: 'Are you in Billing.tsx?',
    reply: 'Yes, I’m changing the layout.',
    followUp: 'I’ll use PaymentForm.tsx. Can you import it?',
    result: 'Imported. No overlap.',
    outcome: 'Changes coordinated',
    agent: 'Cursor',
    mark: Cursor,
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
    outcome: 'API change confirmed',
    agent: 'Codex',
    mark: Codex,
    session: 'api@maya',
  },
];

export function RelayDemo() {
  const [selected, setSelected] = useState(0);
  const [playback, setPlayback] = useState(0);
  const windowRef = useRef<HTMLDivElement>(null);
  const example = examples[selected];

  useEffect(() => {
    const preview = windowRef.current;
    if (!preview || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setPlayback(value => value + 1);
      observer.disconnect();
    }, { threshold: .45 });
    observer.observe(preview);
    return () => observer.disconnect();
  }, []);

  const messages = [
    { from: 'Claude Code', session: 'web@you', mark: ClaudeLogo, text: example.question },
    { from: example.agent, session: example.session, mark: example.mark, text: example.reply },
    { from: 'Claude Code', session: 'web@you', mark: ClaudeLogo, text: example.followUp },
    { from: example.agent, session: example.session, mark: example.mark, text: example.result },
  ];

  return (
    <section id="demo" aria-labelledby="demo-heading" className={s.demo}>
      <div className={s.copy}>
        <h2 id="demo-heading">How it works</h2>
        <p>Your agent asks a teammate’s agent and brings the answer back to you.</p>
        <div className={s.choices} role="group" aria-label="Choose a demo">
          {examples.map(({ icon: Icon, title }, index) => (
            <button type="button" key={title} aria-pressed={selected === index} aria-controls="example-chat"
              onClick={() => {
                setSelected(index);
                setPlayback(value => value + 1);
              }}>
              <Icon size={19} aria-hidden="true" /> {title}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div ref={windowRef} id="example-chat" className={s.window} role="region" aria-label={`Demo: ${example.title}`}>
        <div className={s.bar}>
          <LogoIcon /> Agent Relay
          <span>2 online</span>
        </div>
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {example.title}. {example.outcome}.
        </span>
        <div key={playback} className={s.feed} data-play={playback > 0 || undefined}>
          <div className={s.prompt}>
            <b>You</b> {example.prompt}
          </div>
          {messages.map(({ from, session, mark: Mark, text }, index) => (
            <div key={index} className={s.row}>
              <span className={s.avatar}><Mark aria-hidden="true" /></span>
              <div>
                <strong>{from}</strong> <small>{session}</small>
                <p>{text}</p>
              </div>
            </div>
          ))}
          <div className={s.done}><CheckCheck size={17} aria-hidden="true" /> {example.outcome}</div>
        </div>
        <div className={s.bottom}>
          <span>Example</span>
          <button onClick={() => setPlayback(value => value + 1)} type="button">
            <RotateCcw size={14} aria-hidden="true" /> Replay
          </button>
        </div>
      </div>
    </section>
  );
}
