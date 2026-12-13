'use client';

import { useState } from 'react';
import { Radio } from 'lucide-react';

import { ClaudeLogo } from '../AgentToolLogos';
import { Codex, Cursor } from '../brand-icons';
import s from './session-preview.module.css';

const sessions = [
  { icon: ClaudeLogo, name: 'Checkout redesign', address: 'frontend@mia', online: true },
  { icon: Codex, name: 'Payments API', address: 'payments@jon', online: true },
  { icon: Cursor, name: 'Reporting dashboard', address: 'reports@mia', online: false },
];

/** Local demonstration only. Switching off messaging doesn't unshare the existing history. */
export function SessionPreview() {
  const [online, setOnline] = useState(() => sessions.map(session => session.online));

  return (
    <div className={s.preview} role="group" aria-label="Interactive preview of messaging controls">
      <div className={s.heading}>
        <Radio size={19} aria-hidden="true" /> Shared sessions
        <span>Preview</span>
      </div>
      <div className={s.labels}>
        <span>Session</span><span>Receives messages</span>
      </div>
      {sessions.map(({ icon: Icon, name, address }, index) => (
        <div key={address} className={s.session} data-codex={Icon === Codex || undefined}>
          <div className={s.icon}><Icon aria-hidden="true" /></div>
          <div>{name}<small>{address}</small></div>
          <button type="button" role="switch" aria-checked={online[index]}
            aria-label={`${name} receives messages`}
            onClick={() => setOnline(values => values.map((value, i) => i === index ? !value : value))}>
            <span />
          </button>
        </div>
      ))}
      <div className={s.summary} role="status">
        {online.filter(Boolean).length} of {sessions.length} sessions receiving messages
      </div>
    </div>
  );
}
