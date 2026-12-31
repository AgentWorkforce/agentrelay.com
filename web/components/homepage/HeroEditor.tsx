'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { choices, presets, type HeroCopy } from './hero-choices';
import s from './hero-preview.module.css';

// The selector and ?hero= links are one-based.
const defaultIndex = 7 - 1;
const draftKey = 'relay.hero-drafts.v1';
type Drafts = Record<number, HeroCopy | undefined>;

function readDrafts(): Drafts {
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey) ?? '{}');
    return Object.fromEntries(presets.flatMap((_, index) => {
      const draft = saved[index];
      return typeof draft?.headline === 'string' && typeof draft?.subtext === 'string' ? [[index, draft]] : [];
    }));
  } catch {
    return {};
  }
}

export default function HeroEditor() {
  const [selection, setSelection] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [editing, setEditing] = useState(false);
  const [dockState, setDockState] = useState<'initial' | 'minimized' | 'restored'>('initial');
  const editButton = useRef<HTMLButtonElement>(null);
  const index = selection ?? defaultIndex;
  const copy = drafts[index] ?? presets[index];
  const lines = copy.headline.split('\n');
  const [first, ...rest] = lines;
  const longest = Math.max(...lines.map(line => line.length));

  useEffect(() => {
    const requested = Number(new URLSearchParams(location.search).get('hero')) - 1;
    setSelection(presets[requested] ? requested : defaultIndex);
    setDrafts(readDrafts());
  }, []);

  function select(next: number) {
    const value = (next + presets.length) % presets.length;
    setSelection(value);
    // Only the preset number belongs in a shareable URL. Draft text stays in this tab.
    const url = new URL(location.href);
    url.searchParams.set('hero', String(value + 1));
    url.hash = '';
    history.replaceState(history.state, '', url);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function update(draft?: HeroCopy) {
    const next = { ...drafts, [index]: draft };
    setDrafts(next);
    try {
      sessionStorage.setItem(draftKey, JSON.stringify(next));
    } catch {
      // Keep editing in memory when browser storage is unavailable.
    }
  }

  function done() {
    setEditing(false);
    editButton.current?.focus({ preventScroll: true });
  }

  const dock = (
    <aside className={s.dock + ' ph-no-capture'} aria-label="Hero preview"
      onKeyDown={event => { if (editing && event.key === 'Escape') done(); }}>
      {dockState === 'minimized' ? (
        <button type="button" autoFocus className={s.restore} onClick={() => setDockState('restored')}>Hero copy</button>
      ) : (
        <div className={s.panel}>
          {editing && (
            <div className={s.editor} id="hero-editor">
              <label>
                Headline
                <textarea autoFocus rows={2} value={copy.headline}
                  onChange={event => update({ ...copy, headline: event.target.value })} />
              </label>
              <label>
                Subtext
                <textarea rows={3} value={copy.subtext}
                  onChange={event => update({ ...copy, subtext: event.target.value })} />
              </label>
              <div className={s.note}>
                <span>Edits stay in this tab.</span>
                <button type="button" disabled={!drafts[index]} onClick={() => update()}>Reset</button>
              </div>
            </div>
          )}
          <div className={s.bar}>
            <button type="button" aria-label="Previous headline" onClick={() => select(index - 1)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
            </button>
            <div className={s.choice}>
              <span className={s.counter}>{index + 1}/{presets.length}</span>
              <span className={s.name}>{copy.headline.replaceAll('\n', ' ') || 'Untitled'}</span>
              <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" /></svg>
              <select aria-label="Hero copy" autoFocus={dockState === 'restored'} value={index} onChange={event => select(Number(event.target.value))}>
                {choices.map(group => (
                  <optgroup key={group.label} label={group.label}>
                    {group.options.map(option => {
                      const i = presets.indexOf(option);
                      return (
                        <option key={i} value={i}>
                          {i + 1}. {option.headline.replaceAll('\n', ' ')}{drafts[i] ? ' (edited)' : ''}
                        </option>
                      );
                    })}
                  </optgroup>
                ))}
              </select>
            </div>
            <button type="button" aria-label="Next headline" onClick={() => select(index + 1)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
            </button>
            <button type="button" ref={editButton} className={s.edit} aria-expanded={editing}
              aria-controls={editing ? 'hero-editor' : undefined} onClick={() => {
                if (editing) return done();
                window.scrollTo({ top: 0, behavior: 'instant' });
                setEditing(true);
              }}>{editing ? 'Done' : 'Edit'}</button>
            <button type="button" aria-label="Minimize hero preview" onClick={() => {
              setEditing(false);
              setDockState('minimized');
            }}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10" /></svg>
            </button>
          </div>
        </div>
      )}
    </aside>
  );

  return (
    <>
      <h1 id="home-title" className={s.title + ' ph-no-capture'}
        data-width={longest > 22 ? 'long' : longest > 18 ? 'wide' : undefined}>
        {first}{rest.length > 0 && <> <span>{rest.join('\n')}</span></>}
      </h1>
      {copy.subtext && <p className={s.subtitle + ' ph-no-capture'}>{copy.subtext}</p>}
      {selection !== null && createPortal(dock, document.body)}
    </>
  );
}
