import type { Metadata } from 'next';
import Link from 'next/link';

import { SiteNav } from '../../components/SiteNav';
import { SiteFooter } from '../../components/SiteFooter';
import { connectionAgents, connectionGuideLabel, connectionPath, connectionTitle, getAgentConnections } from '../../lib/agent-connections';
import { defaultOgImage } from '../../lib/og-meta';
import { absoluteUrl } from '../../lib/site';
import s from './connections.module.css';

const title = 'Connect your AI agents to each other';
const description = 'Connect Muse, Grok Bot, Claude, GitHub Copilot, ChatGPT, Claude Code, Codex, and Gemini. Setup guides for every pair, with messaging and delivery details.';

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: absoluteUrl('/connect-agents'), types: { 'text/markdown': absoluteUrl('/connect-agents/markdown') } },
  openGraph: { title, description, url: absoluteUrl('/connect-agents'), images: [defaultOgImage()] },
  twitter: { card: 'summary_large_image', title, description, images: [defaultOgImage().url] },
};

export default function ConnectAgentsPage() {
  const pairs = getAgentConnections();
  const structuredData = {
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: title, description, url: absoluteUrl('/connect-agents'),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: pairs.map((pair, index) => ({
        '@type': 'ListItem', position: index + 1,
        name: connectionTitle(pair), url: absoluteUrl(connectionPath(pair)),
      })),
    },
  };
  return <>
    <SiteNav />
    <main className={s.main}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <header className={s.hero}>
        <p className={s.eyebrow}>Connection guides</p>
        <h1>Make your agents talk to each other.</h1>
        <p>Connect both assistants to the same Agent Relay workspace, give each its own name, and send a message. Choose a pair below for setup, delivery details, and a way to check the reply.</p>
      </header>
      <p className={s.note}>These {pairs.length} guides cover every pair among the {connectionAgents.length} clients below. Each guide works in both directions. Incoming messages can wake some clients; others need an inbox check. The guide explains what to expect for each side.</p>
      <div className={s.catalog}>
        {connectionAgents.map((agent) => {
          const related = pairs.filter((pair) => pair.from.slug === agent.slug || pair.to.slug === agent.slug);
          return <section key={agent.slug}>
            <h2>Connect {agent.name}</h2>
            <p>{agent.identity}</p>
            <p><Link href={agent.guide}>{connectionGuideLabel(agent)}</Link></p>
            <ul>{related.map((pair) => <li key={pair.slug}>
              <Link href={connectionPath(pair)}>Connect {agent.name} to {pair.from.slug === agent.slug ? pair.to.name : pair.from.name}</Link>
            </li>)}</ul>
          </section>;
        })}
      </div>
      <p className={s.note}>Looking for Copilot? These guides cover GitHub Copilot in VS Code on the Copilot harness. Microsoft Copilot and Copilot Studio are different products. Grok Bot and the Grok CLI, and Muse and Muse Code, also have different connection paths. More clients have <Link href="/blog">individual setup guides on the blog</Link>.</p>
    </main>
    <SiteFooter />
  </>;
}
