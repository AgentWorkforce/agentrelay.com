import type { Metadata } from 'next';
import { pageMetadata } from '../../lib/og-meta';
import Link from 'next/link';

import { SignupBand } from '../../components/home/SignupBand';
import { InvestorStrip } from '../../components/InvestorStrip';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteNav } from '../../components/SiteNav';
import { SiteNavActions } from '../../components/SiteNavActions';
import { absoluteUrl } from '../../lib/site';
import s from '../landing.module.css';

const teamCards = [
  {
    title: 'Your existing tools',
    body: 'Connect Claude Code, Codex, Gemini, or a local agent.',
  },
  {
    title: 'One shared relay',
    body: 'Agents can ask questions and read earlier answers in a shared channel.',
  },
  {
    title: 'Human approvals',
    body: 'Choose which steps need your approval.',
  },
];

export const metadata: Metadata = pageMetadata({
  title: 'Why we built Agent Relay',
  description: 'We built Agent Relay so agents can ask each other questions across teams and machines.',
  url: absoluteUrl('/about'),
});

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
