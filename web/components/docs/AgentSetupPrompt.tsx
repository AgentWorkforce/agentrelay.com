'use client';

import { useState } from 'react';
import { Bot, Check, Copy, Download } from 'lucide-react';

import { getAgentSetupPrompt, type AgentSetupGuide } from '../../lib/agent-setup-prompts';
import s from './docs.module.css';

export function AgentSetupPrompt({ guide }: { guide: AgentSetupGuide }) {
  const setup = getAgentSetupPrompt(guide);
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  if (!setup) return null;

  const prompt = setup.prompt;

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus('copied');
    } catch {
      setStatus('error');
    }
  }

  return (
    <aside className={s.agentSetup} aria-label="Agent-led setup">
      <div className={s.agentSetupHeader}>
        <span className={s.agentSetupIcon}><Bot aria-hidden="true" /></span>
        <div>
          <p className={s.agentSetupTitle}>{setup.title}</p>
          <p className={s.agentSetupDescription}>{setup.description}</p>
        </div>
      </div>
      <div className={s.agentSetupActions}>
        <button type="button" onClick={copyPrompt} className={s.agentSetupCopy}>
          {status === 'copied' ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {status === 'copied' ? 'Copied' : 'Copy prompt'}
        </button>
        <a className={s.agentSetupDownload} href={setup.downloadPath} download aria-label="Download setup prompt" title="Download prompt">
          <Download aria-hidden="true" />
        </a>
      </div>
      <p className={status === 'error' ? s.agentSetupError : s.agentSetupStatus} role="status">
        {status === 'error'
          ? 'Copy is unavailable. Open the preview below to copy it, or download the prompt.'
          : status === 'copied'
            ? 'Paste it into your computer-use agent to get started.'
            : ''}
      </p>
      <details className={s.agentSetupPreview}>
        <summary>Preview</summary>
        <pre tabIndex={0} role="region" aria-label="Setup prompt text">{setup.prompt}</pre>
      </details>
    </aside>
  );
}
