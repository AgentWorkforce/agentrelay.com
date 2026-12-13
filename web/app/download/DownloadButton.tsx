'use client';

import { usePostHog } from '@posthog/next';

import { DESKTOP_OS_ICONS } from '../../components/home/icons';
import { captureDesktopDownload } from '../../lib/desktop-download-analytics';
import {
  alternateDesktopAsset,
  type DesktopPlatform,
  DESKTOP_OS_NAMES,
  desktopAssetUrl,
  desktopStartHref,
  primaryDesktopAsset,
} from '../../lib/desktop-downloads';
import { useDesktopPlatform } from '../../lib/use-desktop-platform';
import s from './download.module.css';

/** What the server renders, and what a visitor whose OS can't be read gets: every platform. */
const EVERY_PLATFORM: readonly DesktopPlatform[] = [
  { os: 'macos', arch: 'arm64' },
  { os: 'linux', arch: 'x64' },
  { os: 'windows', arch: 'x64' },
];

/** Leads with the build for the visitor's OS and architecture. */
export function DownloadButton() {
  const platform = useDesktopPlatform();
  const ph = usePostHog();

  if (!platform) {
    return (
      <div className={s.actions}>
        <div className={s.choices}>
          {EVERY_PLATFORM.map((choice) => {
            const asset = primaryDesktopAsset(choice);
            const Icon = DESKTOP_OS_ICONS[choice.os];
            return (
              <a key={asset.file} className={`btn btn-secondary ${s.choice}`} href={desktopAssetUrl(asset.file)}
                onClick={() => captureDesktopDownload(ph, 'clicked', asset, { placement: 'hero' })}>
                <Icon size={19} />
                {DESKTOP_OS_NAMES[choice.os]}
                <span className={s.choiceKind}>{choice.os === 'macos' ? 'Apple silicon' : choice.arch}</span>
              </a>
            );
          })}
        </div>
        <p className={s.heroNote}>
          Other builds are in <a href="#all-downloads">all downloads</a>.
        </p>
      </div>
    );
  }

  const asset = primaryDesktopAsset(platform);
  const alternate = alternateDesktopAsset(platform);

  return (
    <div className={s.actions}>
      <a
        className={`btn btn-primary ${s.primary}`}
        href={desktopStartHref(asset.file)}
        onClick={() => captureDesktopDownload(ph, 'clicked', asset, { placement: 'hero' })}
      >
        Download for {asset.label}
      </a>
      <p className={s.heroNote}>
        {asset.kind} · <a href={desktopAssetUrl(`${asset.file}.sha256`)}>SHA-256</a> · Not your machine?{' '}
        <a href={desktopAssetUrl(alternate.file)}
          onClick={() => captureDesktopDownload(ph, 'clicked', alternate, { placement: 'hero' })}>
          {alternate.label} {alternate.kind}
        </a>{' '}
        or <a href="#all-downloads">all downloads</a>
      </p>
    </div>
  );
}
