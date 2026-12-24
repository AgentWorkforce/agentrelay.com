'use client';

import { useId, useState } from 'react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, GrokBuild } from '../brand-icons';
import s from './session-preview.module.css';

const sessions = [
  { shared: true, icon: ClaudeLogo, name: 'Checkout redesign', activity: '3 files edited · 12 tests passed' },
  { shared: true, icon: Codex, name: 'Payments API', activity: '2 files edited · 1 test failed' },
  { shared: false, icon: GrokBuild, name: 'Reporting dashboard', activity: '4 files edited · 8 tests passed' },
];

type Sharing = 'local' | 'sharing' | 'paused';

/** Local preview. Stopping uploads leaves the existing transcript in the workspace. */
export function SessionPreview() {
  const id = useId();
  const [states, setStates] = useState<Sharing[]>(() => sessions.map(session => session.shared ? 'sharing' : 'local'));
  const sharing = states.filter(state => state === 'sharing').length;

  function toggle(index: number) {
    setStates(current => current.map((state, i) => {
      if (i !== index) return state;
      return state === 'sharing' ? 'paused' : 'sharing';
    }));
  }

  return (
    <div role="group" aria-label="Session sharing preview">
      <div className={s.labels}>
        <span>Session</span><span>Share with workspace</span>
      </div>
      {sessions.map(({ icon: Icon, name, activity }, index) => {
        const state = states[index];
        const detailId = `${id}-detail-${index}`;
        return (
          <button
            key={name}
            type="button"
            className={s.session}
            role="switch"
            aria-checked={state === 'sharing'}
            aria-label={`Share ${name} history with workspace`}
            aria-describedby={detailId}
            onClick={() => toggle(index)}
          >
            <span className={s.icon}><Icon aria-hidden="true" /></span>
            <span>
              {name}
              <small id={detailId}>
                {state === 'local' && 'Only on this device'}
                {state === 'sharing' && activity}
                {state === 'paused' && 'Paused · History still shared'}
              </small>
            </span>
            <span className={s.toggle} />
          </button>
        );
      })}
      <div className={s.summary} role="status">
        {sharing} of {sessions.length} sessions syncing to your workspace
      </div>
    </div>
  );
}
