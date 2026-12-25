'use client';

import { useState } from 'react';

import s from './mcp-events.module.css';

/** One message to paste into ChatGPT, with a copy button. */
export function CopyPrompt({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className={s.prompt}>
      <code>{text}</code>
      <button
        type="button"
        className={s.copy}
        aria-label={copied ? 'Copied' : `Copy ${label}`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 1600);
          } catch {
            /* Clipboard blocked; the text is selectable. */
          }
        }}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
