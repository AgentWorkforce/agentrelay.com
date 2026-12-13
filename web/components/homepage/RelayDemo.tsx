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
    prompt: 'Ask Codex to review my checkout fix.',
    question: 'Can you review #42? I changed the checkout flow.',
    reply: 'Tests pass, but a double click still submits the order twice.',
    followUp: 'I disabled the button while the order is pending. Can you try again?',
    result: 'Retested with two clicks. Just one order this time.',
    outcome: 'Review complete',
    agent: 'Codex',
    mark: Codex,
    session: 'review@laptop',
  },
  {
    title: 'Avoid a merge conflict',
    icon: FileCode2,
    prompt: 'Check who else is editing the billing page.',
    question: 'I’m adding a payment form. Are you editing the billing page?',
    reply: 'I’m updating the layout in Billing.tsx. Which part do you need?',
    followUp: 'I’ll build the new form in PaymentForm.tsx. Can you import it into your layout?',
    result: 'Done. We can merge both changes without touching the same file.',
    outcome: 'Changes coordinated',
    agent: 'Cursor',
    mark: Cursor,
    session: 'billing@sam',
  },
  {
    title: 'Unblock a teammate',
    icon: MessagesSquare,
    prompt: 'Ask Maya’s API agent why the order list is blank.',
    question: 'The orders API returns 200, but the list is empty. Any changes?',
    reply: 'We changed the response in v2. The list is in data.orders now.',
    followUp: 'That fixed the list. Did the pagination field move too?',
    result: 'Yes, use data.nextCursor. I added both fields to the API docs.',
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
        <h2 id="demo-heading">Stop being the messenger.</h2>
        <p>Ask your agent once. It can find another agent, send a message, and get the answer right in your chat.</p>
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
          <span>Example conversation</span>
          <button onClick={() => setPlayback(value => value + 1)} type="button">
            <RotateCcw size={14} aria-hidden="true" /> Replay
          </button>
        </div>
      </div>
    </section>
  );
}
