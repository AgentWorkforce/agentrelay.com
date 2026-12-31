'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Copy, Download, Search } from 'lucide-react';

import { HOME_HERO_TITLE } from '../../../lib/home-copy';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { Input } from '../../../components/ui/input';
import s from '../brand.module.css';

const palette = [
  ['cta-bg', 'Primary action'], ['logo-primary', 'Logo'], ['logo-secondary', 'Logo facet'], ['primary', 'Links'],
  ['bg', 'Background'], ['surface', 'Surface'], ['surface-strong', 'Raised surface'], ['fg', 'Text'],
];

const details = [
  ['cta-hover', 'Hover'], ['cta-active', 'Pressed'], ['cta-line', 'Button edge'], ['cta-fg', 'Button text'],
  ['primary-hover', 'Link hover'], ['fg-muted', 'Secondary text'], ['fg-faint', 'Captions'], ['focus-ring', 'Focus'],
  ['nav-logo-mark', 'Navigation mark'], ['secondary-surface', 'Secondary button'], ['section-bg', 'Section'], ['code-bg', 'Code'],
];

const tokens = [...palette, ...details];

export function ThemeShowcase() {
  const [colors, setColors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState('');
  const [manual, setManual] = useState('');

  // Read the resolved site tokens so the swatches and snippet stay in sync with brand.css.
  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    setColors(Object.fromEntries(tokens.map(([key]) => {
      const value = style.getPropertyValue('--' + key).trim();
      return [key, value.startsWith('#') ? value.toUpperCase() : value];
    })));
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(''), 1800);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setManual('');
      setCopied(key);
    } catch {
      setCopied('');
      setManual(key);
    }
  }

  function swatches(items: string[][], compact = false) {
    return (
      <div className={compact ? s.detailsGrid : s.palette}>
        {items.map(([key, name]) => {
          const value = colors[key];
          return (
            <div key={key}>
              <button type="button" disabled={!value} className={s.swatch}
                aria-label={'Copy ' + name + ' ' + (value || '')} onClick={() => copy(key, value)}>
                <span style={{ backgroundColor: 'var(--' + key + ')' }} />
                <span>{name}<code>{value || '--' + key}</code></span>
                {copied === key ? <Check size={17} /> : <Copy size={16} />}
              </button>
              {manual === key && <input className={s.manual} aria-label={'Copy ' + name + ' manually'}
                readOnly value={value} onFocus={event => event.currentTarget.select()} />}
            </div>
          );
        })}
      </div>
    );
  }

  const snippet = [':root {', ...Object.entries(colors).map(([key, value]) => '  --' + key + ': ' + value + ';'), '}'].join('\n');

  return (
    <main id="main" className={s.page}>
      <header className={s.heading}>
        <h1>Web theme</h1>
        <div className={s.actions}>
          <Link href="/brand" className={s.textLink}>Brand kit <ArrowRight size={16} /></Link>
          <a href="/brand.css" download className="btn btn-primary"><Download size={17} /> Download CSS</a>
        </div>
      </header>

      <section aria-label="Website colors">
        {swatches(palette)}
        <p role="status" className="sr-only">{copied ? 'Copied ' + (colors[copied] || 'CSS') : manual ? 'Select the text to copy it manually.' : ''}</p>
      </section>

      <section className={s.duo}>
        <div>
          <h2>Primary action</h2>
          <p>Use a white button with navy text. Outline the secondary action.</p>
          <div className={s.example}>
            <Link href="/docs/getting-started" className="btn btn-primary">Get started free <ArrowRight size={17} /></Link>
            <a href="/book-demo" className="btn btn-secondary">Book a demo <ArrowUpRight size={16} /></a>
          </div>
        </div>
        <div>
          <h2>Typography</h2>
          <p>Sora for headings, Inter for body copy and Geist Mono for code.</p>
          <div className={s.typeExample}>
            <strong>{HOME_HERO_TITLE}</strong>
            <code>npx -y agent-relay init</code>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <h2>Interface colors</h2>
        {swatches(details, true)}
        <details className={s.controls}>
          <summary>Button states and controls</summary>
          <div className={s.states}>
            {['Default', 'Hover', 'Pressed', 'Disabled'].map((state) => (
              <button key={state} type="button" className="btn btn-primary" data-preview={state}
                disabled={state === 'Disabled'}>{state}</button>
            ))}
          </div>
          <div className={s.states}>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Delete</Button>
          </div>
          <div className={s.states}>
            <label><Search size={16} /><Input aria-label="Sample search" placeholder="Search agents" /></label>
            <Badge>Active</Badge><Badge variant="outline">Offline</Badge>
          </div>
        </details>
      </section>

      <section className={s.section}>
        <div className={s.row}>
          <h2>CSS variables</h2>
          <button disabled={!colors.bg} type="button" className={s.fileLink} onClick={() => copy('css', snippet)}>
            {copied === 'css' ? <><Check size={16} />Copied</> : <><Copy size={16} />Copy CSS</>}
          </button>
        </div>
        <p>For the complete stylesheet, use <a href="/brand.css">brand.css</a> and set <code>data-theme="dark"</code> on your HTML element.</p>
        {manual === 'css' && <p>Select and copy the CSS below.</p>}
        {colors.bg && <pre className={s.snippet} tabIndex={0}>{snippet}</pre>}
      </section>
    </main>
  );
}
