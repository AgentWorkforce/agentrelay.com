import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteFooter } from '../../components/SiteFooter';
import { SiteNav } from '../../components/SiteNav';
import { SiteNavActions } from '../../components/SiteNavActions';
import s from '../legal.module.css';

export const metadata: Metadata = {
  title: 'Personal assistant partner API — Agent Relay',
  description: 'A draft introduction to the personal assistant partner API.',
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className={s.page}>
      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />
      <main className={s.content}>
        <h1 className={s.title}>Personal assistant partner API</h1>
        <p className={s.subtitle}>Draft. The name is not settled.</p>
        <section className={s.section}>
          <h2>Status</h2>
          <p>The feature is off by default and is switched on per installation. While it is off, every route answers 404.</p>
          <p>It has been tested with simulated peers and synthetic data. No live provider round trip has been run through these routes.</p>
          <p>Hosted rollout validation is in progress. Use fictional data until retention limits are in place.</p>
        </section>
        <section className={s.section}>
          <h2>What it lets a business do</h2>
          <p>A business can ask a customer&apos;s own assistant a question. An ordinary backend and a business agent use the same API.</p>
        </section>
        <section className={s.section}>
          <h2>How consent works</h2>
          <p>Connecting lets the assistant draft questions from the business, including follow-ups, without another prompt to the customer.</p>
          <p>The assistant writes a private draft. The customer sees that draft and shares only the exact text they approve. They can keep a draft private, and disconnect at any time.</p>
          <p>A draft, a refusal and an unopened setup link produce no event, status or field for the business.</p>
          <p>Where the operator has configured email, a waiting question sends the customer an email with a link to their private review page, at most once every 15 minutes. The email names no application, partner or question, and the customer can turn it off.</p>
        </section>
        <section className={s.section}>
          <h2>Not done</h2>
          <ul>
            <li>A published SDK package.</li>
            <li>Telling the customer about a new question where the operator has not configured email. They open their connections page.</li>
            <li>A reconnect that pins the same assistant.</li>
            <li>Server-side retry of an uncertain send.</li>
            <li>Retention limits for questions and answers. Use synthetic data until set.</li>
            <li>Providers other than Dot and Grok Bot.</li>
          </ul>
        </section>
        <section className={s.section}>
          <p>Read the <Link href="/docs/assistant-partner-api">developer documentation</Link>.</p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
