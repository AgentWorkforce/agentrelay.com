'use client';

import type { ComponentProps, ReactNode } from 'react';
import { usePostHog } from '@posthog/next';

import { DESKTOP_OS_NAMES, desktopStartHref, primaryDesktopAsset } from '../../lib/desktop-downloads';
import { captureDesktopDownload, type DownloadPlacement } from '../../lib/desktop-download-analytics';
import { useDesktopPlatform } from '../../lib/use-desktop-platform';
import { DESKTOP_OS_ICONS } from '../home/icons';
import s from './desktop-download-cta.module.css';

type DesktopDownloadCtaProps = Omit<ComponentProps<'a'>, 'href' | 'children'> & {
  /** Reported with `desktop_download_clicked`. */
  placement: DownloadPlacement;
  iconSize?: number;
  /** Link text for devices without a desktop build and for server rendering. */
  fallback: ReactNode;
  /** Defaults to the getting-started guide. */
  fallbackHref?: string;
};

/**
 * "Download for macOS / Windows / Linux" with that OS’s logo, opening the
 * download page for the visitor’s build. Phones, tablets and unknown systems keep the
 * fallback link. Until the OS is read, the label stays invisible so the
 * button never flashes one label and then swaps to another.
 */
export function DesktopDownloadCta({
  placement, iconSize = 18, fallback, fallbackHref = '/docs/getting-started', className, ...anchor
}: DesktopDownloadCtaProps) {
  const platform = useDesktopPlatform();
  const ph = usePostHog();

  if (!platform) {
    return (
      <a
        {...anchor}
        className={`${className ?? ''} ${s.cta}`}
        href={fallbackHref}
        data-detecting={platform === undefined || undefined}
      >
        {fallback}
      </a>
    );
  }

  const Icon = DESKTOP_OS_ICONS[platform.os];
  const asset = primaryDesktopAsset(platform);
  return (
    <a
      {...anchor}
      className={`${className ?? ''} ${s.cta}`}
      href={desktopStartHref(asset.file)}
      onClick={() => captureDesktopDownload(ph, 'clicked', asset, { placement })}
    >
      <span>Download<span> for {DESKTOP_OS_NAMES[platform.os]}</span></span>
      <Icon size={iconSize} />
    </a>
  );
}
