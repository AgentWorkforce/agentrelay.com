'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { CHAT_AGENTS } from '../lib/chat-agents';
import { ChatAgentMark, CodingAgentsMark } from './ChatAgentMarks';
import s from './agents-menu.module.css';

export const AGENT_MENU_ITEMS = [
  {
    href: '/download',
    label: 'Coding agents',
    detail: 'Claude Code, Codex, Grok Build and more',
    mark: <CodingAgentsMark />,
  },
  ...CHAT_AGENTS.map((agent) => ({
    href: `/agents/${agent.slug}`,
    label: agent.name,
    detail: agent.menuDetail,
    mark: <ChatAgentMark agent={agent.slug} />,
  })),
];

/**
 * The nav's "Agents" dropdown: coding agents (the desktop download) first,
 * then a landing page for each chat agent that can join the relay.
 */
export function AgentsMenu() {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  // Hover opens the menu first, so the click that follows must not close it.
  const openedByHover = useRef(false);
  const panelId = useId();
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (rootRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={s.root}
      onMouseEnter={() => {
        if (!matchMedia('(hover: hover)').matches || open) return;
        openedByHover.current = true;
        setOpen(true);
      }}
      onMouseLeave={() => {
        if (!matchMedia('(hover: hover)').matches) return;
        openedByHover.current = false;
        if (!rootRef.current?.contains(document.activeElement)) setOpen(false);
      }}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        ref={triggerRef}
        className={s.trigger}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          const keepOpen = open && openedByHover.current;
          openedByHover.current = false;
          setOpen(keepOpen || !open);
        }}
      >
        Agents
        <svg className={s.chevron} viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3 4.5 6 7.5l3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      <div id={panelId} className={s.panel} data-open={open || undefined} hidden={!open}>
        <ul className={s.list}>
          {AGENT_MENU_ITEMS.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={s.item}
                aria-current={pathname === item.href ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                <span className={s.mark}>{item.mark}</span>
                <span className={s.text}>
                  <span className={s.label}>{item.label}</span>
                  <span className={s.detail}>{item.detail}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
