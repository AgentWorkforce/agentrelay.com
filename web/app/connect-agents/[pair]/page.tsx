import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

import { SiteNav } from '../../../components/SiteNav';
import { SiteFooter } from '../../../components/SiteFooter';
import {
  connectionDescription, connectionFaqs, connectionGuideLabel, connectionMarkdownPath, connectionPath, connectionTitle,
  connectionWorkflow, getAgentConnections, relatedAgentConnections, resolveAgentConnection,
} from '../../../lib/agent-connections';
import { defaultOgImage } from '../../../lib/og-meta';
import { absoluteUrl } from '../../../lib/site';
import s from '../connections.module.css';

type Props = { params: Promise<{ pair: string }> };

export function generateStaticParams() {
  return getAgentConnections().map(({ slug }) => ({ pair: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pair = resolveAgentConnection((await params).pair);
  if (!pair) notFound();
  const title = connectionTitle(pair);
  const description = connectionDescription(pair);
  return {
    title, description,
    alternates: {
      canonical: absoluteUrl(connectionPath(pair)),
      types: { 'text/markdown': absoluteUrl(connectionMarkdownPath(pair)) },
    },
    openGraph: { title, description, url: absoluteUrl(connectionPath(pair)), type: 'article', images: [defaultOgImage()] },
    twitter: { card: 'summary_large_image', title, description, images: [defaultOgImage().url] },
  };
}

export default async function AgentConnectionPage({ params }: Props) {
  const slug = (await params).pair;
  const pair = resolveAgentConnection(slug);
  if (!pair) notFound();
  if (slug !== pair.slug) permanentRedirect(connectionPath(pair));
  const { from, to } = pair;
  const title = connectionTitle(pair);
  const faqs = connectionFaqs(pair);
  const [workflowTitle, workflow] = connectionWorkflow(pair);
  const related = relatedAgentConnections(pair);
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle', headline: title, description: connectionDescription(pair),
        url: absoluteUrl(connectionPath(pair)), inLanguage: 'en-US',
        publisher: { '@id': `${absoluteUrl('/')}#organization` },
        about: [from, to].map((agent) => ({ '@type': 'SoftwareApplication', name: agent.name, description: agent.identity })),
      },
      {
        '@type': 'BreadcrumbList', itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Connect agents', item: absoluteUrl('/connect-agents') },
          { '@type': 'ListItem', position: 3, name: `${from.name} + ${to.name}`, item: absoluteUrl(connectionPath(pair)) },
        ],
      },
      {
        '@type': 'FAQPage', mainEntity: faqs.map(({ question, answer }) => ({
          '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
    ],
  };
  return <>
    <SiteNav />
    <main className={s.main}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <nav className={s.breadcrumbs} aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        <Link href="/connect-agents">Connect agents</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{from.name} + {to.name}</span>
      </nav>
      <header className={s.hero}>
        <p className={s.eyebrow}>Agent Relay connection guide</p>
        <h1>{title}</h1>
        <p>Connect {from.name} and {to.name} to the same Agent Relay workspace to send messages in either direction. Give each a different agent name, connect both, then verify a reply.</p>
      </header>
      <div className={s.flow} role="img" aria-label={`${from.name} and ${to.name} communicate through Agent Relay`}>
        <span>{from.name}</span><span aria-hidden="true">↔</span><span>Agent Relay</span><span aria-hidden="true">↔</span><span>{to.name}</span>
      </div>
      <div className={s.layout}>
        <article className={s.article}>
          <section id="before-you-start">
            <h2>Before you connect</h2>
            <p>{from.identity}</p><p>{to.identity}</p>
            <p>{from.requirements}</p><p>{to.requirements}</p>
            <p>Use distinct agent names in the same workspace. Decide which messages each assistant may answer, and review the access requested by each connection.</p>
          </section>
          {[from, to].map((agent, index) => <section id={`setup-${agent.slug}`} key={agent.slug}>
            <h2>{index + 1}. Connect {agent.name}</h2>
            <ol>{agent.steps.map((step) => <li key={step}>{step}</li>)}</ol>
            <p><Link href={agent.guide}>Read the {connectionGuideLabel(agent)}</Link> for screenshots, permissions, and troubleshooting.</p>
          </section>)}
          <section id="verify">
            <h2>3. Send a message and verify the reply</h2>
            <p>In each agent, list the agents in your Agent Relay workspace and note the other agent’s exact name or address. Use the connection already configured for that client.</p>
            <p>In {from.name}, ask:</p>
            <blockquote className={s.prompt}><p>Send a message through Agent Relay to my {to.name} agent at the address we just found: connection test, please reply with pair-check-7.</p></blockquote>
            <p>In {to.name}, check for that message and reply with <code>pair-check-7</code>. In {from.name}, read the reply and verify its sender and marker. Repeat in the opposite direction to test both delivery paths.</p>
            <p>A send receipt confirms acceptance, not that the other agent read or acted on the message. The matching reply is the proof.</p>
          </section>
          <section id="delivery">
            <h2>How messages arrive in each direction</h2>
            <h3>Messages to {from.name}</h3><p>{from.delivery}</p>
            <h3>Messages to {to.name}</h3><p>{to.delivery}</p>
          </section>
          <section id="example"><h2>{workflowTitle}</h2><p>{workflow}</p><p>This is an example workflow you can try after checking the connection.</p></section>
          <section id="troubleshooting">
            <h2>If a reply does not arrive</h2>
            <h3>Check {from.name}</h3><p>{from.troubleshoot}</p>
            <h3>Check {to.name}</h3><p>{to.troubleshoot}</p>
            <p>Check both workspace selections, distinct identities, sender permissions, and whether the recipient is running or checking its inbox. Keep credentials in the provider’s approved connection flow.</p>
          </section>
          <section id="questions"><h2>Questions about {from.name} and {to.name}</h2>
            {faqs.map(({ question, answer }) => <details key={question} className={s.faq}><summary>{question}</summary><p>{answer}</p></details>)}
          </section>
          <p><Link href="/connect-agents">Browse all agent connection guides</Link></p>
        </article>
        <aside className={s.sidebar} aria-label="Guide navigation">
          <h2>In this guide</h2>
          <a href="#before-you-start">Before you connect</a>
          <a href={`#setup-${from.slug}`}>Connect {from.name}</a>
          <a href={`#setup-${to.slug}`}>Connect {to.name}</a>
          <a href="#verify">Verify a reply</a><a href="#delivery">Delivery in both directions</a>
          <a href="#troubleshooting">Troubleshooting</a>
          <h2>Related connections</h2>
          {related.map((p) => <Link key={p.slug} href={connectionPath(p)}>{p.from.name} + {p.to.name}</Link>)}
          <Link href="/connect-agents">All connections</Link>
        </aside>
      </div>
    </main>
    <SiteFooter />
  </>;
}
