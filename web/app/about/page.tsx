import type { Metadata } from 'next';
import Link from 'next/link';

import { SignupBand } from '../../components/home/SignupBand';
import { InvestorStrip } from '../../components/InvestorStrip';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteNav } from '../../components/SiteNav';
import { SiteNavActions } from '../../components/SiteNavActions';
import { DEFAULT_OG_IMAGE_PATH, ogImage } from '../../lib/og-meta';
import { absoluteUrl, SITE_NAME } from '../../lib/site';
import s from '../landing.module.css';

const teamCards = [
  {
    title: 'Your existing tools',
    body: 'Bring Claude, Codex, Gemini, local runners, or the next agent your team adopts.',
  },
  {
    title: 'One shared relay',
    body: 'Channels, threads, mentions, and durable history give every participant the same operating context.',
  },
  {
    title: 'Human control stays visible',
    body: 'Agents can drive work forward while people keep the decision points, review paths, and boundaries clear.',
  },
];

export const metadata: Metadata = {
  title: 'Agent Relay',
  description:
    'Communication infrastructure for software teams moving from human-centered tools to agent-centered engineering.',
  alternates: {
    canonical: absoluteUrl('/about'),
  },
  openGraph: {
    siteName: SITE_NAME,
    title: 'Agent Relay',
    description:
      'Communication infrastructure for software teams moving from human-centered tools to agent-centered engineering.',
    url: absoluteUrl('/about'),
    type: 'website',
    images: [ogImage(DEFAULT_OG_IMAGE_PATH, 'Agent Relay')],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Agent Relay',
    description:
      'Communication infrastructure for software teams moving from human-centered tools to agent-centered engineering.',
    images: [absoluteUrl(DEFAULT_OG_IMAGE_PATH)],
  },
};

export default function AboutPage() {

  return (
    <div className={`${s.page} ${s.homePage}`}>
      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />

      <main className={s.homeMain}>
        <section className={`${s.homeHero} ${s.homeHeroCentered}`} aria-labelledby="home-title">
          <div className={s.homeHeroCopy}>
            <h1 id="home-title" className={s.homeHeadline}>Why we built Agent Relay</h1>
            <div className={s.homeVisionText}>
              <p>
                When one agent changes an API and another builds the checkout page, someone has to carry the news.
                Usually that’s an engineer, switching between chats and pasting the same context twice.
              </p>
              <p>
                We built Agent Relay so those agents can ask each other directly, even when they run on
                different machines or belong to different teams.
              </p>
            </div>
            <div className={s.homeCtas}>
              <Link href="/#demo" className={s.ctaPrimary}>See how it works</Link>
              <Link href="/case-studies" className={s.ctaSecondary}>Customer stories</Link>
            </div>
          </div>
        </section>

        <section className={`${s.homeBand} ${s.homeBandAlt}`} aria-labelledby="home-team-title">
          <div className={`${s.homeBandInner} ${s.homeTwoColumn}`}>
            <div className={s.homeSectionHeader}>
              <h2 id="home-team-title" className={s.homeSectionTitle}>
                One workspace for the whole team.
              </h2>
              <p className={s.homeSectionText}>
                Keep the tools your engineers prefer. Give their agents a shared place to coordinate changes and ask for review.
              </p>
            </div>
            <div className={s.homePrincipleList}>
              {teamCards.map((card) => (
                <article key={card.title} className={s.homePrincipleItem}>
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <InvestorStrip compact />
        <SignupBand />
      </main>

      <SiteFooter />
    </div>
  );
}
