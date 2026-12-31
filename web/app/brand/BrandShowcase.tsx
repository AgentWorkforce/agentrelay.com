import Link from 'next/link';
import { ArrowRight, Download } from 'lucide-react';

import s from './brand.module.css';

const files = [
  ['Horizontal logo', 'logo-horizontal', 'logo-light-horizontal', 'logo-horizontal-transparent', 'logo-light-horizontal-transparent'],
  ['Stacked logo', 'logo', 'logo-light', 'logo-tight', 'logo-light-tight'],
  ['Circular logo', 'logo-circle', 'logo-light-circle'],
  ['Mark', 'mark', null, 'mark-transparent', null, 'mark'],
  ['Circular mark', 'mark-circle', 'mark-light-circle'],
  ['Wordmark', null, null, null, null, 'wordmark'],
] as const;

const formats = ['Navy', 'White', 'For dark backgrounds', 'For light backgrounds', 'SVG'];

function AssetLink({ file, label, format }: { file: string; label: string; format: string }) {
  const extension = format === 'SVG' ? 'svg' : 'png';
  const ariaLabel = 'Download ' + label + ' ' + format + (extension === 'svg' || format === 'PNG' ? '' : ' PNG');
  return (
    <a href={'/brand-kit/agent-relay-' + file + '.' + extension} download className={s.fileLink}
      aria-label={ariaLabel}>
      <Download size={15} aria-hidden />
      <span>{format}</span>
    </a>
  );
}

export function BrandShowcase() {
  return (
    <main id="main" className={s.page}>
      <header className={s.heading}>
        <h1>Brand kit</h1>
        <div className={s.actions}>
          <Link href="/brand/theme" className={s.textLink}>Web theme <ArrowRight size={16} /></Link>
          <a href="/brand-kit/agent-relay-brand-kit.zip" download className="btn btn-primary">
            <Download size={17} /> Download kit
          </a>
        </div>
      </header>

      <div className={s.artwork}>
        <figure>
          <div className={s.lockup}>
            <img src="/brand-kit/agent-relay-logo-horizontal-transparent.png" alt="Agent Relay" width="2000" height="2000" />
          </div>
          <figcaption>Horizontal logo <AssetLink label="horizontal logo for dark backgrounds" file="logo-horizontal-transparent" format="PNG" /></figcaption>
        </figure>
        <figure>
          <div className={s.mark}>
            <img src="/brand-kit/agent-relay-mark.svg" alt="Agent Relay mark" width="112" height="91" />
          </div>
          <figcaption>Mark <AssetLink label="mark" file="mark" format="SVG" /></figcaption>
        </figure>
      </div>

      <section className={s.section}>
        <div className={s.row}>
          <h2>Brand colors</h2>
          <Link href="/brand/theme" className={s.textLink}>Color guidelines <ArrowRight size={16} /></Link>
        </div>
        <div className={s.strip}>
          {[
            ['Action', 'cta-bg'], ['Mark', 'logo-primary'], ['Facet', 'logo-secondary'],
            ['Navy', 'bg'], ['Surface', 'surface-strong'], ['Text', 'fg'],
          ].map(([label, color]) => (
            <div key={color} style={{ background: 'var(--' + color + ')' }}>{label}</div>
          ))}
        </div>
      </section>

      <section className={s.section}>
        <h2>Logo files</h2>
        <p>PNGs are 2000 × 2000. Choose a transparent logo for your background.</p>
        <div className={s.fileTable}>
          <div className={s.fileHead} aria-hidden="true">
            <span>Asset</span><span>Solid PNG</span><span>Transparent PNG</span><span>Vector</span>
          </div>
          {files.map(([name, ...variants]) => (
            <section key={name} className={s.fileRow} aria-label={name}>
              <h3>
                <img
                  className={s.thumbnail}
                  src={'/brand-kit/agent-relay-' + (variants[0] ? variants[0] + '.png' : 'wordmark.svg')}
                  alt="" width={52} height={52} loading="lazy"
                />
                {name}
              </h3>
              {['Solid PNG', 'Transparent PNG', 'Vector'].map((group, i) => {
                const entries = variants.slice(i * 2, i * 2 + 2);
                return (
                  <div key={group} className={s.fileGroup}>
                    {entries.some(Boolean) && <span>{group}</span>}
                    {entries.map((file, j) => file && (
                      <AssetLink key={file} file={file} label={name} format={file === 'mark-transparent' ? 'Any background' : formats[i * 2 + j]} />
                    ))}
                  </div>
                );
              })}
            </section>
          ))}
        </div>
      </section>
    </main>
  );
}
