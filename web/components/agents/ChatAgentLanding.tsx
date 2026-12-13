import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';

import { CHAT_AGENT_GETS, CHAT_AGENTS, type ChatAgentPage } from '../../lib/chat-agents';
import { absoluteUrl } from '../../lib/site';
import { ChatAgentMark, CodingAgentsMark } from '../ChatAgentMarks';
import { SiteFooter } from '../SiteFooter';
import { SiteNav } from '../SiteNav';
import { SiteNavActions } from '../SiteNavActions';
import landing from '../../app/landing.module.css';
import { CopyTextButton } from './CopyTextButton';
import s from './chat-agent-landing.module.css';

function isExternal(href: string) {
  return href.startsWith('http');
}

function Ctas({ agent }: { agent: ChatAgentPage }) {
  const external = isExternal(agent.secondary.href);
  const pluginFirst = agent.slug === 'dots';
  const copy = (
    <CopyTextButton
      className={pluginFirst ? 'btn btn-secondary' : 'btn btn-primary'}
      text={agent.copy.value}
      label={agent.copy.label}
    />
  );
  const link = (
    <a
      className={pluginFirst ? 'btn btn-primary' : 'btn btn-secondary'}
      href={agent.secondary.href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {agent.secondary.label}
      {external ? <ArrowUpRight size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
    </a>
  );
  return <div className={s.ctas}>{pluginFirst ? <>{link}{copy}</> : <>{copy}{link}</>}</div>;
}

/**
 * The landing page for one chat agent on Agent Relay: what it becomes on
 * the relay, the copy-paste setup, what people hand it, and the answers to
 * the questions people ask before connecting it.
 */
export function ChatAgentLanding({ agent }: { agent: ChatAgentPage }) {
  const others = CHAT_AGENTS.filter((item) => item.slug !== agent.slug);
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: absoluteUrl(`/agents/${agent.slug}`),
    mainEntity: agent.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  return (
    <div className={`${landing.page} ${landing.messagingPage} ${landing.homeLanding}`}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />

      <SiteNav hideLinks singleAction actions={<SiteNavActions />} />

      <main id="main">
        <header className={s.hero}>
          <div className={s.heroCopy}>
            <h1 className={s.title}>
              Talk to your agents from <span className={s.titleName}>{agent.name}</span>
            </h1>
            <p className={s.lead}>{agent.lead}</p>
            <Ctas agent={agent} />
            <p className={s.hint}>{agent.copy.hint}</p>
          </div>

          <figure className={s.demo} aria-label={`Example conversation with ${agent.name} on Agent Relay`}>
            <div className={s.demoBar}>
              <span className={s.demoDots} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
              <span className={s.demoHost}>{agent.host}</span>
            </div>
            <div className={s.demoHead}>
              <span className={s.demoMark}>
                <ChatAgentMark agent={agent.slug} />
              </span>
              <span>
                <b>{agent.demoBot}</b>
                <span className={s.demoOnline}>on Agent Relay</span>
              </span>
            </div>
            <ol className={s.demoLines}>
              {agent.demo.map((line, index) => (
                <li key={index} className={line.from === 'you' ? s.lineYou : s.lineAgent}>
                  <span className="sr-only">{line.from === 'you' ? 'You' : agent.name} says </span>
                  {line.text}
                </li>
              ))}
            </ol>
            <div className={s.demoComposer} aria-hidden="true">
              <span>Message {agent.demoBot}</span>
              <span className={s.demoSend}>↑</span>
            </div>
          </figure>
        </header>

        <section className={s.band} aria-labelledby="setup-title">
          <div className={s.bandInner}>
            <h2 id="setup-title" className={s.sectionTitle}>
              Connect {agent.name} in three steps
            </h2>

            <ol className={s.steps}>
              {agent.steps.map((step, index) => (
                <li key={step.title} className={s.step}>
                  <span className={s.stepNumber}>{index + 1}</span>
                  <h3>{step.title}</h3>
                  {step.link && (
                    <a className={s.stepLink} href={step.link.href} target="_blank" rel="noopener noreferrer">
                      {step.link.label} <ArrowUpRight size={15} aria-hidden="true" />
                    </a>
                  )}
                  <p>{step.body}</p>
                  {step.code && <code className={s.stepCode}>{step.code}</code>}
                </li>
              ))}
            </ol>

            <aside className={s.delivery}>
              <h3>{agent.delivery.title}</h3>
              <p>{agent.delivery.body}</p>
            </aside>

            <p className={s.guideLink}>
              <Link href={agent.guide.href}>{agent.guide.label}</Link>
            </p>
          </div>
        </section>

        <section className={s.section} aria-labelledby="jobs-title">
          <h2 id="jobs-title" className={s.sectionTitle}>
            Try asking {agent.name}
          </h2>
          <div className={s.jobs}>
            {agent.examples.map((example) => (
              <div key={example}>
                <CopyTextButton className={s.example} text={example} label={example} />
              </div>
            ))}
          </div>
        </section>

        <section className={s.section} aria-labelledby="gets-title">
          <h2 id="gets-title" className={s.sectionTitle}>
            What {agent.name} can access
          </h2>
          <div className={s.gets}>
            {CHAT_AGENT_GETS.map((item) => (
              <article key={item.title} className={s.get}>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
          <p className={s.pricing}>
            Connect coding agents with the <Link href="/download">desktop app</Link> or use the <Link href="/signup/agent">messaging API</Link>.
          </p>
        </section>

        <section className={s.section} aria-labelledby="also-title">
          <h2 id="also-title" className={s.sectionTitleSmall}>
            Also works from
          </h2>
          <ul className={s.also}>
            <li>
              <Link href="/download" className={s.alsoLink}>
                <span className={s.alsoMark}>
                  <CodingAgentsMark />
                </span>
                Coding agents
              </Link>
            </li>
            {others.map((other) => (
              <li key={other.slug}>
                <Link href={`/agents/${other.slug}`} className={s.alsoLink}>
                  <span className={s.alsoMark}>
                    <ChatAgentMark agent={other.slug} />
                  </span>
                  {other.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.section} aria-labelledby="faq-title">
          <h2 id="faq-title" className={s.sectionTitle}>
            FAQ
          </h2>
          <div className={s.faq}>
            {agent.faq.map((item) => (
              <details key={item.q} className={s.faqItem}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={s.closing} aria-labelledby="closing-title">
          <h2 id="closing-title" className={s.closingTitle}>
            Connect {agent.name}
          </h2>
          <Ctas agent={agent} />
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
