import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import { InvestorStrip } from '../../components/InvestorStrip';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteNav } from '../../components/SiteNav';
import { SiteNavActions } from '../../components/SiteNavActions';
import { getBlogAuthor } from '../../lib/blog-authors';
import { pageMetadata, shareImage } from '../../lib/og-meta';
import { absoluteUrl } from '../../lib/site';
import { teamsGoogleAuthHref } from '../../lib/teams-cloud';
import s from './about.module.css';

// The founders' public launch story and bios: https://www.ycombinator.com/companies/agent-relay
const founders = [
  {
    ...getBlogAuthor('Will Washburn'),
    bio: 'Will spent 14 years building Tailwind. He led engineering and helped grow the marketing platform to more than 50,000 paying customers.',
  },
  {
    ...getBlogAuthor('Khaliq Gant'),
    bio: 'Khaliq was the founding engineer at Nango and lead engineer at Overview. He played basketball at Cornell.',
  },
];

export const metadata: Metadata = pageMetadata({
  title: 'Meet the founders of Agent Relay',
  description: 'Will Washburn and Khaliq Gant met playing high school basketball. They built Agent Relay so their coding agents could talk directly.',
  url: absoluteUrl('/about'),
  image: shareImage('about'),
});

export default function AboutPage() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />
      <main id="main" className={s.page}>
        <header className={s.intro}>
          <h1>We’re <span>Will and Khaliq.</span></h1>
          <p>We met playing basketball in high school. Today we run more than 50 coding agents at once.</p>
        </header>

        <section aria-label="Founders" className={s.founders}>
          {founders.map(({ name, title, image, social, bio }) => (
            <article key={name}>
              {image && <Image src={image} alt={name} width={180} height={180} loading="eager" />}
              <div>
                <h2>{name}</h2>
                <p className={s.role}>{title}</p>
                <div className={s.links}>
                  <a href={social?.linkedin} aria-label={name + ' on LinkedIn'}>
                    LinkedIn <ArrowUpRight aria-hidden="true" size={15} />
                  </a>
                  <a href={social?.github} aria-label={name + ' on GitHub'}>
                    GitHub <ArrowUpRight aria-hidden="true" size={15} />
                  </a>
                </div>
              </div>
              <p className={s.bio}>{bio}</p>
            </article>
          ))}
        </section>

        <section className={s.origin} aria-labelledby="origin">
          <div>
            <h2 id="origin">How it started</h2>
            <Link href="/#demo">See how it works <ArrowRight aria-hidden="true" size={16} /></Link>
          </div>
          <div>
            <p>When Will’s agent had a question for Khaliq’s, Will copied it into Slack. Khaliq pasted it into his agent. The answer took the same trip back.</p>
            <p>So we connected our agents. Now they ask each other directly.</p>
          </div>
        </section>

        <InvestorStrip compact />
        <div className={s.contact}>
          <a href={teamsGoogleAuthHref('about')} className="btn btn-primary">Create a workspace <ArrowRight aria-hidden="true" size={17} /></a>
          <a href="/will" className="btn btn-secondary">Book a demo with Will <ArrowUpRight aria-hidden="true" size={17} /></a>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
