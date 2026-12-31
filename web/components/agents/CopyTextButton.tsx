'use client';

import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import s from './chat-agent-landing.module.css';

/** Copies a fixed string and confirms for two seconds. */
export function CopyTextButton({ text, label, className }: { text: string; label: string; className?: string }) {
  const [copies, setCopies] = useState(0);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!copies) return;
    const timer = setTimeout(() => setCopies(0), 2000);
    return () => clearTimeout(timer);
  }, [copies]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setManual(false);
      setCopies(value => value + 1);
    } catch {
      setCopies(0);
      setManual(true);
    }
  }

  return (
    <>
      <button type="button" className={className} onClick={copy} aria-label={label === text && !copies ? 'Copy “' + text + '”' : undefined}>
        {copies ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
        <span aria-live="polite">{copies ? 'Copied' : label}</span>
      </button>
      {manual && (
        <label className={s.manualCopy}>
          <span role="status">Clipboard unavailable. Select and copy this text.</span>
          <textarea readOnly value={text} rows={3} onFocus={event => event.currentTarget.select()} />
        </label>
      )}
    </>
  );
}
