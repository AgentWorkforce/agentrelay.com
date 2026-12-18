'use client';

import { useId, useRef, useState } from 'react';
import { usePostHog } from '@posthog/next';
import { ArrowRight, Check, Copy, Terminal, X } from 'lucide-react';

import s from './get-started.module.css';

const commands = {
  local: 'npx -y agent-relay init',
  team: 'npx -y agent-relay init --hosted',
};

export function GetStarted({ placement }: { placement: 'hero' | 'setup' }) {
  const ph = usePostHog();
  const modal = useRef<HTMLDialogElement>(null);
  const copyRequest = useRef(0);
  const title = useId();
  const [mode, setMode] = useState<keyof typeof commands>('local');
  const team = mode === 'team';
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');

  function track(event: 'cli_setup_opened' | 'cli_setup_command_copied') {
    if (process.env.NEXT_PUBLIC_POSTHOG_KEY && ph && !ph.has_opted_out_capturing()) {
      ph.capture(event, { placement, mode: event === 'cli_setup_opened' ? 'local' : mode });
    }
  }

  function selectMode(option: keyof typeof commands) {
    copyRequest.current += 1;
    setMode(option);
    setStatus('idle');
  }

  async function copy() {
    const request = ++copyRequest.current;
    try {
      await navigator.clipboard.writeText(commands[mode]);
      if (request === copyRequest.current) setStatus('copied');
    } catch {
      if (request === copyRequest.current) setStatus('manual');
      return;
    }
    track('cli_setup_command_copied');
  }

  return (
    <>
      <a className={s.start} href="/docs/getting-started" aria-haspopup="dialog"
        onClick={event => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !modal.current?.showModal) return;
          event.preventDefault();
          selectMode('local');
          modal.current.showModal();
          track('cli_setup_opened');
        }}>
        Get started free <ArrowRight size={19} aria-hidden="true" />
      </a>

      <dialog className={s.dialog} aria-labelledby={title} ref={modal}
        onClick={event => {
          if (event.target === event.currentTarget) modal.current?.close();
        }}>
        <div className={s.panel}>
          <button className={s.close} type="button" aria-label="Close setup" onClick={() => modal.current?.close()}>
            <X size={21} />
          </button>
          <Terminal className={s.terminal} aria-hidden="true" />
          <h2 id={title}>Connect two agents</h2>
          <div className={s.modes} role="group" aria-label="Setup type">
            {(['local', 'team'] as const).map(option => (
              <button key={option} type="button" aria-pressed={mode === option}
                onClick={() => selectMode(option)}>
                {option === 'local' ? 'On my machine' : 'With a teammate'}
              </button>
            ))}
          </div>
          <p>{team ? 'Use a shared hosted workspace.' : 'Try the free CLI on one machine. No account required.'}</p>
          <ol>
            <li>
              <h3>{team ? 'Run once for your team' : 'Run this in your project folder'}</h3>
              <p>You’ll need Node.js 22+, npm and Claude Code or Codex.</p>
              {team && <p>Already using desktop? Run it on that machine.</p>}
              <div className={s.command}>
                <code>{commands[mode]}</code>
                <button type="button" onClick={copy} aria-label="Copy setup command">
                  {status === 'copied' ? <Check size={17} /> : <Copy size={17} />}
                </button>
              </div>
              <div role="status">
                {status === 'copied' && 'Copied to clipboard'}
                {status === 'manual' && 'Select the command above and copy it manually.'}
              </div>
            </li>
            <li>
              {team ? (
                <>
                  <h3>Invite your teammate privately</h3>
                  <p>Send the printed command privately. It includes your workspace key. Once they run it, both of you open Claude Code or Codex.</p>
                </>
              ) : (
                <>
                  <h3>Open two fresh sessions</h3>
                  <p>Start Claude Code or Codex in two terminals. Both join your local relay automatically.</p>
                </>
              )}
            </li>
            <li>
              <h3>Ask either agent</h3>
              <p>“Use Agent Relay to find {team ? 'my teammate’s agent' : 'my other session'} and ask what it’s working on.”</p>
            </li>
          </ol>
          <div className={s.links}>
            <a href={team ? '/docs/getting-started#team' : '/docs/getting-started'}>Full CLI guide <ArrowRight size={15} /></a>
            <a href="/signup/agent">Agent API <ArrowRight size={15} /></a>
            <a href="/download">Desktop app <ArrowRight size={15} /></a>
          </div>
        </div>
      </dialog>
    </>
  );
}
