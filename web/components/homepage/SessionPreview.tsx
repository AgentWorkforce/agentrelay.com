'use client';

import { useState } from 'react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, GrokBuild } from '../brand-icons';
import s from './session-preview.module.css';

const sessions = [
  { icon: ClaudeLogo, name: 'Checkout redesign', detail: 'Form validation', sharing: true },
  { icon: Codex, name: 'Payments API', detail: 'Retry logic', sharing: true },
  { icon: GrokBuild, name: 'Reporting dashboard', detail: 'Revenue filters', sharing: false },
];

/** Local demonstration only. Switching off messaging doesn't unshare the existing history. */
export function SessionPreview() {
  const [states, setStates] = useState(() => sessions.map(({ sharing }) => ({ sharing, shared: sharing })));

  function toggle(index: number) {
    setStates(current => current.map((state, i) =>
      i === index ? { sharing: !state.sharing, shared: true } : state
    ));
  }

  return (
    <div role="group" aria-label="Example workspace sharing settings">
      <div className={s.labels}>
        <span>Session</span><span>Share session</span>
      </div>
      {sessions.map(({ icon: Icon, name, detail }, index) => (
        <div key={name} className={s.session} data-codex={Icon === Codex || undefined}>
          <div className={s.icon}><Icon aria-hidden="true" /></div>
          <div>{name}<small>{states[index].sharing ? detail : states[index].shared ? 'History still shared' : 'Local only'}</small></div>
          <button type="button" role="switch" aria-checked={states[index].sharing}
            aria-label={`Share ${name} with workspace`}
            onClick={() => toggle(index)}>
            <span />
          </button>
        </div>
      ))}
      <div className={s.summary} role="status">
        {states.filter(state => state.shared).length} of {sessions.length} session histories visible to teammates
      </div>
    </div>
  );
}
