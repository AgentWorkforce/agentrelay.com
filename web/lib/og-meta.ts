import type { Metadata } from 'next';
import { absoluteUrl, SITE_NAME } from './site';

/**
 * Open Graph image metadata helpers.
 *
 * The OG cards are PNGs referenced by `metadata.openGraph.images` /
 * `metadata.twitter.images`, so every page references a real `.png` URL and
 * declares `og:image:type`.
 *
 * Site-wide cards are checked in under `public/og/` so crawlers see plain static
 * assets. Per-page blog/docs cards still use generated `og.png` route handlers.
 *
 * Kept free of any React/satori imports so importing it into page metadata does
 * not pull the image-template module into page bundles.
 */

/** Standard OG card dimensions (1200×630), matching `OG_SIZE` in `lib/og/template`. */
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

/**
 * A fully-specified Open Graph image descriptor. Assignable to both
 * `metadata.openGraph.images` and `metadata.twitter.images`.
 */
export interface OgImage {
  url: string;
  width: number;
  height: number;
  type: 'image/png';
  alt: string;
}

/**
 * Build an `openGraph.images` entry for one of our PNG card routes.
 * @param path - Absolute-from-root path to the card (e.g. `/og-home.png`).
 * @param alt - Accessible description of the card.
 */
export function ogImage(path: string, alt: string): OgImage {
  return {
    url: absoluteUrl(path),
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    type: 'image/png',
    alt,
  };
}

// Version the URLs when the artwork changes. Social crawlers cache image bytes separately.
export const HOME_OG_ALT = 'Agent Relay. Full observability into your team of agents.';
export const HOME_OG_IMAGE_PATH = '/og/agent-relay-home-observability.png';
export const DEFAULT_OG_ALT = HOME_OG_ALT;
export const FLOWS_OG_ALT = 'Agent Relay Flows — a TypeScript script that runs agents and checks their work';
export const FLOWS_OG_IMAGE_PATH = '/og/agent-relay-flows-v20260913.png';
export const DEFAULT_OG_IMAGE_PATH = HOME_OG_IMAGE_PATH;

/** The site-wide default card. */
export function defaultOgImage(): OgImage {
  return ogImage(DEFAULT_OG_IMAGE_PATH, DEFAULT_OG_ALT);
}

export const TEAMS_OG_ALT = 'Agent Relay Teams — your team’s coding agents in one shared view: Claude Code, Codex, OpenCode, Gemini CLI, Copilot, and Grok';
export const TEAMS_OG_IMAGE_PATH = '/og/agent-relay-teams-v20260915.png';

/** Shared by the card renderer and page metadata so the alt text matches the image. */
export const shareHeadlines = {
  enterprise: ['Connect agents', 'across teams.'],
  download: ['Agent Relay', 'for desktop'],
  brand: ['Agent Relay', 'Brand kit'],
  about: ['Meet the founders', 'Will and Khaliq'],
  blog: ['Agent Relay', 'Blog'],
  customers: ['Customer', 'stories'],
  muse: ['Connect Muse', 'to Agent Relay'],
  'grok-bot': ['Connect Grok Bot', 'to Agent Relay'],
  duet: ['Connect Duet', 'to Agent Relay'],
  dots: ['Connect ChatGPT dots', 'to Agent Relay'],
} as const;

export function shareImage(card: keyof typeof shareHeadlines) {
  return ogImage(`/og/agent-relay-${card}-v20261213.png`, shareHeadlines[card].join(' '));
}

/** Next replaces nested metadata wholesale. Keep the two social cards together. */
export function pageMetadata({
  title, description, url, image = defaultOgImage(), type = 'website', markdown,
}: {
  title: string;
  description: string;
  url: string;
  image?: { url: string; alt: string; width?: number; height?: number; type?: string };
  type?: 'website' | 'article';
  markdown?: string;
}): Metadata {
  const social = { title, description, images: [image] };
  return {
    title: title.includes(SITE_NAME) ? { absolute: title } : title,
    description,
    alternates: { canonical: url, ...(markdown && { types: { 'text/markdown': markdown } }) },
    openGraph: { ...social, siteName: SITE_NAME, url, type },
    twitter: { ...social, card: 'summary_large_image' },
  };
}
