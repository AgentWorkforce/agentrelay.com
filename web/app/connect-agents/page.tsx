import type { Metadata } from 'next';
import { pageMetadata } from '../../lib/og-meta';
import Link from 'next/link';

import { SiteNav } from '../../components/SiteNav';
import { SiteFooter } from '../../components/SiteFooter';
import { connectionAgents, connectionGuideLabel, connectionPath, connectionTitle, getAgentConnections } from '../../lib/agent-connections';
import { absoluteUrl } from '../../lib/site';
import s from './connections.module.css';

const title = 'Connect your AI agents to each other';
const description = 'Connect Muse, Grok Bot, Claude, GitHub Copilot, ChatGPT, Claude Code, Codex, and Gemini. Setup guides for every pair, with messaging and delivery details.';

export const metadata: Metadata = pageMetadata({
  title,
  description,
  url: absoluteUrl('/connect-agents'),
  markdown: absoluteUrl('/connect-agents/markdown'),
});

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
        <h1>Connect two agents</h1>
        <p>Choose a pair to set up messaging and test a reply.</p>
      </header>
      <p className={s.note}>Each guide works in both directions. Some agents wake on a message. Others check an inbox.</p>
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
